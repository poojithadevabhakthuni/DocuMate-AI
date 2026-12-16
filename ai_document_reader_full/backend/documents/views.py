from pathlib import Path
from tempfile import TemporaryDirectory

import pymupdf
from django.db import transaction
from rest_framework import status
from rest_framework.decorators import api_view, parser_classes
from rest_framework.parsers import JSONParser, MultiPartParser, FormParser
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.decorators import permission_classes
from django.contrib.auth import authenticate, get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from rest_framework.authtoken.models import Token
from rest_framework.permissions import AllowAny
from .models import Document
from .serializers import DocumentSerializer
from .services.ai_service import AIServiceError, correct_text, explain_text, rewrite_text, chat_reply
from .services.ocr_service import OCRServiceError, run_ocr_on_image, run_ocr_on_pixmap
from .services.pdf_service import extract_text_from_pdf, pdf_pages_as_images
from .services.text_service import clean_text

ALLOWED_EXTENSIONS = {".pdf", ".jpg", ".jpeg", ".png"}
MAX_FILE_SIZE = 15 * 1024 * 1024

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def document_list(request):
    docs = Document.objects.filter(owner=request.user).order_by("-created_at")
    return Response({"success": True, "count": docs.count(), "documents": DocumentSerializer(docs, many=True, context={"request": request}).data})

@api_view(["POST"])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser, FormParser])
def document_upload(request):
    uploaded = request.FILES.get("file")
    if not uploaded:
        return Response({"success": False, "error": "No file provided."}, status=400)
    ext = Path(uploaded.name).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        return Response({"success": False, "error": "Unsupported file type. Use PDF, JPG, JPEG or PNG."}, status=400)
    if uploaded.size > MAX_FILE_SIZE:
        return Response({"success": False, "error": "File is too large. Maximum size is 15 MB."}, status=400)
    doc = Document.objects.create(owner=request.user, file=uploaded, original_filename=uploaded.name, file_type=ext.lstrip("."))
    return Response({"success": True, "document_id": doc.id, "filename": doc.original_filename, "status": doc.status, "message": "Document uploaded successfully."}, status=status.HTTP_201_CREATED)

@api_view(["GET", "DELETE"])
@permission_classes([IsAuthenticated])
def document_detail(request, pk):
    try:
        doc = Document.objects.get(pk=pk, owner=request.user)
    except Document.DoesNotExist:
        return Response({"success": False, "error": "Document not found."}, status=404)
    if request.method == "DELETE":
        doc.file.delete(save=False)
        doc.delete()
        return Response({"success": True, "message": "Document deleted successfully."})
    return Response({"success": True, "document": DocumentSerializer(doc, context={"request": request}).data})

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def document_process(request, pk):
    try:
        doc = Document.objects.get(pk=pk, owner=request.user)
    except Document.DoesNotExist:
        return Response({"success": False, "error": "Document not found."}, status=404)

    doc.status = "processing"
    doc.error_message = ""
    doc.save(update_fields=["status", "error_message", "updated_at"])
    try:
        ext = Path(doc.original_filename).suffix.lower()
        extracted = ""
        if ext == ".pdf":
            extracted, needs_ocr = extract_text_from_pdf(doc.file.path)
            if needs_ocr:
                pages = pdf_pages_as_images(doc.file.path)
                extracted = "\n\n".join(run_ocr_on_pixmap(p) for p in pages).strip()
        else:
            extracted = run_ocr_on_image(doc.file.path)
        extracted = clean_text(extracted)
        if len(extracted) < 3:
            raise ValueError("Very little text was extracted. Please upload a clearer document.")
        ai_result = correct_text(extracted)
        corrected = clean_text(ai_result.get("corrected_text", extracted)) or extracted
        doc.extracted_text = extracted
        doc.corrected_text = corrected
        doc.corrections = ai_result.get("corrections", [])
        doc.status = "completed"
        doc.save()
        return Response({"success": True, "document_id": doc.id, "status": doc.status, "extracted_text": extracted, "corrected_text": corrected, "corrections": doc.corrections})
    except (OCRServiceError, AIServiceError, ValueError) as exc:
        doc.status = "failed"
        doc.error_message = str(exc)
        doc.save(update_fields=["status", "error_message", "updated_at"])
        return Response({"success": False, "document_id": doc.id, "status": doc.status, "error": str(exc)}, status=400)
    except Exception as exc:
        doc.status = "failed"
        doc.error_message = "Unexpected processing error."
        doc.save(update_fields=["status", "error_message", "updated_at"])
        return Response({"success": False, "document_id": doc.id, "status": doc.status, "error": "Unexpected processing error."}, status=500)

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def document_explain(request, pk):
    try:
        doc = Document.objects.get(pk=pk, owner=request.user)
    except Document.DoesNotExist:
        return Response({"success": False, "error": "Document not found."}, status=404)
    text = doc.corrected_text or doc.extracted_text
    if not text:
        return Response({"success": False, "error": "Process the document before explaining it."}, status=400)
    try:
        result = explain_text(text, request.data.get("language", "en"))
        doc.explanation = result
        doc.save(update_fields=["explanation", "updated_at"])
        return Response({"success": True, "document_id": doc.id, "explanation": result})
    except AIServiceError as exc:
        return Response({"success": False, "error": str(exc)}, status=400)

