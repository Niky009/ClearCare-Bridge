"""ClearCare Bridge Flask backend serving the static UI and Gemini analysis API."""

from __future__ import annotations

import asyncio
import io
import logging
import os
import secrets
import threading
import time
import uuid
from collections import defaultdict, deque
from typing import Any

import edge_tts
from dotenv import load_dotenv
from flask import Flask, Response, abort, jsonify, request, send_from_directory
from flask_compress import Compress
from flask_cors import CORS
from gtts import gTTS
from werkzeug.exceptions import HTTPException
from werkzeug.utils import secure_filename

from gemini_service import (
    MissingApiKeyError,
    analyze_report_with_cache_key,
    answer_care_question,
    purge_cached_entry,
)

load_dotenv()

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger(__name__)

# Application configuration constants
FRONTEND_DIR: str = os.path.join(os.path.dirname(os.path.abspath(__file__)), "clearcare-bridge")
MAX_CONTENT_LENGTH: int = 5 * 1024 * 1024  # 5 MB upload cap
SESSION_TTL_SECONDS: int = 900
STATIC_CACHE_MAX_AGE: int = 3600
RATE_LIMIT_MAX_REQUESTS: int = 30
RATE_LIMIT_WINDOW_SECONDS: int = 60

ALLOWED_EXTENSIONS: frozenset[str] = frozenset({".pdf", ".jpg", ".jpeg", ".png"})
ALLOWED_ROLES: frozenset[str] = frozenset({"patient", "caregiver", "doctor"})
STATIC_CACHE_PATHS: frozenset[str] = frozenset({"/styles.css", "/app.js"})

TTS_VOICES: dict[str, str] = {
    "en": "en-IN-NeerjaNeural",
    "hi": "hi-IN-SwaraNeural",
    "gu": "gu-IN-DhwaniNeural",
}

CONTENT_SECURITY_POLICY: str = (
    "default-src 'self'; "
    "script-src 'self'; "
    "style-src 'self'; "
    "img-src 'self' data:; "
    "media-src 'self' blob:; "
    "frame-src https://www.openstreetmap.org; "
    "connect-src 'self'; "
    "object-src 'none'; "
    "base-uri 'self'; "
    "form-action 'self'"
)

SECURITY_HEADERS: dict[str, str] = {
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "no-referrer",
    "Permissions-Policy": "geolocation=(self), microphone=(self), camera=()",
    "Content-Security-Policy": CONTENT_SECURITY_POLICY,
}


class SlidingWindowRateLimiter:
    """Thread-safe per-IP sliding-window rate limiter for AI endpoints."""

    def __init__(self, max_requests: int = RATE_LIMIT_MAX_REQUESTS, window_seconds: int = RATE_LIMIT_WINDOW_SECONDS) -> None:
        """Configure request ceiling and sliding time window."""
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self._lock = threading.Lock()
        self._hits: dict[str, deque[float]] = defaultdict(deque)

    def check(self, client_ip: str) -> bool:
        """Record a hit for client_ip and return True if within allowed quota."""
        now = time.monotonic()
        cutoff = now - self.window_seconds
        with self._lock:
            bucket = self._hits[client_ip]
            while bucket and bucket[0] <= cutoff:
                bucket.popleft()
            if len(bucket) >= self.max_requests:
                return False
            bucket.append(now)
            return True

    def reset(self) -> None:
        """Clear all recorded rate-limit buckets (for testing)."""
        with self._lock:
            self._hits.clear()


app = Flask(__name__, static_folder=FRONTEND_DIR, static_url_path="")
app.config["MAX_CONTENT_LENGTH"] = MAX_CONTENT_LENGTH
Compress(app)

allowed_origins = [
    origin.strip()
    for origin in os.getenv(
        "ALLOWED_ORIGINS",
        "http://127.0.0.1:5000,http://localhost:5000,http://127.0.0.1:8080,http://localhost:8080",
    ).split(",")
    if origin.strip()
]
CORS(app, resources={r"/api/*": {"origins": allowed_origins}})

