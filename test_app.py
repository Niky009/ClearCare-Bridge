"""Comprehensive offline pytest suite for the ClearCare Bridge Flask backend."""

from __future__ import annotations

import io
import json
import os
from types import SimpleNamespace
from typing import Any
from unittest.mock import patch

import pymupdf as fitz
import pytest
from PIL import Image

import app as flask_app
import gemini_service
from prompts import DISCLAIMER


def _mock_gemini_payload(poison_safety: bool = False) -> dict[str, Any]:
    """Build deterministic structured Gemini JSON payload for offline tests."""
    hb_analogy_en = (
        "Low hemoglobin indicates anemia; take 1 tablet daily."
        if poison_safety
        else "Think of hemoglobin as delivery trucks carrying oxygen through the body."
    )
    q_en = (
        "Could this mean leukemia? Should I ignore this result?"
        if poison_safety
        else "Hemoglobin is below the printed range. Should it be repeated?"
    )
    return {
        "biomarkers": [
            {
                "key": "hb",
                "name": "Hemoglobin",
                "result": 10.4,
                "unit": "g/dL",
                "low": 12.0,
                "high": 15.5,
                "prev": 9.8,
                "patient": {
                    "en": hb_analogy_en,
                    "hi": "हीमोग्लोबिन शरीर में ऑक्सीजन पहुँचाता है।",
                    "gu": "હિમોગ્લોબિન શરીરમાં ઓક્સિજન પહોંચાડે છે.",
                },
            },
            {
                "key": "wbc",
                "name": "WBC count",
                "result": 7200,
                "unit": "/uL",
                "low": 4000,
                "high": 11000,
                "prev": 6800,
                "patient": {
                    "en": "White cells are the body's security team.",
                    "hi": "सफ़ेद खून के कण शरीर की सुरक्षा टीम हैं।",
                    "gu": "સફેદ કણો શરીરની સુરક્ષા ટીમ છે.",
                },
            },
        ],
        "patient": {
            "summary": {
                "en": "1 of 2 results sits outside the printed range.",
                "hi": "2 में से 1 टेस्ट सामान्य दायरे से बाहर है।",
                "gu": "2 માંથી 1 ટેસ્ટ સામાન્ય હદની બહાર છે.",
            }
        },
        "caregiver": {
            "checklist": {
                "en": ["Bring prior lab reports", "List current medicines"],
                "hi": ["पुरानी रिपोर्ट लाएँ"],
                "gu": ["અગાઉના રિપોર્ટ લાવો"],
            },
            "questions": [
                {
                    "key": "hb-flag",
                    "en": q_en,
                    "hi": "क्या यह टेस्ट फिर से कराना चाहिए?",
                    "gu": "શું આ ટેસ્ટ ફરી કરાવવો જોઈએ?",
                }
            ],
        },
        "disclaimer": "wrong disclaimer should be overwritten",
    }


@pytest.fixture()
def client():
    """Provide an isolated Flask test client with cleared sessions, cache, and rate limits."""
    flask_app.SESSIONS.clear()
    flask_app.TOKEN_INDEX.clear()
    flask_app.RATE_LIMITER.reset()
    gemini_service.clear_report_cache()
    flask_app.app.config["TESTING"] = True
    with flask_app.app.test_client() as test_client:
        yield test_client
    flask_app.SESSIONS.clear()
    flask_app.TOKEN_INDEX.clear()
    flask_app.RATE_LIMITER.reset()
    gemini_service.clear_report_cache()


def _make_pdf_bytes() -> bytes:
    """Create a minimal in-memory lab report PDF using PyMuPDF."""
    doc = fitz.open()
    page = doc.new_page()
    page.insert_text(
        (72, 72),
        "Lab Report\nHemoglobin: 10.4 g/dL (Ref 12.0 - 15.5) Prev: 9.8\nWBC count: 7200 /uL (Ref 4000 - 11000)",
    )
    data = doc.tobytes()
    doc.close()
    return data


def _make_png_bytes() -> bytes:
    """Create a minimal in-memory PNG image using Pillow."""
    img = Image.new("RGB", (64, 32), color=(255, 255, 255))
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return buf.getvalue()


def test_index_route_returns_200_and_security_headers(client) -> None:
    """GET / serves HTML with no-store caching and full HTTP security headers."""
    res = client.get("/")
    assert res.status_code == 200
    assert res.headers["Cache-Control"] == "no-store"
    assert res.headers["X-Content-Type-Options"] == "nosniff"
    assert res.headers["X-Frame-Options"] == "DENY"
    assert res.headers["Referrer-Policy"] == "no-referrer"
    assert "geolocation=(self)" in res.headers["Permissions-Policy"]
    assert "script-src 'self'" in res.headers["Content-Security-Policy"]


