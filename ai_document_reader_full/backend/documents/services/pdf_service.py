import pymupdf
import pdfplumber

def extract_text_from_pdf(file_path: str) -> tuple[str, bool]:
    try:
        text_parts = []
        with pymupdf.open(file_path) as doc:
            for page in doc:
                text_parts.append(page.get_text("text"))
        text = "\n".join(text_parts).strip()
        if len(text) >= 50:
            return text, False

        fallback = []
        with pdfplumber.open(file_path) as pdf:
            for page in pdf.pages:
                value = page.extract_text()
                if value:
                    fallback.append(value)
        text = "\n".join(fallback).strip()
        return text, len(text) < 20
    except Exception as exc:
        raise ValueError(f"Corrupted or invalid PDF: {exc}") from exc

def pdf_pages_as_images(file_path: str, dpi: int = 250) -> list:
    images = []
    with pymupdf.open(file_path) as doc:
        zoom = dpi / 72
        matrix = pymupdf.Matrix(zoom, zoom)
        for page in doc:
            pix = page.get_pixmap(matrix=matrix, alpha=False)
            images.append(pix)
    return images
