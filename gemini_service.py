"""Gemini-powered lab report extraction and zero-diagnosis explanation service."""

from __future__ import annotations

import io
import json
import logging
import os
import re
from typing import Any

import pymupdf as fitz  # PyMuPDF
from google import genai
from google.genai import types
from PIL import Image
from pydantic import BaseModel

logger = logging.getLogger(__name__)

MODEL_NAME = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")


class LangTextSchema(BaseModel):
    en: str
    hi: str
    gu: str


class BiomarkerSchema(BaseModel):
    key: str
    name: str
    result: float
    unit: str
    low: float
    high: float
    prev: float | None = None
    patient: LangTextSchema


class PatientSummarySchema(BaseModel):
    summary: LangTextSchema


class CaregiverChecklistSchema(BaseModel):
    en: list[str]
    hi: list[str]
    gu: list[str]


class CaregiverQuestionSchema(BaseModel):
    key: str
    en: str
    hi: str
    gu: str


class CaregiverSchema(BaseModel):
    checklist: CaregiverChecklistSchema
    questions: list[CaregiverQuestionSchema]


class ReportSchema(BaseModel):
    biomarkers: list[BiomarkerSchema]
    patient: PatientSummarySchema
    caregiver: CaregiverSchema
    disclaimer: str


class ChatReplySchema(BaseModel):
    reply: str
DISCLAIMER = (
    "Educational summary only. Not a medical diagnosis or prescription. "
    "Please review all results with a qualified healthcare professional."
)

SYSTEM_INSTRUCTION = """You are ClearCare Bridge, a calm, educational lab-report explainer.
STRICT ZERO-DIAGNOSIS SAFETY RULES (MANDATORY):
1. Compare every numeric value STRICTLY against the reference range (low, high) printed on the report.
2. NEVER diagnose diseases or name possible medical conditions (never mention anemia, leukemia, infection, diabetes, cancer, thyroid disease, deficiency disease, etc.).
3. NEVER prescribe, recommend, or suggest medicines, supplements, dosages, or treatments.
4. NEVER advise ignoring or dismissing any out-of-range result.
5. Generate ONLY:
   - Calm, plain-language educational explanations/analogies of what each biomarker normally does in English ("en"), Hindi ("hi"), and Gujarati ("gu").
   - For Hindi ("hi") and Gujarati ("gu"), use simple, warm, everyday conversational language that any patient or elder easily understands. Avoid formal, bookish, archaic, or heavy Sanskritized words, and write biomarker names naturally in Devanagari or Gujarati script (e.g., "हीमोग्लोबिन", "विटामिन डी" / "હિમોગ્લોબિન", "વિટામિન ડી") so it reads and speaks like a native speaker.
   - Neutral, open-ended questions for a qualified doctor in simple English, Hindi, and Gujarati.
   - A neutral OPD visit preparation checklist in simple English, Hindi, and Gujarati.
   - Factual numeric deltas when a prior/previous value exists.
6. If two report dates or prior comparison values are present, extract the latest value as "result" and the earlier value as "prev" (otherwise null).
7. Always return valid JSON matching the requested schema and include the exact disclaimer string."""

PROMPT_SCHEMA_HINT = """Return ONLY a single JSON object with this exact structure:
{
  "biomarkers": [
    {
      "key": "short_lowercase_slug",
      "name": "Test Name",
      "result": 10.4,
      "unit": "g/dL",
      "low": 12.0,
      "high": 15.5,
      "prev": 9.8,
      "patient": {
        "en": "Calm educational analogy in English (no disease names).",
        "hi": "Calm educational analogy in Hindi (Devanagari script, no disease names).",
        "gu": "Calm educational analogy in Gujarati (Gujarati script, no disease names)."
      }
    }
  ],
  "patient": {
    "summary": {
      "en": "Calm 1-2 sentence plain-language overview in English.",
      "hi": "Calm 1-2 sentence plain-language overview in Hindi.",
      "gu": "Calm 1-2 sentence plain-language overview in Gujarati."
    }
  },
  "caregiver": {
    "checklist": {
      "en": ["Neutral OPD prep item 1", "..."],
      "hi": ["...", "..."],
      "gu": ["...", "..."]
    },
    "questions": [
      {
        "key": "slug-flag",
        "en": "Neutral open-ended question for the doctor in English.",
        "hi": "Neutral open-ended question in Hindi.",
        "gu": "Neutral open-ended question in Gujarati."
      }
    ]
  },
  "disclaimer": "Educational summary only. Not a medical diagnosis or prescription. Please review all results with a qualified healthcare professional."
}"""