def test_static_assets_return_public_cache_headers(client) -> None:
    """Static CSS/JS assets are served with public max-age=3600 caching."""
    for path in ("/styles.css", "/app.js"):
        res = client.get(path)
        assert res.status_code == 200
        assert res.headers["Cache-Control"] == "public, max-age=3600"


@pytest.mark.parametrize("lang", ["en", "hi", "gu"])
def test_analyze_manual_biomarkers_multilingual(client, lang: str) -> None:
    """POST /api/analyze handles manual biomarkers in en, hi, and gu."""
    fake_client = SimpleNamespace(
        models=SimpleNamespace(
            generate_content=lambda **_kw: SimpleNamespace(
                text=json.dumps(_mock_gemini_payload()), parsed=None
            )
        )
    )
    with patch.dict(os.environ, {"GEMINI_API_KEY": "test-key"}, clear=False), \
         patch.object(gemini_service.genai, "Client", return_value=fake_client):
        res = client.post(
            "/api/analyze",
            json={
                "biomarkers": [
                    {"name": "Hemoglobin", "result": 10.4, "unit": "g/dL", "low": 12.0, "high": 15.5, "prev": 9.8}
                ],
                "lang": lang,
            },
        )
    assert res.status_code == 200
    body = res.get_json()
    assert body["session_id"] in flask_app.SESSIONS
    assert set(body["tokens"].keys()) == {"patient", "caregiver", "doctor"}
    rep = body["report"]
    assert rep["lang"] == lang
    assert rep["disclaimer"] == DISCLAIMER
    assert rep["biomarkers"][0]["status"] == "low"
    assert 0 <= rep["biomarkers"][0]["gauge"] <= 100
    assert rep["doctor"]["deltas"][0]["delta"] == 0.6


def test_analyze_pdf_and_image_uploads(client) -> None:
    """POST /api/analyze extracts PDF text via PyMuPDF and loads PNGs via Pillow."""
    fake_client = SimpleNamespace(
        models=SimpleNamespace(
            generate_content=lambda **_kw: SimpleNamespace(
                text=json.dumps(_mock_gemini_payload()), parsed=None
            )
        )
    )
    with patch.dict(os.environ, {"GEMINI_API_KEY": "test-key"}, clear=False), \
         patch.object(gemini_service.genai, "Client", return_value=fake_client):
        pdf_res = client.post(
            "/api/analyze",
            data={"file": (io.BytesIO(_make_pdf_bytes()), "report.pdf"), "lang": "hi"},
            content_type="multipart/form-data",
        )
        png_res = client.post(
            "/api/analyze",
            data={"file": (io.BytesIO(_make_png_bytes()), "scan.png"), "lang": "gu"},
            content_type="multipart/form-data",
        )
    assert pdf_res.status_code == 200
    assert pdf_res.get_json()["report"]["lang"] == "hi"
    assert png_res.status_code == 200
    assert png_res.get_json()["report"]["lang"] == "gu"


def test_analyze_rejects_empty_unsupported_malformed_and_oversized(client) -> None:
    """POST /api/analyze rejects invalid inputs (400) and > 5 MB payloads (413)."""
    assert client.post("/api/analyze", json={"biomarkers": []}).status_code == 400
    assert client.post("/api/analyze", data="{bad json", content_type="application/json").status_code == 400
    assert client.post(
        "/api/analyze",
        data={"file": (io.BytesIO(b"hello"), "notes.txt")},
        content_type="multipart/form-data",
    ).status_code == 400
    assert client.post(
        "/api/analyze",
        data={"file": (io.BytesIO(b"x" * (5 * 1024 * 1024 + 1024)), "huge.pdf")},
        content_type="multipart/form-data",
    ).status_code == 413


def test_analyze_missing_api_key_returns_503(client) -> None:
    """Missing or placeholder GEMINI_API_KEY returns 503 MISSING_API_KEY."""
    with patch.dict(os.environ, {"GEMINI_API_KEY": "your_gemini_api_key_here"}, clear=False):
        res = client.post(
            "/api/analyze",
            json={"biomarkers": [{"name": "Hb", "result": 10.4, "unit": "g/dL", "low": 12.0, "high": 15.5}]},
        )
    assert res.status_code == 503
    assert res.get_json()["error"] == "MISSING_API_KEY"


