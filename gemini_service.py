"""Gemini orchestration, PDF/image extraction, safety filtering, and ephemeral TTL caching."""

from __future__ import annotations

import copy
import hashlib
import io
import json
import logging
import os
import re
import threading
import time
from collections import OrderedDict
from typing import Any

import pymupdf as fitz  # PyMuPDF
from google import genai
from google.genai import types
from PIL import Image
from pydantic import BaseModel

from prompts import (
    DEFAULT_CHECKLIST,
    DISCLAIMER,
    FORBIDDEN_PATTERNS,
    LANG_DISPLAY_NAMES,
    PROMPT_SCHEMA_HINT,
    SAFE_TEXT_FALLBACK,
    SUPPORTED_LANGS,
    SYSTEM_INSTRUCTION,
    ChatReplySchema,
    ReportSchema,
)

logger = logging.getLogger(__name__)

MODEL_NAME: str = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")
CACHE_TTL_SECONDS: int = 900
CACHE_MAX_SIZE: int = 64
PLACEHOLDER_KEYS: frozenset[str] = frozenset({"your_key_here", "your_gemini_api_key_here"})


class MissingApiKeyError(RuntimeError):
    """Raised when GEMINI_API_KEY is missing or still set to a placeholder."""


class EphemeralReportCache:
    """Thread-safe, bounded LRU/TTL in-memory cache for DPDP-compliant report reuse."""

    def __init__(self, maxsize: int = CACHE_MAX_SIZE, ttl_seconds: int = CACHE_TTL_SECONDS) -> None:
        """Initialize bounded TTL cache.

        Args:
            maxsize: Maximum number of cached entries retained in memory.
            ttl_seconds: Entry lifetime in seconds before automatic expiration.
        """
        self._maxsize = maxsize
        self._ttl = ttl_seconds
        self._lock = threading.RLock()
        self._store: OrderedDict[str, tuple[float, dict[str, Any]]] = OrderedDict()

    def _prune_expired(self, now: float) -> None:
        expired = [k for k, (ts, _) in self._store.items() if now - ts >= self._ttl]
        for key in expired:
            self._store.pop(key, None)

    def get(self, key: str) -> dict[str, Any] | None:
        """Return a deep copy of a fresh cached report, or None on miss/expiry."""
        now = time.monotonic()
        with self._lock:
            self._prune_expired(now)
            item = self._store.get(key)
            if item is None:
                return None
            self._store.move_to_end(key)
            return copy.deepcopy(item[1])

    def set(self, key: str, value: dict[str, Any]) -> None:
        """Store a deep copy of a normalized report under key with LRU eviction."""
        now = time.monotonic()
        with self._lock:
            self._prune_expired(now)
            if key in self._store:
                self._store.move_to_end(key)
            self._store[key] = (now, copy.deepcopy(value))
            while len(self._store) > self._maxsize:
                self._store.popitem(last=False)

    def delete(self, key: str) -> bool:
        """Delete a specific cache key immediately (DPDP purge)."""
        with self._lock:
            return self._store.pop(key, None) is not None

    def clear(self) -> None:
        """Wipe all cached entries from memory."""
        with self._lock:
            self._store.clear()

    def __len__(self) -> int:
        with self._lock:
            self._prune_expired(time.monotonic())
            return len(self._store)


_REPORT_CACHE = EphemeralReportCache()


def make_cache_key(normalized_payload: str, lang: str, role: str = "all") -> str:
    """Build a SHA-256 cache key from normalized report data, language, and role."""
    digest_input = f"{normalized_payload}|{lang}|{role}".encode("utf-8")
    return hashlib.sha256(digest_input).hexdigest()


def purge_cached_entry(cache_key: str) -> bool:
    """Remove a single cached report entry by SHA-256 key."""
    return _REPORT_CACHE.delete(cache_key)


def clear_report_cache() -> None:
    """Clear the entire ephemeral report cache."""
    _REPORT_CACHE.clear()


def _get_client() -> genai.Client:
    """Create a Google GenAI client after verifying GEMINI_API_KEY."""
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key or api_key in PLACEHOLDER_KEYS:
        raise MissingApiKeyError("GEMINI_API_KEY is missing or unconfigured.")
    return genai.Client(api_key=api_key)


