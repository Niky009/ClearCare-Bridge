# ClearCare Bridge

> **Vertical:** Healthcare – Medical Report Interpretation  
> Calm, multilingual (English, Hindi, Gujarati) lab report explainer, physiological-system mapper, and 1-page OPD visit brief generator—engineered with strict zero-diagnosis AI guardrails and DPDP Act 2023 ephemeral privacy.

---

## 1. Architecture Diagram

```
+-----------------------------------------------------------------------------+
|                        Browser UI (clearcare-bridge/)                       |
|  index.html (Strict CSP, Skip Link, ARIA Live) + styles.css + app.js        |
|  - DocumentFragment DOM Batching & 200ms Debounced Filters                  |
|  - Detached Role Containers: Patient | Caregiver | Doctor (DOM Isolation)   |
|  - Deterministic Physiological-System Mapper & Calm Progressbar Gauges        |
|  - Hospital Finder (Embedded OpenStreetMap + Haversine GPS Distance Sort)   |
+--------------------------------------+--------------------------------------+
                                       | HTTPS / Same-Origin JSON & FormData
                                       v
+-----------------------------------------------------------------------------+
|                    Flask + Gunicorn + Gzip/Brotli (app.py)                  |
|  - @app.after_request: CSP, X-Frame-Options, nosniff, Referrer, Cache-Ctrl  |
|  - Sliding-Window Per-IP Rate Limiter (30 req/min on AI endpoints)          |
|  - Centralized JSON Error Handlers (400, 404, 413 [5MB], 429, 500)          |
|  - Ephemeral RAM Stores: SESSIONS[id], TOKEN_INDEX[tok] (900s TTL)          |
+-----------------+---------------------------------------+-------------------+
                  |                                       |
                  v                                       v
+-----------------------------------+   +-------------------------------------+
|    gemini_service.py + prompts.py |   |       Native Neural TTS (/api/tts)  |
|  - PyMuPDF (PDF) + Pillow (Image) |   |  - edge-tts (Dhwani/Swara/Neerja)   |
|  - Ephemeral SHA-256 TTL/LRU Cache|   |  - gTTS (co.in) offline fallback    |
|  - Gemini 3.5 Flash-Lite + Schema |   +-------------------------------------+
|  - Strict Zero-Diagnosis Filter   |
+-----------------------------------+
```

---

## 2. DPDP Act 2023 Zero-Login & Ephemeral Purge Flow

1. **Zero Disk Persistence:** Uploaded PDF/JPG/PNG files (capped at `5 MB`, sanitized with `secure_filename`) are read purely in RAM (`io.BytesIO` / PyMuPDF memory stream) and never written to disk.
2. **Zero-Login Magic Tokens (`POST /api/analyze`):** Generates a random `session_id` plus three cryptographic URL-safe tokens (`secrets.token_urlsafe(12)`) for `patient`, `caregiver`, and `doctor` stored in `TOKEN_INDEX`.
3. **Automatic TTL Expiry:** Both `SESSIONS` and the SHA-256 report cache enforce a `900s` TTL (`SESSION_TTL_SECONDS = 900`), automatically pruning expired entries.
4. **One-Click Data Erasure (`Delete My Data`):** Calls `DELETE /api/session/<session_id>` (or `DELETE /api/shared/<token>`), which atomically removes `SESSIONS[session_id]`, deletes all three tokens from `TOKEN_INDEX`, purges the matching SHA-256 cache entry (`purge_cached_entry`), and wipes `APP_STATE`, `localStorage`, and `sessionStorage` in the browser.

---

## 3. 3-Role Isolation Matrix

| Capability / Data Scope | Patient View | Caregiver View | Doctor View |
| :--- | :---: | :---: | :---: |
| Plain-language summary & analogies | Yes (`en`/`hi`/`gu`) | Yes (`en`/`hi`/`gu`) | **Stripped** |
| Calm `progressbar` range gauges | Yes | Yes | **Stripped** |
| Deterministic Body Systems Overview | Yes | — | **Stripped** |
| "Before the OPD Visit" checklist | **Stripped** | Yes | **Stripped** |
| Neutral doctor questions & Visit Brief | Yes (Solo-ready) | Yes | **Stripped** |
| Care Chat & Ask AI Helper (`role=ai`) | Yes | Yes | **Blocked (`403` / detached)** |
| 10-second triage & clinical deltas | **Stripped** | **Stripped** | **Yes (ONLY clinical data)** |
| Upload box / Demo role switcher (`?token=`) | Hidden on share link | Hidden on share link | Hidden always |

---

## 4. Multilingual Support & Native Neural TTS
- **Languages:** Full UI labels, sample reports, deterministic physiological-system explanations, and Gemini structured outputs across **English (`en`)**, **Hindi (`hi`)**, and **Gujarati (`gu`)**, written in simple everyday spoken phrasing.
- **Audio Playback (`POST /api/tts`):** Streams calm, unhurried (`rate="-10%"`, `volume="-10%"`) Indian neural speech using `edge-tts` (`en-IN-NeerjaNeural`, `hi-IN-SwaraNeural`, `gu-IN-DhwaniNeural`) with automatic `gTTS` and browser `window.speechSynthesis` fallbacks.

---

## 5. Performance & Caching Design
- **Response Compression & Production WSGI:** `flask-compress` (`Compress(app)`) automatically compresses HTML, CSS, JS, and JSON payloads; `Dockerfile` launches `gunicorn --workers 2 --threads 4 --timeout 120 --bind 0.0.0.0:8080 app:app`.
- **Ephemeral SHA-256 TTL/LRU Cache (`EphemeralReportCache`):** Keys normalized report inputs + language + role (`sha256(...)`, `maxsize=64`, `ttl=900s`) so repeated analyses return in `<5ms` without redundant Gemini calls while remaining DPDP-purgeable.
- **HTTP & Frontend Efficiency:** Static assets (`styles.css`, `app.js`) serve `Cache-Control: public, max-age=3600` while `/` and `/api/*` enforce `no-store`. Frontend DOM updates batch via `DocumentFragment` (`renderBatch`) and debounce Hospital Finder filters (`200ms`).

---

## 6. Security & WCAG 2.1 AA Accessibility
- **HTTP Security Headers:** `@app.after_request` sets `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `Permissions-Policy`, and a strict `Content-Security-Policy` (`script-src 'self'`).
- **Zero-Diagnosis Safety Guardrail:** Enforced in `SYSTEM_INSTRUCTION` (`prompts.py`) and a regex post-check filter (`FORBIDDEN_PATTERNS`) across both report generation and `POST /api/chat/ai`.
- **Accessibility:** Includes `<a href="#main-content" class="skip-link">`, `aria-live="polite" aria-atomic="true"` announcements (`#sr-announcer`, `#patient-summary`, `#file-status`), `role="progressbar"` range gauges, tabular numerals (`tabular-nums`), explicit `aria-label`s, and `Escape` + focus-trap handling in `#visit-brief-modal`.

---

## 7. Setup, Tests & Cloud Run Deployment

### Local Development
```bash
pip install -r requirements.txt
cp .env.example .env   # set GEMINI_API_KEY=your_actual_key
python app.py          # opens on http://127.0.0.1:5000
```

### Run All Unit & Integration Tests (Offline, < 2s)
```bash
# Backend pytest suite (15 tests)
pytest -v

# Frontend zero-dependency Node tests (5 tests)
node test.js
```

### Production Docker / Google Cloud Run (Port `8080`)
```bash
docker build -t clearcare-bridge .
docker run -p 8080:8080 -e GEMINI_API_KEY=your_actual_key clearcare-bridge
```