def test_doctor_role_isolation_strips_patient_and_caregiver_data(client) -> None:
    """Doctor magic link returns only clinical triage & deltas—never chat or caregiver notes."""
    fake_client = SimpleNamespace(
        models=SimpleNamespace(
            generate_content=lambda **_kw: SimpleNamespace(
                text=json.dumps(_mock_gemini_payload()), parsed=None
            )
        )
    )
    with patch.dict(os.environ, {"GEMINI_API_KEY": "test-key"}, clear=False), \
         patch.object(gemini_service.genai, "Client", return_value=fake_client):
        res = client.post(
            "/api/analyze",
            json={"biomarkers": [{"name": "Hb", "result": 10.4, "unit": "g/dL", "low": 12.0, "high": 15.5}]},
        )
    body = res.get_json()
    sid = body["session_id"]
    tokens = body["tokens"]

    client.post("/api/chat", json={"session_id": sid, "role": "patient", "text": "Private patient note"})
    doc_res = client.get(f"/api/shared/{tokens['doctor']}")
    assert doc_res.status_code == 200
    doc_data = doc_res.get_json()
    assert doc_data["role"] == "doctor"
    assert "chat" not in doc_data
    assert "patient" not in doc_data["report"]
    assert "caregiver" not in doc_data["report"]
    assert "triage" in doc_data["report"]["doctor"]
    assert "deltas" in doc_data["report"]["doctor"]


def test_patient_role_isolation_hides_doctor_deltas_and_checklist(client) -> None:
    """Patient magic link hides doctor triage deltas and caregiver internal checklist."""
    fake_client = SimpleNamespace(
        models=SimpleNamespace(
            generate_content=lambda **_kw: SimpleNamespace(
                text=json.dumps(_mock_gemini_payload()), parsed=None
            )
        )
    )
    with patch.dict(os.environ, {"GEMINI_API_KEY": "test-key"}, clear=False), \
         patch.object(gemini_service.genai, "Client", return_value=fake_client):
        res = client.post(
            "/api/analyze",
            json={"biomarkers": [{"name": "Hb", "result": 10.4, "unit": "g/dL", "low": 12.0, "high": 15.5}]},
        )
    tokens = res.get_json()["tokens"]
    pat_res = client.get(f"/api/shared/{tokens['patient']}")
    assert pat_res.status_code == 200
    pat_data = pat_res.get_json()
    assert pat_data["role"] == "patient"
    assert "doctor" not in pat_data["report"]
    assert "checklist" not in pat_data["report"]["caregiver"]
    assert pat_data["tokens"] == {"doctor": tokens["doctor"]}


def test_zero_diagnosis_safety_guardrail_filters_report_and_chat_ai(client) -> None:
    """Post-check filter strips forbidden diagnostic and prescriptive phrases."""
    fake_client = SimpleNamespace(
        models=SimpleNamespace(
            generate_content=lambda **_kw: SimpleNamespace(
                text=json.dumps(_mock_gemini_payload(poison_safety=True)), parsed=None
            )
        )
    )
    with patch.dict(os.environ, {"GEMINI_API_KEY": "test-key"}, clear=False), \
         patch.object(gemini_service.genai, "Client", return_value=fake_client):
        res = client.post(
            "/api/analyze",
            json={"biomarkers": [{"name": "Hb", "result": 10.4, "unit": "g/dL", "low": 12.0, "high": 15.5}]},
        )
    rep = res.get_json()["report"]
    assert "anemia" not in rep["biomarkers"][0]["patient"]["en"].lower()
    assert "tablet" not in rep["biomarkers"][0]["patient"]["en"].lower()
    assert "leukemia" not in rep["caregiver"]["questions"][0]["en"].lower()

    fake_chat_client = SimpleNamespace(
        models=SimpleNamespace(
            generate_content=lambda **_kw: SimpleNamespace(
                text=json.dumps({"reply": "This indicates diabetes; take 1 capsule."}), parsed=None
            )
        )
    )
    with patch.dict(os.environ, {"GEMINI_API_KEY": "test-key"}, clear=False), \
         patch.object(gemini_service.genai, "Client", return_value=fake_chat_client):
        ai_res = client.post("/api/chat/ai", json={"text": "What does glucose mean?", "lang": "en"})
    assert ai_res.status_code == 200
    reply = ai_res.get_json()["message"]["text"].lower()
    assert "diabetes" not in reply
    assert "capsule" not in reply