@api_view(["POST"])
@permission_classes([IsAuthenticated])
@parser_classes([JSONParser])
def document_rewrite(request, pk):
    try:
        doc = Document.objects.get(pk=pk, owner=request.user)
    except Document.DoesNotExist:
        return Response({"success": False, "error": "Document not found."}, status=404)
    text = doc.corrected_text or doc.extracted_text
    if not text:
        return Response({"success": False, "error": "Process the document before rewriting it."}, status=400)
    mode = request.data.get("mode", "simple")
    try:
        result = rewrite_text(text, mode, request.data.get("language", "en"))
        return Response({"success": True, "document_id": doc.id, **result})
    except AIServiceError as exc:
        return Response({"success": False, "error": str(exc)}, status=400)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
@parser_classes([JSONParser])
def document_chat(request):
    message = str(request.data.get("message", "")).strip()
    language = str(request.data.get("language", "en"))
    document_id = request.data.get("document_id")
    if not message:
        return Response({"success": False, "error": "Type a question first."}, status=400)
    if len(message) > 4000:
        return Response({"success": False, "error": "Please keep your message under 4,000 characters."}, status=400)
    context = ""
    if document_id not in (None, "", 0, "0"):
        try:
            doc = Document.objects.get(pk=int(document_id), owner=request.user)
        except (Document.DoesNotExist, ValueError, TypeError):
            return Response({"success": False, "error": "That document was not found in your account."}, status=404)
        context = doc.corrected_text or doc.extracted_text
        if not context:
            return Response({"success": False, "error": "Process this document first, then ask me about it."}, status=400)
    try:
        answer = chat_reply(message, language, context)
        return Response({"success": True, "answer": answer})
    except AIServiceError as exc:
        return Response({"success": False, "error": str(exc)}, status=503)

User = get_user_model()


@api_view(["POST"])
@permission_classes([AllowAny])
def register_user(request):
    username = str(request.data.get("username", "")).strip()
    email = str(request.data.get("email", "")).strip().lower()
    password = request.data.get("password", "")

    if not username or not email or not password:
        return Response(
            {"success": False, "error": "Username, email and password are required."},
            status=400,
        )

    if User.objects.filter(username__iexact=username).exists():
        return Response(
            {"success": False, "error": "Username already exists."},
            status=400,
        )

    if User.objects.filter(email__iexact=email).exists():
        return Response(
            {"success": False, "error": "Email already registered."},
            status=400,
        )

    try:
        validate_password(password)
    except ValidationError as exc:
        return Response(
            {"success": False, "errors": list(exc.messages)},
            status=400,
        )

    user = User.objects.create_user(
        username=username,
        email=email,
        password=password,
    )

    token = Token.objects.create(user=user)

    return Response(
        {
            "success": True,
            "message": "Account created successfully.",
            "token": token.key,
            "user": {
                "id": user.id,
                "username": user.username,
                "email": user.email,
            },
        },
        status=status.HTTP_201_CREATED,
    )


@api_view(["POST"])
@permission_classes([AllowAny])
def login_user(request):
    identifier = str(
        request.data.get("username")
        or request.data.get("email")
        or ""
    ).strip()
    password = request.data.get("password", "")

    if not identifier or not password:
        return Response(
            {"success": False, "error": "Username/email and password are required."},
            status=400,
        )

    username = identifier

    if "@" in identifier:
        user = User.objects.filter(email__iexact=identifier).first()
        if user is None:
            return Response(
                {"success": False, "error": "Invalid login credentials."},
                status=401,
            )
        username = user.get_username()

    user = authenticate(request, username=username, password=password)

    if user is None or not user.is_active:
        return Response(
            {"success": False, "error": "Invalid login credentials."},
            status=401,
        )

    # Rotate any existing token at login.
    Token.objects.filter(user=user).delete()
    token = Token.objects.create(user=user)

    return Response({
        "success": True,
        "token": token.key,
        "user": {
            "id": user.id,
            "username": user.username,
            "email": user.email,
        },
    })


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def logout_user(request):
    if request.auth is not None:
        request.auth.delete()

    return Response({
        "success": True,
        "message": "Logged out successfully.",
    })