def _to_float(value: Any) -> float | None:
    """Coerce an optional scalar value to float, returning None if invalid."""
    if value is None or value == "":
        return None
    try:
        return float(value)
    except (TypeError, ValueError):
        return None


def compute_status(result: float, low: float, high: float) -> str:
    """Compare numeric result strictly against the printed reference range."""
    if result < low:
        return "low"
    if result > high:
        return "high"
    return "in"


def compute_gauge(low: float, high: float, value: float) -> float:
    """Compute a calm 0-100 gauge percentage using one reference-width padding."""
    pad = high - low
    if pad <= 0:
        return 50.0
    scale_min = max(0.0, low - pad)
    scale_max = high + pad
    pct = ((value - scale_min) / (scale_max - scale_min)) * 100.0
    return round(min(100.0, max(0.0, pct)), 2)


def _sanitize_text(text: Any, lang: str = "en") -> str:
    """Apply post-check zero-diagnosis filter and return safe educational text."""
    clean = str(text or "").strip()
    if not clean:
        return ""
    if FORBIDDEN_PATTERNS.search(clean):
        logger.warning("Safety guardrail triggered on generated text; substituting neutral text.")
        return SAFE_TEXT_FALLBACK.get(lang, SAFE_TEXT_FALLBACK["en"])
    return clean


def _sanitize_lang_map(obj: Any, fallback_en: str = "") -> dict[str, str]:
    """Sanitize a multilingual dictionary across English, Hindi, and Gujarati."""
    data = obj if isinstance(obj, dict) else {}
    en = _sanitize_text(data.get("en") or fallback_en, "en")
    hi = _sanitize_text(data.get("hi") or en, "hi")
    gu = _sanitize_text(data.get("gu") or en, "gu")
    return {"en": en, "hi": hi, "gu": gu}


def _slugify(name: str, idx: int) -> str:
    """Convert a biomarker name into a stable lowercase identifier slug."""
    slug = re.sub(r"[^a-z0-9]+", "_", name.lower()).strip("_")
    return slug[:24] or f"test_{idx + 1}"


def _extract_pdf_contents(file_bytes: bytes) -> tuple[list[Any], str]:
    """Extract PDF text via PyMuPDF or rasterize pages when the PDF is scanned.

    Args:
        file_bytes: Raw uploaded PDF bytes.

    Returns:
        Tuple of multimodal Gemini content parts and a normalized cacheable fingerprint.
    """
    doc = fitz.open(stream=file_bytes, filetype="pdf")
    try:
        pages_text = [page.get_text("text").strip() for page in doc[:6]]
        combined = "\n".join(txt for txt in pages_text if txt)
        if len(combined) >= 50:
            logger.info("Extracted PDF text (%d pages, %d chars)", len(doc), len(combined))
            normalized_key = re.sub(r"\s+", " ", combined).strip()
            return [f"Lab report text extracted from PDF:\n{combined}"], normalized_key

        logger.info("Sparse PDF text (%d chars); rasterizing pages for multimodal analysis", len(combined))
        contents: list[Any] = []
        if combined:
            contents.append(f"Partial PDF text:\n{combined}")
        for page in doc[:4]:
            pix = page.get_pixmap(dpi=150)
            img = Image.open(io.BytesIO(pix.tobytes("png"))).convert("RGB")
            contents.append(img)
        return contents, hashlib.sha256(file_bytes).hexdigest()
    finally:
        doc.close()


def _load_image_content(file_bytes: bytes) -> tuple[list[Any], str]:
    """Load an uploaded JPG/PNG image into Pillow RGB format and hash its bytes."""
    img = Image.open(io.BytesIO(file_bytes)).convert("RGB")
    logger.info("Loaded image (%dx%d) for Gemini analysis", img.width, img.height)
    return [img], hashlib.sha256(file_bytes).hexdigest()