# Ephemeral in-memory session store and reverse token lookup (DPDP Act 2023 compliance).
SESSIONS: dict[str, dict[str, Any]] = {}
TOKEN_INDEX: dict[str, tuple[str, str]] = {}
RATE_LIMITER = SlidingWindowRateLimiter()


def _client_ip() -> str:
    """Resolve requester IP address for rate limiting without storing PII."""
    forwarded = request.headers.get("X-Forwarded-For", "").split(",")[0].strip()
    return forwarded or request.remote_addr or "127.0.0.1"


def _enforce_rate_limit() -> None:
    """Abort with HTTP 429 if the caller exceeds the sliding-window quota."""
    if not RATE_LIMITER.check(_client_ip()):
        abort(429, description="Rate limit exceeded. Please wait a minute and try again.")


def _parse_json_body() -> dict[str, Any]:
    """Parse JSON request payload strictly, raising 400 on malformed JSON."""
    if not request.data:
        return {}
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        abort(400, description="Malformed JSON request body.")
    return data


def _prune_expired_sessions() -> None:
    """Remove sessions older than SESSION_TTL_SECONDS and purge their cache entries."""
    now = time.monotonic()
    expired_ids = [
        sid
        for sid, data in SESSIONS.items()
        if now - data.get("created_at", now) >= SESSION_TTL_SECONDS
    ]
    for sid in expired_ids:
        _purge_session(sid)


def _scope_shared_payload(session: dict[str, Any], role: str) -> dict[str, Any]:
    """Return strictly role-isolated data for a shared magic token."""
    full = session["report"]
    if role == "patient":
        patient_biomarkers = [
            {
                "key": b["key"],
                "name": b["name"],
                "result": b["result"],
                "unit": b["unit"],
                "low": b["low"],
                "high": b["high"],
                "prev": b["prev"],
                "status": b["status"],
                "gauge": b["gauge"],
                "prev_gauge": b["prev_gauge"],
                "zone_start": b["zone_start"],
                "zone_width": b["zone_width"],
                "patient": b["patient"],
            }
            for b in full.get("biomarkers", [])
        ]
        return {
            "role": "patient",
            "report": {
                "lang": full["lang"],
                "biomarkers": patient_biomarkers,
                "patient": full["patient"],
                "caregiver": {"questions": full.get("caregiver", {}).get("questions", [])},
                "disclaimer": full["disclaimer"],
            },
            "tokens": {"doctor": session["tokens"]["doctor"]},
            "chat": session["chat"],
        }

    if role == "doctor":
        return {
            "role": "doctor",
            "report": {
                "lang": full["lang"],
                "doctor": full["doctor"],
                "disclaimer": full["disclaimer"],
            },
        }

    return {
        "role": "caregiver",
        "report": full,
        "chat": session["chat"],
        "tokens": session["tokens"],
    }


def _purge_session(session_id: str) -> bool:
    """Remove session, all role tokens, and matching ephemeral cache entry from memory."""
    session = SESSIONS.pop(session_id, None)
    if not session:
        return False
    for tok in session.get("tokens", {}).values():
        TOKEN_INDEX.pop(tok, None)
    cache_key = session.get("cache_key")
    if cache_key:
        purge_cached_entry(cache_key)
    return True


@app.after_request
def apply_headers(response: Response) -> Response:
    """Attach HTTP security headers and endpoint-appropriate Cache-Control directives."""
    for header, value in SECURITY_HEADERS.items():
        response.headers.setdefault(header, value)
    if request.path in STATIC_CACHE_PATHS and response.status_code == 200:
        response.headers["Cache-Control"] = f"public, max-age={STATIC_CACHE_MAX_AGE}"
    elif request.path == "/" or request.path.startswith("/api/"):
        response.headers["Cache-Control"] = "no-store"
    return response