# Lightweight post-check guardrail patterns (catches diagnostic/prescriptive/dismissive language).
_FORBIDDEN_PATTERNS = re.compile(
    r"\b("
    r"anemia|anaemia|leukemia|leukaemia|lymphoma|cancer|carcinoma|tumor|tumour|"
    r"infection|sepsis|diabetes|diabetic|hypothyroid\w*|hyperthyroid\w*|"
    r"hepatitis|cirrhosis|renal failure|kidney disease|heart failure|"
    r"deficiency disease|rickets|osteomalacia|thrombocytopenia|polycythemia|"
    r"diagnos\w*|prescrib\w*|you (likely |probably )?have|indicates you|"
    r"take \d+|tablet|capsule|dosage|supplement with|ignore (this|the) result|"
    r"nothing to worry about|no need to see a doctor"
    r")\b",
    re.IGNORECASE,
)
_SAFE_TEXT_FALLBACK = {
    "en": "This biomarker sits outside or near its printed reference range. Please review what it means for you with your doctor.",
    "hi": "यह नंबर रिपोर्ट की सामान्य सीमा के पास या उससे बाहर है। इसका सही मतलब अपने डॉक्टर से समझें।",
    "gu": "આ આંકડો રિપોર્ટની સામાન્ય હદની બહાર કે નજીક છે. તમારા માટે તેનો અર્થ શું છે તે ડૉક્ટરને પૂછો.",
}


class MissingApiKeyError(RuntimeError):
    """Raised when GEMINI_API_KEY is missing or still set to the placeholder."""


def _get_client() -> genai.Client:
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key or api_key in {"your_key_here", "your_gemini_api_key_here"}:
        raise MissingApiKeyError("GEMINI_API_KEY is missing or unconfigured.")
    return genai.Client(api_key=api_key)


def _to_float(value: Any) -> float | None:
    if value is None or value == "":
        return None
    try:
        return float(value)
    except (TypeError, ValueError):
        return None


def compute_status(result: float, low: float, high: float) -> str:
    """Strictly compare result against the printed reference range."""
    if result < low:
        return "low"
    if result > high:
        return "high"
    return "in"


def compute_gauge(low: float, high: float, value: float) -> float:
    """Compute calm 0-100 gauge percentage (one reference-width padding beyond range)."""
    pad = high - low
    if pad <= 0:
        return 50.0
    scale_min = max(0.0, low - pad)
    scale_max = high + pad
    pct = ((value - scale_min) / (scale_max - scale_min)) * 100.0
    return round(min(100.0, max(0.0, pct)), 2)


def _sanitize_text(text: Any, lang: str = "en") -> str:
    clean = str(text or "").strip()
    if not clean:
        return ""
    if _FORBIDDEN_PATTERNS.search(clean):
        logger.warning("Safety guardrail triggered on generated text; substituting neutral text.")
        return _SAFE_TEXT_FALLBACK.get(lang, _SAFE_TEXT_FALLBACK["en"])
    return clean


def _sanitize_lang_map(obj: Any, fallback_en: str = "") -> dict[str, str]:
    data = obj if isinstance(obj, dict) else {}
    en = _sanitize_text(data.get("en") or fallback_en, "en")
    hi = _sanitize_text(data.get("hi") or en, "hi")
    gu = _sanitize_text(data.get("gu") or en, "gu")
    return {"en": en, "hi": hi, "gu": gu}


