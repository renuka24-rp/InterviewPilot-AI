# InterviewPilot AI

A role-specific interview practice app with question generation, feedback, session reports, focus drills and a PM workspace.

## Features
- Interview setup (role, experience, type, number of questions, job description, background)
- Role-specific interview question generation (OpenAI when configured; built-in demo question bank otherwise)
- Answer-by-answer evaluation (AI when configured; heuristic demo feedback otherwise)
- Results report, skill breakdown, question review and suggestions
- Focus practice with STAR and P.A.C.E. frameworks
- Product blueprint, editable sample tracker, risk register and QA checklist
- Session history stored in browser localStorage

## Run locally
Prerequisites: Node.js 18+ and npm.

```bash
npm install
npm run dev
```
Open http://localhost:3000


## Enable live AI
1. Copy `.env.example` to `.env.local`.
2. Add an OpenAI API key to `OPENAI_API_KEY`.
3. Optionally set `OPENAI_MODEL` (defaults to `gpt-4o-mini`).
4. Restart the dev server.

**Never expose the API key in client code or commit `.env.local`.** The app uses server-side API routes. If the key is absent, it falls back to demo mode.

## Deploy on Vercel
1. Push the project to GitHub.
2. Import the repository into Vercel.
3. Add `OPENAI_API_KEY` and optional `OPENAI_MODEL` in Project Settings → Environment Variables.
4. Deploy; visit the live site and test a session.

## Important
Demo feedback is a transparent heuristic based on answer length and text signals. It is not a valid assessment of interview readiness. AI feedback is coaching, not hiring prediction. Session history is stored locally in the user's browser.