def _normalize_report(raw: dict[str, Any], lang: str) -> dict[str, Any]:
    """Normalize extracted biomarkers with deterministic statuses, gauges, and deltas."""
    raw_items = raw.get("biomarkers") if isinstance(raw.get("biomarkers"), list) else []
    biomarkers: list[dict[str, Any]] = []
    analogies: dict[str, dict[str, str]] = {}
    deltas: list[dict[str, Any]] = []

    for idx, item in enumerate(raw_items):
        if not isinstance(item, dict):
            continue
        name = str(item.get("name") or "").strip()
        result = _to_float(item.get("result"))
        low = _to_float(item.get("low"))
        high = _to_float(item.get("high"))
        if not name or result is None or low is None or high is None or high <= low:
            continue

        prev = _to_float(item.get("prev"))
        key = str(item.get("key") or _slugify(name, idx)).strip()
        unit = str(item.get("unit") or "").strip()
        status = compute_status(result, low, high)
        gauge = compute_gauge(low, high, result)
        prev_gauge = compute_gauge(low, high, prev) if prev is not None else None
        zone_start = compute_gauge(low, high, low)
        zone_width = round(max(0.0, compute_gauge(low, high, high) - zone_start), 2)

        delta = round(result - prev, 2) if prev is not None else None
        if delta is not None:
            sign = "+" if delta > 0 else ""
            unit_suffix = f" {unit}" if unit else ""
            change_text = f"{prev:g} -> {result:g} ({sign}{delta:g}{unit_suffix})"
            deltas.append(
                {
                    "key": key,
                    "name": name,
                    "prev": prev,
                    "result": result,
                    "delta": delta,
                    "unit": unit,
                    "change_text": change_text,
                }
            )
        else:
            change_text = "No earlier value"

        patient_text = _sanitize_lang_map(
            item.get("patient"),
            fallback_en="Compare this result with the printed reference range to see where it sits.",
        )
        analogies[key] = patient_text

        biomarkers.append(
            {
                "key": key,
                "name": name,
                "result": result,
                "unit": unit,
                "low": low,
                "high": high,
                "prev": prev,
                "status": status,
                "gauge": gauge,
                "prev_gauge": prev_gauge,
                "zone_start": zone_start,
                "zone_width": zone_width,
                "patient": patient_text,
                "doctor": {
                    "delta": delta,
                    "change_text": change_text,
                    "flag": "in" if status == "in" else "out",
                },
            }
        )

    if not biomarkers:
        raise ValueError("No valid biomarkers with numeric result and reference range were extracted.")

    flagged = [b for b in biomarkers if b["status"] != "in"]
    default_summary_en = (
        f"{len(flagged)} of {len(biomarkers)} results sit outside the printed range: "
        f"{', '.join(b['name'] for b in flagged)}. Discuss these values with your doctor."
        if flagged
        else f"All {len(biomarkers)} results sit inside the printed range. Still review them with your doctor."
    )
    raw_patient = raw.get("patient") if isinstance(raw.get("patient"), dict) else {}
    patient_summary = _sanitize_lang_map(raw_patient.get("summary"), fallback_en=default_summary_en)

    raw_caregiver = raw.get("caregiver") if isinstance(raw.get("caregiver"), dict) else {}
    raw_checklist = raw_caregiver.get("checklist") if isinstance(raw_caregiver.get("checklist"), dict) else {}
    checklist = {
        code: [
            _sanitize_text(entry, code)
            for entry in (raw_checklist.get(code) or DEFAULT_CHECKLIST)
            if str(entry).strip()
        ]
        for code in SUPPORTED_LANGS
    }

    raw_questions = raw_caregiver.get("questions") if isinstance(raw_caregiver.get("questions"), list) else []
    questions: list[dict[str, str]] = []
    for idx, q in enumerate(raw_questions):
        if isinstance(q, dict):
            q_map = _sanitize_lang_map(q)
            if q_map["en"]:
                questions.append({"key": str(q.get("key") or f"q-{idx}"), **q_map})

    if not questions:
        for b in flagged:
            questions.append(
                {
                    "key": f"{b['key']}-flag",
                    "en": f"{b['name']} is outside the printed range. What does it mean for me, and should it be repeated?",
                    "hi": f"{b['name']} सामान्य दायरे से बाहर है। मेरे लिए इसका क्या मतलब है, और क्या यह टेस्ट फिर से कराना चाहिए?",
                    "gu": f"{b['name']} સામાન્ય હદની બહાર છે. મારા માટે આનો શું અર્થ છે, અને શું આ ટેસ્ટ ફરી કરાવવો જોઈએ?",
                }
            )

    triage = sorted(
        [
            {
                "key": b["key"],
                "name": b["name"],
                "result": b["result"],
                "unit": b["unit"],
                "low": b["low"],
                "high": b["high"],
                "prev": b["prev"],
                "status": b["status"],
                "flag": b["doctor"]["flag"],
                "delta": b["doctor"]["delta"],
                "change_text": b["doctor"]["change_text"],
            }
            for b in biomarkers
        ],
        key=lambda row: 0 if row["status"] != "in" else 1,
    )

    return {
        "lang": lang if lang in SUPPORTED_LANGS else "en",
        "biomarkers": biomarkers,
        "patient": {
            "summary": patient_summary,
            "analogies": analogies,
        },
        "caregiver": {
            "checklist": checklist,
            "questions": questions,
        },
        "doctor": {
            "triage": triage,
            "deltas": deltas,
        },
        "disclaimer": DISCLAIMER,
    }