@app.errorhandler(400)
def handle_bad_request(err: HTTPException) -> tuple[Response, int]:
    """Return consistent JSON error payload for HTTP 400."""
    return jsonify({"error": "INVALID_INPUT", "message": err.description or "Invalid request."}), 400


@app.errorhandler(404)
def handle_not_found(err: HTTPException) -> tuple[Response, int]:
    """Return consistent JSON error payload for HTTP 404."""
    return jsonify({"error": "NOT_FOUND", "message": err.description or "Resource not found."}), 404


@app.errorhandler(413)
def handle_payload_too_large(_err: HTTPException) -> tuple[Response, int]:
    """Return consistent JSON error payload for oversized uploads (> 5 MB)."""
    return jsonify({"error": "PAYLOAD_TOO_LARGE", "message": "Uploaded payload exceeds the 5 MB limit."}), 413


@app.errorhandler(429)
def handle_rate_limited(err: HTTPException) -> tuple[Response, int]:
    """Return consistent JSON error payload for rate-limited callers."""
    return jsonify({"error": "RATE_LIMITED", "message": err.description or "Too many requests."}), 429


@app.errorhandler(500)
def handle_internal_error(_err: Exception) -> tuple[Response, int]:
    """Return consistent JSON error payload for unexpected server errors."""
    return jsonify({"error": "INTERNAL_ERROR", "message": "An unexpected server error occurred."}), 500


@app.get("/")
def index() -> Response:
    """Serve the ClearCare Bridge single-page frontend."""
    return send_from_directory(FRONTEND_DIR, "index.html")


@app.post("/api/analyze")
def analyze() -> tuple[Response, int]:
    """Analyze an uploaded PDF/image lab report or manual biomarker entries."""
    _enforce_rate_limit()
    _prune_expired_sessions()
    try:
        if request.content_type and "multipart/form-data" in request.content_type:
            uploaded = request.files.get("file")
            if not uploaded or not uploaded.filename:
                abort(400, description="No file uploaded.")

            safe_name = secure_filename(uploaded.filename)
            ext = os.path.splitext(safe_name.lower())[1]
            if ext not in ALLOWED_EXTENSIONS:
                abort(400, description="Only PDF, JPG, and PNG files are allowed.")

            lang = (request.form.get("lang") or "en").strip().lower()
            file_bytes = uploaded.read()
            if not file_bytes:
                abort(400, description="Uploaded file is empty.")
            if len(file_bytes) > MAX_CONTENT_LENGTH:
                abort(413)

            logger.info("POST /api/analyze file_ext=%s size=%d lang=%s", ext, len(file_bytes), lang)
            report, cache_key = analyze_report_with_cache_key(
                file_bytes=file_bytes,
                filename=safe_name,
                mimetype=uploaded.mimetype or "",
                lang=lang,
            )
        else:
            payload = _parse_json_body()
            biomarkers = payload.get("biomarkers")
            lang = str(payload.get("lang") or "en").strip().lower()
            if not isinstance(biomarkers, list) or not biomarkers:
                abort(400, description="Provide a non-empty biomarkers array.")

            logger.info("POST /api/analyze manual count=%d lang=%s", len(biomarkers), lang)
            report, cache_key = analyze_report_with_cache_key(biomarkers=biomarkers, lang=lang)

        session_id = uuid.uuid4().hex
        tokens = {role: secrets.token_urlsafe(12) for role in ("patient", "caregiver", "doctor")}
        SESSIONS[session_id] = {
            "report": report,
            "chat": [],
            "tokens": tokens,
            "cache_key": cache_key,
            "created_at": time.monotonic(),
        }
        for role, tok in tokens.items():
            TOKEN_INDEX[tok] = (session_id, role)

        logger.info("Created ephemeral session %s (%d biomarkers)", session_id, len(report["biomarkers"]))
        return jsonify({"session_id": session_id, "tokens": tokens, "report": report}), 200

    except MissingApiKeyError as exc:
        logger.warning("Analysis skipped — missing GEMINI_API_KEY: %s", exc)
        return jsonify({"error": "MISSING_API_KEY", "message": str(exc)}), 503
    except ValueError as exc:
        logger.warning("Validation error during analysis: %s", exc)
        return jsonify({"error": "INVALID_INPUT", "message": str(exc)}), 400
    except HTTPException:
        raise
    except Exception as exc:
        logger.exception("Unexpected error during /api/analyze")
        return jsonify({"error": "ANALYSIS_FAILED", "message": str(exc)}), 500


