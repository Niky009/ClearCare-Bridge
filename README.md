# ClearCare Bridge

> Plain-language, multilingual lab report explainer and 1-page OPD visit brief generator built with Python Flask, Google Gemini, and Vanilla HTML/CSS/JS.

---

## 1. Chosen Vertical
**Healthcare – Medical Report Interpretation**

Patients and families across India frequently receive dense numeric lab PDFs filled with unfamiliar units and reference intervals, while doctors in busy OPD clinics only have seconds to review prior vs. current trends. ClearCare Bridge translates lab numbers into calm, everyday educational explanations across **English (`en`)**, **Hindi (`hi`)**, and **Gujarati (`gu`)**, without ever crossing into automated medical diagnosis.

---

## 2. Approach & Logic
- **Three-Role Adaptive UI (Patient, Caregiver, Doctor):**
  - **Patient View:** Plain-language summaries, everyday analogies, calm visual range gauges, native neural Text-to-Speech (`POST /api/tts` via `edge-tts` / `gTTS` with `window.speechSynthesis` fallback), and self-sufficient doctor prep (question pinning, 1-page Visit Brief export, and Doctor Triage link sharing).
  - **Caregiver View:** Interactive *"Before the OPD visit"* checklist, suggested neutral questions synced via `APP_STATE.pinnedQuestions`, shared Care Chat, and 1-click role-isolated link sharing.
  - **Doctor View:** Zero-upload 10-second clinical triage table (out-of-range biomarkers sorted first), longitudinal clinical deltas (`prev -> result`), and an empty-state notice when no report is loaded.
- **Calm Visual Range Gauges ("Anxiety-Shield"):**
  - Deterministic `compute_gauge()` / `scaleOf()` scales run one reference-width beyond `[low, high]` (clamped to `[0, 100]`, never `< 0`), rendered as WCAG-accessible `role="progressbar"` tracks using calm emerald (`in`) and warm amber (`low`/`high`) pills instead of panic-red alarms.
- **Ephemeral DPDP Act 2023 Architecture:**
  - Uploaded PDFs/images are processed purely in RAM (`fitz` / `PIL.Image`), never written to disk, and stored only in an ephemeral in-memory `SESSIONS` dictionary with zero-login token lookups (`TOKEN_INDEX`).

---

## 3. How the Solution Works
1. **Ingestion & Analysis (`POST /api/analyze`):**
   - Accepts either `multipart/form-data` (PDF via PyMuPDF or JPG/PNG via Pillow) or `application/json` manual rows (`biomarkers` + `lang`).
   - `gemini_service.py` calls `gemini-3.5-flash-lite` (`response_mime_type="application/json"`) once to extract tests/prior values and generate multilingual educational content, then deterministically computes `status`, `gauge`, and `deltas` and runs a regex post-check safety filter (`_FORBIDDEN_PATTERNS`).
2. **Zero-Login Magic Link Flow & Role Isolation:**
   - `/api/analyze` issues three URL-safe tokens via `secrets.token_urlsafe(12)` (`patient`, `caregiver`, `doctor`).
   - Opening `/?token=<token>` triggers `GET /api/shared/<token>`, hides `#upload-zone` and `#role-switch`, locks `#role-badge` and `#chat-role`, and returns strictly role-scoped payloads (e.g., Patient receives no `doctor` triage deltas or `caregiver.checklist`; Doctor UI renders only `#doctor-triage-card` and `#doctor-deltas-card`).
   - In the frontend (`setRole()`), inactive role containers are completely detached from `#panel-report` in the live DOM, and Doctor View detaches `#care-chat` and hides `#tab-chat`.
3. **One-Click Data Erasure (`Delete My Data`):**
   - `purgeSessionData()` calls `DELETE /api/session/<session_id>` (or `DELETE /api/shared/<token>`), removing the session and all three tokens from `SESSIONS` and `TOKEN_INDEX`, while clearing `APP_STATE`, `localStorage`, and `sessionStorage`.
4. **Running Locally & Unit Tests:**
   ```bash
   # 1. Install dependencies & configure API key
   pip install -r requirements.txt
   cp .env.example .env   # set GEMINI_API_KEY

   # 2. Start Flask server (defaults to port 5000, or set PORT=8080)
   python app.py

   # 3. Run zero-dependency frontend unit tests (role isolation, DPDP purge, range gauges)
   node test.js
   ```

---

## 4. Assumptions Made
- **Synthetic Sample Lab Data:** Built-in `SAMPLE_REPORT` / `SAMPLE_ROWS` and the Hospital Finder listings (`HOSPITALS`) use fictional sample data solely for software demonstration and offline fallback when `GEMINI_API_KEY` is absent.
- **Non-Diagnostic AI Guardrails:** Both `SYSTEM_INSTRUCTION` and `_FORBIDDEN_PATTERNS` enforce strict comparison against printed reference ranges without diagnosing diseases, naming conditions, prescribing medications/supplements, or advising users to ignore out-of-range results, accompanied by a mandatory non-diagnostic disclaimer.
- **Stateless Session Handling:** Session data (`SESSIONS`) and magic tokens (`TOKEN_INDEX`) live exclusively in ephemeral server RAM for the lifetime of the instance (no database or disk persistence), assuming single-instance in-memory execution suitable for demo and Cloud Run evaluation.
