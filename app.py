"""ClearCare Bridge Flask backend serving the static UI and Gemini analysis API."""

from __future__ import annotations

import asyncio
import io
import logging
import os
import secrets
import uuid
from typing import Any

import edge_tts
from dotenv import load_dotenv
from flask import Flask, Response, jsonify, request, send_from_directory
from flask_cors import CORS
from gtts import gTTS

from gemini_service import MissingApiKeyError, analyze_report, answer_care_question

load_dotenv()

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger(__name__)

FRONTEND_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "clearcare-bridge")
ALLOWED_EXTENSIONS = {".pdf", ".jpg", ".jpeg", ".png"}
ALLOWED_ROLES = {"patient", "caregiver", "doctor"}
TTS_VOICES = {
    "en": "en-IN-NeerjaNeural",
    "hi": "hi-IN-SwaraNeural",
    "gu": "gu-IN-DhwaniNeural",
}

app = Flask(__name__, static_folder=FRONTEND_DIR, static_url_path="")
app.config["MAX_CONTENT_LENGTH"] = 10 * 1024 * 1024  # 10 MB limit matching frontend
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
                "caregiver": {"questions": full.get("caregiver", {}).get("questions", [])},
                "disclaimer": full["disclaimer"],
            },
            "chat": session["chat"],
        }

    return {
        "role": "caregiver",
        "report": full,
        "chat": session["chat"],
        "tokens": session["tokens"],
    }


def _purge_session(session_id: str) -> bool:
    """Remove session and all associated role tokens from memory."""
    session = SESSIONS.pop(session_id, None)
    if not session:
        return False
    for tok in session.get("tokens", {}).values():
        TOKEN_INDEX.pop(tok, None)
    return True


@app.get("/")
def index():
    """Serve the ClearCare Bridge single-page frontend."""
    return send_from_directory(FRONTEND_DIR, "index.html")


@app.post("/api/analyze")
def analyze():
    """Analyze an uploaded PDF/image lab report or manual biomarker entries."""
    try:
        if request.content_type and "multipart/form-data" in request.content_type:
            uploaded = request.files.get("file")
            if not uploaded or not uploaded.filename:
                return jsonify({"error": "INVALID_INPUT", "message": "No file uploaded."}), 400

            ext = os.path.splitext(uploaded.filename.lower())[1]
            if ext not in ALLOWED_EXTENSIONS:
                return jsonify({"error": "INVALID_INPUT", "message": "Only PDF, JPG, and PNG files are allowed."}), 400

            lang = (request.form.get("lang") or "en").strip().lower()
            file_bytes = uploaded.read()
            logger.info("POST /api/analyze file=%s size=%d lang=%s", uploaded.filename, len(file_bytes), lang)
            report = analyze_report(
                file_bytes=file_bytes,
                filename=uploaded.filename,
                mimetype=uploaded.mimetype or "",
                lang=lang,
            )
        else:
            payload = request.get_json(silent=True) or {}
            biomarkers = payload.get("biomarkers")
            lang = str(payload.get("lang") or "en").strip().lower()
            if not isinstance(biomarkers, list) or not biomarkers:
                return jsonify({"error": "INVALID_INPUT", "message": "Provide a non-empty biomarkers array."}), 400

            logger.info("POST /api/analyze manual count=%d lang=%s", len(biomarkers), lang)
            report = analyze_report(biomarkers=biomarkers, lang=lang)

        session_id = uuid.uuid4().hex
        tokens = {role: secrets.token_urlsafe(12) for role in ("patient", "caregiver", "doctor")}
        SESSIONS[session_id] = {"report": report, "chat": [], "tokens": tokens}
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
    except Exception as exc:
        logger.exception("Unexpected error during /api/analyze")
        return jsonify({"error": "ANALYSIS_FAILED", "message": str(exc)}), 500