def test_chat_token_role_lock_forbids_spoofing_and_doctor(client) -> None:
    """POST /api/chat and /api/chat/ai enforce token role boundaries."""
    fake_client = SimpleNamespace(
        models=SimpleNamespace(
            generate_content=lambda **_kw: SimpleNamespace(
                text=json.dumps(_mock_gemini_payload()), parsed=None
            )
        )
    )
    with patch.dict(os.environ, {"GEMINI_API_KEY": "test-key"}, clear=False), \
         patch.object(gemini_service.genai, "Client", return_value=fake_client):
        tokens = client.post(
            "/api/analyze",
            json={"biomarkers": [{"name": "Hb", "result": 10.4, "unit": "g/dL", "low": 12.0, "high": 15.5}]},
        ).get_json()["tokens"]

    assert client.post("/api/chat", json={"token": tokens["patient"], "text": "Hello"}).status_code == 200
    assert client.post("/api/chat", json={"token": tokens["patient"], "role": "doctor", "text": "Spoof"}).status_code == 403
    assert client.post("/api/chat", json={"token": tokens["doctor"], "text": "Doctor chat"}).status_code == 403
    assert client.post("/api/chat/ai", json={"token": tokens["doctor"], "text": "Ask AI"}).status_code == 403


def test_dpdp_delete_session_purges_memory_tokens_and_cache(client) -> None:
    """DELETE /api/session/<id> wipes session, all 3 tokens, and cached entries."""
    call_count = 0

    def fake_generate(**_kw):
        nonlocal call_count
        call_count += 1
        return SimpleNamespace(text=json.dumps(_mock_gemini_payload()), parsed=None)

    fake_client = SimpleNamespace(models=SimpleNamespace(generate_content=fake_generate))
    payload = {"biomarkers": [{"name": "Hb", "result": 10.4, "unit": "g/dL", "low": 12.0, "high": 15.5}], "lang": "en"}

    with patch.dict(os.environ, {"GEMINI_API_KEY": "test-key"}, clear=False), \
         patch.object(gemini_service.genai, "Client", return_value=fake_client):
        r1 = client.post("/api/analyze", json=payload).get_json()
        sid = r1["session_id"]
        tok = r1["tokens"]["patient"]

        del_res = client.delete(f"/api/session/{sid}")
        assert del_res.status_code == 200
        assert del_res.get_json()["deleted"] is True
        assert sid not in flask_app.SESSIONS
        assert client.get(f"/api/shared/{tok}").status_code == 404
        assert client.post("/api/chat", json={"session_id": sid, "role": "patient", "text": "Hi"}).status_code == 404

        # Cache entry was purged too, so a new request calls Gemini again
        client.post("/api/analyze", json=payload)
        assert call_count == 2


def test_ephemeral_cache_hit_avoids_duplicate_gemini_calls(client) -> None:
    """Identical analyze requests hit the SHA-256 TTL cache without calling Gemini twice."""
    call_count = 0

    def fake_generate(**_kw):
        nonlocal call_count
        call_count += 1
        return SimpleNamespace(text=json.dumps(_mock_gemini_payload()), parsed=None)

    fake_client = SimpleNamespace(models=SimpleNamespace(generate_content=fake_generate))
    payload = {"biomarkers": [{"name": "Hb", "result": 10.4, "unit": "g/dL", "low": 12.0, "high": 15.5}], "lang": "en"}

    with patch.dict(os.environ, {"GEMINI_API_KEY": "test-key"}, clear=False), \
         patch.object(gemini_service.genai, "Client", return_value=fake_client):
        res1 = client.post("/api/analyze", json=payload)
        res2 = client.post("/api/analyze", json=payload)

    assert res1.status_code == 200
    assert res2.status_code == 200
    assert call_count == 1
    assert res1.get_json()["session_id"] != res2.get_json()["session_id"]


def test_rate_limiter_returns_429_and_unknown_route_returns_404(client) -> None:
    """Rate limiter returns 429 JSON error and missing endpoints return 404 JSON error."""
    assert client.get("/api/nonexistent").status_code == 404
    assert client.get("/api/nonexistent").get_json()["error"] == "NOT_FOUND"

    with patch.object(flask_app.RATE_LIMITER, "check", return_value=False):
        res = client.post("/api/chat/ai", json={"text": "Hello"})
    assert res.status_code == 429
    assert res.get_json()["error"] == "RATE_LIMITED"
