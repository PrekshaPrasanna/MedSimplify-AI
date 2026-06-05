# MedSimplify AI

Full-stack AI-powered healthcare assistant for prescription analysis, report simplification, and emergency first aid guidance.

## Run locally

1. Install dependencies:
   - `npm install`
2. Start MongoDB:
   - Local default URI: `mongodb://127.0.0.1:27017/medisimplify_ai`
   - Or set `MONGODB_URI` in environment
3. Start backend:
   - `npm run dev:backend`
4. Start frontend:
   - `npm run dev:frontend`

## Project structure

- `frontend/`: React + Vite + Tailwind UI
- `backend/`: Express API, OCR parsing, simplification logic
- `data/`: Place provided Excel datasets here (medical terms, medicine mapping)

## API endpoints

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `POST /api/auth/forgot-password`
- `POST /api/auth/reset-password`
- `POST /api/prescription/analyze`
- `POST /api/report/simplify`
- `GET /api/report/history`
- `GET /api/first-aid/guides?q=`

Alias endpoints (also active):

- `POST /api/analyze-prescription`
- `POST /api/analyze-report`
- `GET /api/first-aid?q=`
- `POST /auth/signup`
- `POST /auth/login`
- `POST /analyze-prescription`
- `POST /analyze-report`
- `GET /first-aid?q=`

All feature routes require authenticated session.

## Optional LLM configuration

Set these in backend environment for real AI summarization:

- `AI_PROVIDER` (`openai` or custom OpenAI-compatible provider)
- `AI_API_KEY`
- `AI_MODEL` (default: `gpt-4o-mini`)
- `AI_BASE_URL` (optional override)

## Security environment variables

- `JWT_SECRET` (required in production)
- `FRONTEND_ORIGIN` (default: `http://localhost:5173`)
- `MONGODB_URI` (default: `mongodb://127.0.0.1:27017/medisimplify_ai`)