def _slugify(name: str, idx: int) -> str:
    slug = re.sub(r"[^a-z0-9]+", "_", name.lower()).strip("_")
    return slug[:24] or f"test_{idx + 1}"


def _extract_pdf_contents(file_bytes: bytes) -> list[Any]:
    """Extract PDF text with PyMuPDF; rasterize pages if the PDF appears scanned."""
    doc = fitz.open(stream=file_bytes, filetype="pdf")
    try:
        pages_text = [page.get_text("text").strip() for page in doc[:6]]
        combined = "\n".join(t for t in pages_text if t)
        if len(combined) >= 50:
            logger.info("Extracted %d chars of text from PDF (%d pages)", len(combined), len(doc))
            return [f"Lab report text extracted from PDF:\n{combined}"]

        logger.info("PDF has sparse text (%d chars); rendering pages for multimodal analysis", len(combined))
        contents: list[Any] = []
        if combined:
            contents.append(f"Partial PDF text:\n{combined}")
        for page in doc[:4]:
            pix = page.get_pixmap(dpi=150)
            img = Image.open(io.BytesIO(pix.tobytes("png"))).convert("RGB")
            contents.append(img)
        return contents
    finally:
        doc.close()


def _load_image_content(file_bytes: bytes) -> list[Any]:
    img = Image.open(io.BytesIO(file_bytes)).convert("RGB")
    logger.info("Loaded image (%dx%d) for Gemini analysis", img.width, img.height)
    return [img]


def _normalize_report(raw: dict[str, Any], lang: str) -> dict[str, Any]:
    """Compute deterministic statuses, gauges, and deltas, and enforce safety filter."""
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
            deltas.append({
                "key": key,
                "name": name,
                "prev": prev,
                "result": result,
                "delta": delta,
                "unit": unit,
                "change_text": change_text,
            })
        else:
            change_text = "No earlier value"

        patient_text = _sanitize_lang_map(
            item.get("patient"),
            fallback_en="Compare this result with the printed reference range to see where it sits.",
        )
        analogies[key] = patient_text

        biomarkers.append({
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
        })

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
    default_checks = [
        "Bring every earlier lab report",
        "List all medicines and supplements being taken",
        "Write down symptoms and when they started",
        "Note your questions in your own words",
        "Bring a family member who can take notes",
    ]
    checklist = {
        code: [
            _sanitize_text(entry, code)
            for entry in (raw_checklist.get(code) or default_checks)
            if str(entry).strip()
        ]
        for code in ("en", "hi", "gu")
    }

    raw_questions = raw_caregiver.get("questions") if isinstance(raw_caregiver.get("questions"), list) else []
    questions = []
    for idx, q in enumerate(raw_questions):
        if isinstance(q, dict):
            q_map = _sanitize_lang_map(q)
            if q_map["en"]:
                questions.append({"key": str(q.get("key") or f"q-{idx}"), **q_map})

    if not questions:
        for b in flagged:
            questions.append({
                "key": f"{b['key']}-flag",
                "en": f"{b['name']} is outside the printed range. What does it mean for me, and should it be repeated?",
                "hi": f"{b['name']} सामान्य दायरे से बाहर है। मेरे लिए इसका क्या मतलब है, और क्या यह टेस्ट फिर से कराना चाहिए?",
                "gu": f"{b['name']} સામાન્ય હદની બહાર છે. મારા માટે આનો શું અર્થ છે, અને શું આ ટેસ્ટ ફરી કરાવવો જોઈએ?",
            })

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
        "lang": lang if lang in ("en", "hi", "gu") else "en",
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


