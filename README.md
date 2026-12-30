# BriefReady
Paste a vague project request; get Confirmed / Unclear / Missing points, an editable brief, a checklist and client questions.

## Run locally
    npm install
    pip install -r requirements.txt
    python api/index.py      # terminal 1 (set GEMINI_API_KEY first)
    npm run dev              # terminal 2

## How it works
React (Vite) UI -> Flask `/api/brief` -> Gemini extracts stated points -> code checks each quote exists in the request.
Vague words and missing decisions come from rules. Without the AI, a rules-only mode runs.

## Known limitations
Checklist detection is keyword based (mostly English). A real quote can still be misread. No rate limiting yet.

## Disclosure
Code was generated with help from an AI assistant (Claude, Gemini and ChatGPT). Decisions were taken solely by me. Debugging and multiple prompt stragies were implied to make best use of AI. Libraries: Framer Motion, Google Fonts, React, Vite, Flask. AI service: Google Gemini API.