def _parse_json_lenient(raw_text: str) -> dict[str, Any]:
    """Parse JSON cleanly, repairing minor trailing commas or markdown wrappers if present."""
    text = raw_text.strip()
    if text.startswith("```"):
        text = re.sub(r"^```(?:json)?\s*|\s*```$", "", text, flags=re.DOTALL).strip()
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        start, end = text.find("{"), text.rfind("}")
        if start >= 0 and end > start:
            text = text[start : end + 1]
        cleaned = re.sub(r",(\s*[}\]])", r"\1", text)
        return json.loads(cleaned)


def _extract_response_dict(response: Any) -> dict[str, Any]:
    """Extract a structured dictionary from a Google GenAI response object."""
    parsed_obj = getattr(response, "parsed", None)
    if isinstance(parsed_obj, BaseModel):
        return parsed_obj.model_dump()
    if isinstance(parsed_obj, dict):
        return parsed_obj
    return _parse_json_lenient(getattr(response, "text", "") or "")


def _call_gemini_with_retry(
    client: genai.Client,
    contents: list[Any],
    schema: type[BaseModel],
    max_output_tokens: int,
    max_attempts: int = 2,
) -> dict[str, Any]:
    """Invoke Gemini structured generation with a lightweight retry on malformed JSON."""
    last_error: Exception | None = None
    for attempt in range(1, max_attempts + 1):
        try:
            response = client.models.generate_content(
                model=MODEL_NAME,
                contents=contents,
                config=types.GenerateContentConfig(
                    system_instruction=SYSTEM_INSTRUCTION,
                    response_mime_type="application/json",
                    response_schema=schema,
                    max_output_tokens=max_output_tokens,
                    temperature=0.2,
                ),
            )
            return _extract_response_dict(response)
        except json.JSONDecodeError as exc:
            last_error = exc
            logger.warning("Gemini JSON parse retry (%d/%d)", attempt, max_attempts)
    assert last_error is not None
    raise last_error


