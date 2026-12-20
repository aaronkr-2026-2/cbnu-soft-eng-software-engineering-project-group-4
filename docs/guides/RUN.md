# How to Run Lingo Village

## Prerequisites
- **Node.js:** 22.12 or newer
- **npm:** included with Node.js

## 1. Install Dependencies
```bash
npm ci
```

## 2. Configure Environment Variables (Optional for Local UI, Required for Live Firebase / AI)
Copy `.env.example` to `.env` and fill in your Firebase project keys (`VITE_FIREBASE_*`) and server-side `GROQ_API_KEY`:
```bash
cp .env.example .env
```
> Note: `.env` is ignored by `.gitignore`. Never commit real API keys.

## 3. Run Locally
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.
*(For local 3D dev mode without live Firebase Auth when running `src/App.jsx`, `?dev=true` is permitted only when `import.meta.env.DEV` is true.)*

## 4. Lint, Test, and Production Build
```bash
npm run lint    # TypeScript check (tsc --noEmit)
npm test        # Run all Node.js unit & integration tests (tests/*.test.mjs & src/services/*.test.js)
npm run build   # Type-check and build production bundle to dist/
npm run preview # Preview the dist/ build locally
```
