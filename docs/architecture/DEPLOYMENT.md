# Deployment

**Live Link:** https://ai-village-puce.vercel.app/

## Hosting & Backend Infrastructure
1. **Frontend & Serverless API (`Vercel`):**
   - Configured via `vercel.json` with HTTP security headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, `Permissions-Policy: microphone=(self)`) and rewrites for `/api/(.*)` and SPA routes.
   - **Build Command:** `npm run build` (`tsc && vite build`) -> outputs static bundle to `dist/`.
   - **Serverless Function:** `api/chat.js` deploys automatically as `/api/chat` on Vercel.
2. **Backend Database & Auth (`Firebase`):**
   - Configured via `firebase.json` and `firestore.rules`.
   - Deploy Firestore rules with:
     ```bash
     firebase deploy --only firestore:rules
     ```

## Required Environment Variables
See `.env.example`:
- **Server-only (Vercel Project Settings, never prefixed with `VITE_`):**
  - `GROQ_API_KEY` — Used exclusively by `api/chat.js`.
- **Client-safe Firebase Config (`VITE_` prefixed):**
  - `VITE_FIREBASE_API_KEY`
  - `VITE_FIREBASE_AUTH_DOMAIN`
  - `VITE_FIREBASE_PROJECT_ID`
  - `VITE_FIREBASE_STORAGE_BUCKET`
  - `VITE_FIREBASE_MESSAGING_SENDER_ID`
  - `VITE_FIREBASE_APP_ID`

## Local Verification
```bash
npm ci
npm run lint
npm test
npm run build
npm run preview
```
