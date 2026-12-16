from pathlib import Path
import cv2
import pytesseract
from PIL import Image
from django.conf import settings

class OCRServiceError(Exception):
    pass

def _configure_tesseract():
    cmd = settings.TESSERACT_CMD
    if cmd:
        path = Path(cmd)
        if not path.exists():
            raise OCRServiceError(f"Tesseract executable was not found at: {cmd}")
        pytesseract.pytesseract.tesseract_cmd = cmd
    try:
        pytesseract.get_tesseract_version()
    except Exception as exc:
        raise OCRServiceError(
            "Tesseract OCR is not installed or is not available. Install Tesseract and set TESSERACT_CMD in .env."
        ) from exc

def preprocess_image(image_path: str):
    image = cv2.imread(str(image_path))
    if image is None:
        raise OCRServiceError("Unable to read image.")
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    gray = cv2.resize(gray, None, fx=1.5, fy=1.5, interpolation=cv2.INTER_CUBIC)
    gray = cv2.fastNlMeansDenoising(gray, None, 10, 7, 21)
    gray = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8)).apply(gray)
    return cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)[1]

def run_ocr_on_image(image_path: str) -> str:
    _configure_tesseract()
    processed = preprocess_image(image_path)
    return pytesseract.image_to_string(Image.fromarray(processed), config="--psm 6").strip()

def run_ocr_on_pixmap(pixmap) -> str:
    _configure_tesseract()
    image = Image.frombytes("RGB", [pixmap.width, pixmap.height], pixmap.samples)
    return pytesseract.image_to_string(image, config="--psm 6").strip()
