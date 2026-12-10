"""Prompt templates, medical safety guardrails, schemas, and language dictionaries."""

from __future__ import annotations

import re
from typing import Final

from pydantic import BaseModel

SUPPORTED_LANGS: Final[tuple[str, ...]] = ("en", "hi", "gu")

LANG_DISPLAY_NAMES: Final[dict[str, str]] = {
    "en": "English",
    "hi": "simple everyday Hindi (Devanagari)",
    "gu": "simple everyday Gujarati",
}

DISCLAIMER: Final[str] = (
    "Educational summary only. Not a medical diagnosis or prescription. "
    "Please review all results with a qualified healthcare professional."
)

SYSTEM_INSTRUCTION: Final[str] = """You are ClearCare Bridge, a calm, educational lab-report explainer.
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

PROMPT_SCHEMA_HINT: Final[str] = """Return ONLY a single JSON object with this exact structure:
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

FORBIDDEN_PATTERNS: Final[re.Pattern[str]] = re.compile(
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

SAFE_TEXT_FALLBACK: Final[dict[str, str]] = {
    "en": "This biomarker sits outside or near its printed reference range. Please review what it means for you with your doctor.",
    "hi": "यह नंबर रिपोर्ट की सामान्य सीमा के पास या उससे बाहर है। इसका सही मतलब अपने डॉक्टर से समझें।",
    "gu": "આ આંકડો રિપોર્ટની સામાન્ય હદની બહાર કે નજીક છે. તમારા માટે તેનો અર્થ શું છે તે ડૉક્ટરને પૂછો.",
}

DEFAULT_CHECKLIST: Final[list[str]] = [
    "Bring every earlier lab report",
    "List all medicines and supplements being taken",
    "Write down symptoms and when they started",
    "Note your questions in your own words",
    "Bring a family member who can take notes",
]


class LangTextSchema(BaseModel):
    """Trilingual plain-language text payload."""

    en: str
    hi: str
    gu: str


class BiomarkerSchema(BaseModel):
    """Structured biomarker entry returned by Gemini."""

    key: str
    name: str
    result: float
    unit: str
    low: float
    high: float
    prev: float | None = None
    patient: LangTextSchema


class PatientSummarySchema(BaseModel):
    """Patient overview text across supported languages."""

    summary: LangTextSchema


class CaregiverChecklistSchema(BaseModel):
    """OPD preparation checklist items across supported languages."""

    en: list[str]
    hi: list[str]
    gu: list[str]


class CaregiverQuestionSchema(BaseModel):
    """Neutral doctor question item across supported languages."""

    key: str
    en: str
    hi: str
    gu: str


class CaregiverSchema(BaseModel):
    """Caregiver checklist and doctor questions container."""

    checklist: CaregiverChecklistSchema
    questions: list[CaregiverQuestionSchema]


class ReportSchema(BaseModel):
    """Top-level structured report response enforced via Gemini JSON schema."""

    biomarkers: list[BiomarkerSchema]
    patient: PatientSummarySchema
    caregiver: CaregiverSchema
    disclaimer: str


class ChatReplySchema(BaseModel):
    """Single-field schema for Care Chat AI helper responses."""

    reply: str