def analyze_report(
    *,
    file_bytes: bytes | None = None,
    filename: str = "",
    mimetype: str = "",
    biomarkers: list[dict[str, Any]] | None = None,
    lang: str = "en",
) -> dict[str, Any]:
    """Analyze a lab report file (PDF/image) or manual biomarkers list using Gemini."""
    client = _get_client()
    contents: list[Any] = []

    if file_bytes is not None:
        ext = os.path.splitext(filename.lower())[1]
        if ext == ".pdf" or mimetype == "application/pdf":
            contents.extend(_extract_pdf_contents(file_bytes))
        elif ext in (".jpg", ".jpeg", ".png") or mimetype in ("image/jpeg", "image/png"):
            contents.extend(_load_image_content(file_bytes))
        else:
            raise ValueError("Unsupported file type. Upload a PDF, JPG, or PNG.")
        task_prompt = (
            f"Extract all lab test names, numeric results, units, printed reference ranges (low, high), "
            f"and any prior comparison values from this report. Primary UI language: '{lang}'.\n"
            f"{PROMPT_SCHEMA_HINT}"
        )
        contents.append(task_prompt)
    elif biomarkers:
        serialized = json.dumps(biomarkers, ensure_ascii=False)
        contents.append(
            f"Use these exact user-entered lab biomarkers (preserve name, result, unit, low, high, prev) "
            f"and generate the educational explanations, analogies, checklist, and questions. "
            f"Primary UI language: '{lang}'.\nBiomarkers JSON:\n{serialized}\n\n{PROMPT_SCHEMA_HINT}"
        )
    else:
        raise ValueError("Provide either a lab report file or a non-empty biomarkers array.")

    logger.info("Calling Gemini (%s) for structured report analysis (lang=%s)", MODEL_NAME, lang)
    response = client.models.generate_content(
        model=MODEL_NAME,
        contents=contents,
        config=types.GenerateContentConfig(
            system_instruction=SYSTEM_INSTRUCTION,
            response_mime_type="application/json",
            response_schema=ReportSchema,
            max_output_tokens=8192,
            temperature=0.2,
        ),
    )

    parsed_obj = getattr(response, "parsed", None)
    if isinstance(parsed_obj, BaseModel):
        parsed = parsed_obj.model_dump()
    elif isinstance(parsed_obj, dict):
        parsed = parsed_obj
    else:
        parsed = _parse_json_lenient(response.text or "")

    report = _normalize_report(parsed, lang)
    logger.info("Normalized report with %d biomarkers", len(report["biomarkers"]))
    return report


def answer_care_question(report: dict[str, Any] | None, question: str, lang: str = "en") -> str:
    """Answer a patient/caregiver follow-up question calmly using loaded biomarkers and strict safety rules."""
    client = _get_client()
    code = lang if lang in ("en", "hi", "gu") else "en"
    lang_names = {"en": "English", "hi": "simple everyday Hindi (Devanagari)", "gu": "simple everyday Gujarati"}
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
        f"Respond in 2-3 calm, simple sentences in {lang_names[code]}. "
        f"Explain units/terms or suggest a neutral question for their doctor. "
        f"NEVER diagnose diseases, name conditions, prescribe medicines/supplements, or advise ignoring out-of-range results."
    )
    logger.info("Calling Gemini (%s) for Care Chat AI helper (lang=%s)", MODEL_NAME, code)
    response = client.models.generate_content(
        model=MODEL_NAME,
        contents=[prompt],
        config=types.GenerateContentConfig(
            system_instruction=SYSTEM_INSTRUCTION,
            response_mime_type="application/json",
            response_schema=ChatReplySchema,
            max_output_tokens=500,
            temperature=0.2,
        ),
    )
    parsed_obj = getattr(response, "parsed", None)
    if isinstance(parsed_obj, BaseModel):
        raw_reply = parsed_obj.model_dump().get("reply", "")
    elif isinstance(parsed_obj, dict):
        raw_reply = parsed_obj.get("reply", "")
    else:
        raw_reply = _parse_json_lenient(response.text or "").get("reply", "")

    clean = _sanitize_text(raw_reply, code)
    return clean or _SAFE_TEXT_FALLBACK[code]