@app.get("/api/shared/<token>")
def get_shared(token: str):
    """Return strictly role-scoped report data for a zero-login share token."""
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
def post_chat():
    """Append a care-chat message via session_id (demo) or role-locked share token."""
    payload = request.get_json(silent=True) or {}
    token = str(payload.get("token") or "").strip()
    session_id = str(payload.get("session_id") or "").strip()
    requested_role = str(payload.get("role") or "").strip().lower()
    text = str(payload.get("text") or "").strip()[:500]

    if token:
        entry = TOKEN_INDEX.get(token)
        if not entry or entry[0] not in SESSIONS:
            return jsonify({"error": "SESSION_NOT_FOUND", "message": "Share link is invalid or expired."}), 404
        session_id, locked_role = entry
        if requested_role and requested_role != locked_role:
            return jsonify({"error": "ROLE_FORBIDDEN", "message": f"Token may only post as '{locked_role}'."}), 403
        role = locked_role
    else:
        if not session_id or session_id not in SESSIONS:
            return jsonify({"error": "SESSION_NOT_FOUND", "message": "Active session not found."}), 404
        role = requested_role

    if role not in ALLOWED_ROLES or not text:
        return jsonify({"error": "INVALID_INPUT", "message": "Valid role and non-empty text are required."}), 400

    entry = {"role": role, "text": text}
    SESSIONS[session_id]["chat"].append(entry)
    logger.info("Appended chat message to session %s (role=%s, total=%d)", session_id, role, len(SESSIONS[session_id]["chat"]))
    return jsonify({"message": entry, "chat": SESSIONS[session_id]["chat"]}), 200


@app.post("/api/chat/ai")
def post_chat_ai():
    """Generate a non-diagnostic educational AI helper reply grounded in the current report."""
    payload = request.get_json(silent=True) or {}
    token = str(payload.get("token") or "").strip()
    session_id = str(payload.get("session_id") or "").strip()
    text = str(payload.get("text") or "").strip()[:500]
    lang = str(payload.get("lang") or "en").strip().lower()
    if not text:
        return jsonify({"error": "INVALID_INPUT", "message": "Question text is required."}), 400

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


@app.delete("/api/session/<session_id>")
def delete_session(session_id: str):
    """Immediately purge all in-memory session data and tokens (DPDP Act 2023)."""
    removed = _purge_session(session_id)
    logger.info("DELETE /api/session/%s removed=%s", session_id, removed)
    return jsonify({"deleted": True}), 200


async def _synthesize_edge_tts(text: str, voice: str) -> bytes:
    """Synthesize calm, soft native speech MP3 bytes using Microsoft Neural voices."""
    comm = edge_tts.Communicate(text, voice, rate="-10%", pitch="-2Hz", volume="-10%")
    chunks = [chunk["data"] async for chunk in comm.stream() if chunk["type"] == "audio"]
    return b"".join(chunks)


@app.post("/api/tts")
def text_to_speech():
    """Generate native Indian-accented soft speech audio (MP3) for en/hi/gu."""
    payload = request.get_json(silent=True) or {}
    text = str(payload.get("text") or "").strip()[:1500]
    lang = str(payload.get("lang") or "en").strip().lower()
    if lang not in TTS_VOICES:
        lang = "en"
    if not text:
        return jsonify({"error": "INVALID_INPUT", "message": "Text is required."}), 400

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


@app.delete("/api/shared/<token>")
def delete_shared(token: str):
    """Purge the entire session and all role tokens referenced by a share token."""
    entry = TOKEN_INDEX.get(token)
    removed = _purge_session(entry[0]) if entry else False
    logger.info("DELETE /api/shared removed=%s", removed)
    return jsonify({"deleted": True}), 200


if __name__ == "__main__":
    port = int(os.getenv("PORT", "5000"))
    logger.info("Starting ClearCare Bridge server at http://127.0.0.1:%d", port)
    app.run(host="0.0.0.0", port=port, debug=False)