def analyze_report_with_cache_key(
    *,
    file_bytes: bytes | None = None,
    filename: str = "",
    mimetype: str = "",
    biomarkers: list[dict[str, Any]] | None = None,
    lang: str = "en",
    role: str = "all",
) -> tuple[dict[str, Any], str]:
    """Analyze a lab report with ephemeral SHA-256 TTL caching and return (report, cache_key).

    Args:
        file_bytes: Raw PDF or image bytes when uploading a file.
        filename: Original sanitized filename for extension detection.
        mimetype: Uploaded content MIME type.
        biomarkers: List of manually entered biomarker dicts.
        lang: Target display language (`en`, `hi`, or `gu`).
        role: Logical role namespace included in the SHA-256 cache key.

    Returns:
        Tuple of the normalized unified report dictionary and its SHA-256 cache key.
    """
    client = _get_client()
    contents: list[Any] = []
    normalized_lang = lang if lang in SUPPORTED_LANGS else "en"

    if file_bytes is not None:
        ext = os.path.splitext(filename.lower())[1]
        if ext == ".pdf" or mimetype == "application/pdf":
            parts, fingerprint = _extract_pdf_contents(file_bytes)
        elif ext in (".jpg", ".jpeg", ".png") or mimetype in ("image/jpeg", "image/png"):
            parts, fingerprint = _load_image_content(file_bytes)
        else:
            raise ValueError("Unsupported file type. Upload a PDF, JPG, or PNG.")
        contents.extend(parts)
        contents.append(
            f"Extract all lab test names, numeric results, units, printed reference ranges (low, high), "
            f"and any prior comparison values from this report. Primary UI language: '{normalized_lang}'.\n"
            f"{PROMPT_SCHEMA_HINT}"
        )
    elif biomarkers:
        serialized = json.dumps(biomarkers, sort_keys=True, ensure_ascii=False)
        fingerprint = serialized
        contents.append(
            f"Use these exact user-entered lab biomarkers (preserve name, result, unit, low, high, prev) "
            f"and generate the educational explanations, analogies, checklist, and questions. "
            f"Primary UI language: '{normalized_lang}'.\nBiomarkers JSON:\n{serialized}\n\n{PROMPT_SCHEMA_HINT}"
        )
    else:
        raise ValueError("Provide either a lab report file or a non-empty biomarkers array.")

    cache_key = make_cache_key(fingerprint, normalized_lang, role)
    cached = _REPORT_CACHE.get(cache_key)
    if cached is not None:
        logger.info("Cache hit for ephemeral report analysis (lang=%s, key=%s)", normalized_lang, cache_key[:10])
        return cached, cache_key

    logger.info("Calling Gemini (%s) for structured report analysis (lang=%s)", MODEL_NAME, normalized_lang)
    parsed = _call_gemini_with_retry(client, contents, ReportSchema, max_output_tokens=8192)
    report = _normalize_report(parsed, normalized_lang)
    _REPORT_CACHE.set(cache_key, report)
    logger.info("Normalized and cached report with %d biomarkers", len(report["biomarkers"]))
    return report, cache_key


def analyze_report(
    *,
    file_bytes: bytes | None = None,
    filename: str = "",
    mimetype: str = "",
    biomarkers: list[dict[str, Any]] | None = None,
    lang: str = "en",
) -> dict[str, Any]:
    """Analyze a lab report file (PDF/image) or manual biomarkers list using Gemini."""
    report, _ = analyze_report_with_cache_key(
        file_bytes=file_bytes,
        filename=filename,
        mimetype=mimetype,
        biomarkers=biomarkers,
        lang=lang,
    )
    return report


def answer_care_question(report: dict[str, Any] | None, question: str, lang: str = "en") -> str:
    """Answer a patient/caregiver follow-up question calmly using loaded biomarkers and safety rules."""
    client = _get_client()
    code = lang if lang in SUPPORTED_LANGS else "en"
    markers = (report or {}).get("biomarkers") or []
    summary_lines = [
        f"- {m.get('name')}: {m.get('result')} {m.get('unit', '')} "
        f"(ref {m.get('low')}–{m.get('high')}, status={m.get('status', 'unknown')}, prev={m.get('prev')})"
        for m in markers[:20]
    ]
    context = "\n".join(summary_lines) or "No lab values loaded yet."
    prompt = (
        f"Loaded lab values:\n{context}\n\n"
        f"User question: {question}\n\n"
        f"Respond in 2-3 calm, simple sentences in {LANG_DISPLAY_NAMES[code]}. "
        f"Explain units/terms or suggest a neutral question for their doctor. "
        f"NEVER diagnose diseases, name conditions, prescribe medicines/supplements, or advise ignoring out-of-range results."
    )
    logger.info("Calling Gemini (%s) for Care Chat AI helper (lang=%s)", MODEL_NAME, code)
    parsed = _call_gemini_with_retry(client, [prompt], ChatReplySchema, max_output_tokens=500)
    clean = _sanitize_text(parsed.get("reply", ""), code)
    return clean or SAFE_TEXT_FALLBACK[code]
