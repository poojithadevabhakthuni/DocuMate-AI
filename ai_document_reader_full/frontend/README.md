# DocuMate AI Frontend

## Organized source structure

- `src/App.jsx`: application state, authentication, and API actions.
- `src/pages/LoginPage.jsx` + `LoginPage.css`: login/register page.
- `src/pages/DashboardPage.jsx` + `DashboardPage.css`: workspace page that assembles the existing dashboard sections.
- `src/components/Sidebar.jsx` + `Sidebar.css`: workspace navigation and user actions.
- `src/components/Topbar.jsx` + `Topbar.css`: language and theme controls.
- `src/components/UploadDropzone.jsx` + `UploadDropzone.css`: file selection and drag-and-drop upload UI.
- `src/components/DocumentCard.jsx` + `DocumentCard.css`: individual document card.
- `src/components/ChatPanel.jsx` + `ChatPanel.css`: AI chat widget.
- `src/components/ContentCards.jsx` + `ContentCards.css`: reusable extracted-text and explanation cards.
- `src/data/i18n.js`: 12 supported languages and existing translations.
- `src/services/api.js`: existing backend API calls.
- `src/styles/global.css`: shared design tokens, base styling, responsive rules, and light/dark theme.

The supplied source has Login/Register and one main dashboard. Upload, document history/library, document analysis, explanation, rewrite, and chat are currently sections/widgets inside that dashboard, not separate routes. This refactor preserves that behavior rather than inventing new routes or changing the backend contract.

## Run locally

1. Install Node.js LTS.
2. Open a terminal in this `frontend` folder.
3. Run `npm install`.
4. Confirm the backend base URL in `src/services/api.js` matches your Django server.
5. Run `npm run dev`.

Do not put real API keys, passwords, or secrets in frontend source files.
