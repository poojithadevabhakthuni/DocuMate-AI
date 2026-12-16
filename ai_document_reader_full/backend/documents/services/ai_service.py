import json
from django.conf import settings
from google import genai

class AIServiceError(Exception):
    pass

LANGUAGES = {
    "en": "English", "te": "Telugu", "hi": "Hindi", "ta": "Tamil",
    "kn": "Kannada", "ml": "Malayalam", "bn": "Bengali", "mr": "Marathi",
    "ur": "Urdu", "es": "Spanish", "fr": "French", "de": "German",
}

def language_name(code):
    return LANGUAGES.get(code, "English")


def _client():
    if not settings.GEMINI_API_KEY:
        raise AIServiceError(
            "GEMINI_API_KEY is not configured in backend/.env."
        )
    return genai.Client(api_key=settings.GEMINI_API_KEY)


def _generate(prompt: str) -> str:
    client = None
    try:
        client = _client()
        response = client.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=prompt,
        )

        text = getattr(response, "text", None)
        if not text:
            raise AIServiceError(
                "Gemini returned an empty response. Please try again."
            )

        return text.strip()

    except AIServiceError:
        raise
    except Exception as exc:
        raise AIServiceError(
            f"AI request failed. Please try again shortly. Details: {exc}"
        ) from exc
    finally:
        if client is not None:
            try:
                client.close()
            except Exception:
                pass

def _parse_json(raw: str) -> dict:
    text = raw.strip()
    if text.startswith("```"):
        text = text.split("\n", 1)[1] if "\n" in text else text[3:]
        if text.endswith("```"):
            text = text[:-3]
    try:
        return json.loads(text.strip())
    except json.JSONDecodeError as exc:
        raise AIServiceError("AI returned an unreadable response. Please try again.") from exc

def correct_text(text: str) -> dict:
    prompt = f'''Correct spelling, grammar, punctuation, spacing, and obvious OCR mistakes. Preserve the source language, meaning, names, technical terms, numbers, formulas, and units. Do not invent information. Return ONLY valid JSON with keys corrected_text and corrections. corrections must be a list of objects with original and corrected.\nTEXT:\n{text}'''
    return _parse_json(_generate(prompt))

def explain_text(text: str, language="en") -> dict:
    lang = language_name(language)
    prompt = f'''You are a warm, patient study buddy. Explain the following content in {lang}. Use everyday, natural language that friends would comfortably use, not stiff textbook wording. If the user selected Telugu, a natural Telugu-English mix is okay when it improves clarity, but write primarily in Telugu script. Keep technical terms in English where helpful and explain them simply. Stay grounded in the content and do not invent unsupported facts. Return ONLY valid JSON with keys title, definition, simple_explanation, detailed_explanation, real_world_example, technical_example, key_points. key_points must be a list.\nCONTENT:\n{text}'''
    return _parse_json(_generate(prompt))

def rewrite_text(text: str, mode: str, language="en") -> dict:
    allowed = {"simple", "professional", "academic", "short", "detailed"}
    if mode not in allowed:
        raise AIServiceError("Invalid mode. Choose simple, professional, academic, short, or detailed.")
    lang = language_name(language)
    prompt = f'''Rewrite the text in {mode} style and in {lang}. Use natural, clear wording. Preserve meaning and factual information. Do not invent facts. Return ONLY valid JSON with key rewritten_text.\nTEXT:\n{text}'''
    result = _parse_json(_generate(prompt))
    return {"original_text": text, "rewritten_text": result.get("rewritten_text", "")}

def chat_reply(message: str, language="en", document_text="") -> str:
    lang = language_name(language)
    context = document_text[:18000] if document_text else "No document has been attached to this conversation."
    prompt = f'''You are DocuMate, a friendly and helpful document study buddy. Answer in {lang}, in a natural conversational style like a helpful friend. If Telugu is selected, use natural Telugu and occasional English technical terms, not overly formal textbook Telugu. Be concise but useful. If the question refers to a document, use only the provided document context; if the answer is not present, say so honestly. You can answer general questions too.\nDOCUMENT CONTEXT:\n{context}\n\nUSER QUESTION:\n{message}\n\nReply as plain text, no JSON.'''
    return _generate(prompt)