@app.get("/api/shared/<token>")
def get_shared(token: str) -> tuple[Response, int]:
    """Return strictly role-scoped report data for a zero-login share token."""
    _prune_expired_sessions()
    entry = TOKEN_INDEX.get(token)
    if not entry:
        return jsonify({"error": "LINK_EXPIRED", "message": "Share link is invalid or expired."}), 404
    session_id, role = entry
    session = SESSIONS.get(session_id)
    if not session:
        TOKEN_INDEX.pop(token, None)
        return jsonify({"error": "LINK_EXPIRED", "message": "Session data has been deleted."}), 404

    logger.info("GET /api/shared role=%s session=%s", role, session_id)
    return jsonify(_scope_shared_payload(session, role)), 200


@app.post("/api/chat")
def post_chat() -> tuple[Response, int]:
    """Append a care-chat message via session_id (demo) or role-locked share token."""
    payload = _parse_json_body()
    token = str(payload.get("token") or "").strip()
    session_id = str(payload.get("session_id") or "").strip()
    requested_role = str(payload.get("role") or "").strip().lower()
    text = str(payload.get("text") or "").strip()[:500]

    if token:
        entry = TOKEN_INDEX.get(token)
        if not entry or entry[0] not in SESSIONS:
            return jsonify({"error": "SESSION_NOT_FOUND", "message": "Share link is invalid or expired."}), 404
        session_id, locked_role = entry
        if locked_role == "doctor" or (requested_role and requested_role != locked_role):
            return jsonify({"error": "ROLE_FORBIDDEN", "message": f"Token may only post as '{locked_role}'."}), 403
        role = locked_role
    else:
        if not session_id or session_id not in SESSIONS:
            return jsonify({"error": "SESSION_NOT_FOUND", "message": "Active session not found."}), 404
        role = requested_role

    if role not in ALLOWED_ROLES or not text:
        abort(400, description="Valid role and non-empty text are required.")

    entry = {"role": role, "text": text}
    SESSIONS[session_id]["chat"].append(entry)
    logger.info("Appended chat message to session %s (role=%s, total=%d)", session_id, role, len(SESSIONS[session_id]["chat"]))
    return jsonify({"message": entry, "chat": SESSIONS[session_id]["chat"]}), 200


@app.post("/api/chat/ai")
def post_chat_ai() -> tuple[Response, int]:
    """Generate a non-diagnostic educational AI helper reply grounded in the current report."""
    _enforce_rate_limit()
    payload = _parse_json_body()
    token = str(payload.get("token") or "").strip()
    session_id = str(payload.get("session_id") or "").strip()
    text = str(payload.get("text") or "").strip()[:500]
    lang = str(payload.get("lang") or "en").strip().lower()
    if not text:
        abort(400, description="Question text is required.")

    report: dict[str, Any] | None = None
    active_session: dict[str, Any] | None = None

    if token:
        entry = TOKEN_INDEX.get(token)
        if not entry or entry[0] not in SESSIONS:
            return jsonify({"error": "SESSION_NOT_FOUND", "message": "Share link is invalid or expired."}), 404
        sid, locked_role = entry
        if locked_role == "doctor":
            return jsonify({"error": "ROLE_FORBIDDEN", "message": "Doctor view cannot access Care Chat."}), 403
        active_session = SESSIONS[sid]
        report = active_session["report"]
    elif session_id and session_id in SESSIONS:
        active_session = SESSIONS[session_id]
        report = active_session["report"]
    elif isinstance(payload.get("biomarkers"), list):
        report = {"biomarkers": payload["biomarkers"]}

    try:
        reply = answer_care_question(report, text, lang)
        ai_entry = {"role": "ai", "text": reply}
        if active_session is not None:
            active_session["chat"].append(ai_entry)
        logger.info("Generated Care Chat AI helper reply (lang=%s, chars=%d)", lang, len(reply))
        return jsonify({"message": ai_entry}), 200
    except MissingApiKeyError as exc:
        logger.warning("Care Chat AI skipped — missing GEMINI_API_KEY: %s", exc)
        return jsonify({"error": "MISSING_API_KEY", "message": str(exc)}), 503
    except Exception as exc:
        logger.exception("Care Chat AI error")
        return jsonify({"error": "AI_CHAT_FAILED", "message": str(exc)}), 500


