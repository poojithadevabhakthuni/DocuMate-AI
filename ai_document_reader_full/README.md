# DocuMate AI - Multilingual Document Reader

A Django REST + PostgreSQL + React/Vite application for uploading documents, extracting text with OCR, correcting OCR errors with Gemini, explaining and rewriting content in a chosen language, and asking a friendly document-aware chatbot questions.

## Features
- Light theme by default with a persistent light/dark toggle
- Login, registration, logout, token authentication
- Per-account document listing and access control
- Language selector for English, Telugu, Hindi, Tamil, Kannada, Malayalam, Bengali, Marathi, Urdu, Spanish, French and German
- Gemini explanations, rewriting, and conversational chatbot responses in the selected language
- PDF and image upload, OCR, document processing and deletion
- Responsive desktop and mobile UI

## Backend setup
1. Open a terminal in `backend`.
2. Create/activate your Python virtual environment.
3. Install dependencies: `python -m pip install -r requirements.txt`
4. Copy `.env.example` to `.env` and fill in your local PostgreSQL settings, Gemini API key, and Tesseract path. Do not share `.env` or commit it.
5. Ensure the PostgreSQL database specified by `DB_NAME` exists.
6. Run migrations: `python manage.py migrate`
7. Run the server: `python manage.py runserver`

The migration adds an optional owner field. Existing records from before account support remain in the database but are unassigned and are intentionally not shown in any user's account. New uploads belong to the signed-in user.

## Frontend setup
1. Open a terminal in `frontend`.
2. Install dependencies: `npm install`
3. Optionally copy `.env.example` to `.env` and set `VITE_API_URL=http://127.0.0.1:8000/api`.
4. Start the app: `npm run dev`
5. Create an account in the UI, then upload a document.

## API additions
- `POST /api/auth/register/` JSON `{ "username": "...", "email": "...", "password": "..." }`
- `POST /api/auth/login/` JSON `{ "username": "username-or-email", "password": "..." }`
- `GET /api/auth/me/` authenticated
- `POST /api/auth/logout/` authenticated
- `POST /api/chat/` authenticated JSON `{ "message": "...", "language": "te", "document_id": 1 }`; `document_id` is optional for general questions.

Document APIs now require the token returned by login/register. The frontend adds it automatically.