@app.delete("/api/session")
@app.delete("/api/session/<session_id>")
def delete_session(session_id: str | None = None) -> tuple[Response, int]:
    """Immediately purge in-memory session data, tokens, and cached entries (DPDP Act 2023)."""
    sid = session_id or str((_parse_json_body().get("session_id") or request.args.get("session_id") or "")).strip()
    removed = _purge_session(sid) if sid else False
    logger.info("DELETE /api/session/%s removed=%s", sid or "none", removed)
    return jsonify({"deleted": True, "removed": removed}), 200


@app.delete("/api/shared/<token>")
def delete_shared(token: str) -> tuple[Response, int]:
    """Purge the entire session, all role tokens, and cached entries via share token."""
    entry = TOKEN_INDEX.get(token)
    removed = _purge_session(entry[0]) if entry else False
    logger.info("DELETE /api/shared removed=%s", removed)
    return jsonify({"deleted": True, "removed": removed}), 200


async def _synthesize_edge_tts(text: str, voice: str) -> bytes:
    """Synthesize calm, soft native speech MP3 bytes using Microsoft Neural voices."""
    comm = edge_tts.Communicate(text, voice, rate="-10%", pitch="-2Hz", volume="-10%")
    chunks = [chunk["data"] async for chunk in comm.stream() if chunk["type"] == "audio"]
    return b"".join(chunks)


@app.post("/api/tts")
def text_to_speech() -> Response | tuple[Response, int]:
    """Generate native Indian-accented soft speech audio (MP3) for en/hi/gu."""
    payload = _parse_json_body()
    text = str(payload.get("text") or "").strip()[:1500]
    lang = str(payload.get("lang") or "en").strip().lower()
    if lang not in TTS_VOICES:
        lang = "en"
    if not text:
        abort(400, description="Text is required.")

    voice = TTS_VOICES[lang]
    try:
        audio_bytes = asyncio.run(_synthesize_edge_tts(text, voice))
        if audio_bytes:
            logger.info("POST /api/tts edge-tts lang=%s voice=%s bytes=%d", lang, voice, len(audio_bytes))
            return Response(audio_bytes, mimetype="audio/mpeg")
    except Exception as exc:
        logger.warning("edge-tts failed (%s), falling back to gTTS", exc)

    try:
        buf = io.BytesIO()
        gTTS(text=text, lang=lang, tld="co.in", slow=False).write_to_fp(buf)
        audio_bytes = buf.getvalue()
        logger.info("POST /api/tts gTTS fallback lang=%s bytes=%d", lang, len(audio_bytes))
        return Response(audio_bytes, mimetype="audio/mpeg")
    except Exception as exc:
        logger.exception("TTS synthesis failed")
        return jsonify({"error": "TTS_FAILED", "message": str(exc)}), 500


if __name__ == "__main__":
    port = int(os.getenv("PORT", "5000"))
    logger.info("Starting ClearCare Bridge server at http://127.0.0.1:%d", port)
    app.run(host="0.0.0.0", port=port, debug=False)
