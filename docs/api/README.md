# Backend & API Documentation — Lingo Village

Lingo Village uses a **Firebase Backend (Authentication + Cloud Firestore)** together with a **Vercel Serverless AI Proxy (`/api/chat`)**.

---

## 1. Firebase Backend (`src/services/firebase.js`)
Initialized using `VITE_FIREBASE_*` environment variables (see `.env.example`), protected by `firestore.rules` and configured in `firebase.json`.

### Firebase Authentication (`src/services/auth.js`)
- `registerWithEmail(name, email, password)` — Creates user, sets display name, sends verification email.
- `signInWithEmail(email, password)` — Signs in with email/password.
- `signInWithGoogle()` — Google OAuth popup sign-in.
- `sendVerificationEmail(user)` / `resetPassword(email)` / `signOutUser()` / `subscribeToAuthState(cb)`.

### Cloud Firestore (`src/services/userService.js`, `src/services/progressService.js`)
- **Collections & Security (`firestore.rules`):**
  - `/users/{uid}` — Student profile (`uid`, `displayName`, `email`, `interfaceLanguage`, `learningLanguage`, `level`, `stats`, `streak`, `achievements`, `onboardingCompleted`). Read/write strictly restricted to `request.auth.uid == uid`.
  - `/users/{uid}/missionHistory/{attemptId}` — Immutable mission completion & AI evaluation records.
- **Key Operations:**
  - `getUserProfile(uid)`, `createUserProfileIfMissing(user)`, `updateUserProfile(uid, updates)`, `deleteUserAccount(uid, authUser)` (GDPR/PIPA Right to Erasure).
  - `recordMissionProgress(uid, mission, evaluation, attemptId, timeZone)` — Atomic Firestore transaction that awards XP, updates daily streaks & achievements, and prevents duplicate awards via `attemptId`.

---

## 2. Serverless AI Proxy (`api/chat.js` & `src/services/aiChatService.js`)

### `POST /api/chat`
Vercel Serverless Function that forwards validated chat/evaluation requests to **Groq Cloud API** (`openai/gpt-oss-120b`) using server-side `GROQ_API_KEY`.

- **Request Body (JSON):**
  ```json
  {
    "messages": [
      { "role": "system", "content": "..." },
      { "role": "user", "content": "..." }
    ],
    "temperature": 0.5,
    "max_tokens": 250,
    "mode": "dialogue"
  }
  ```
- **Allowed `mode` values:** `"dialogue"` (max 1,500 chars per message) or `"evaluation"` (max 6,000 chars per message).
- **Security Controls:**
  - Sliding-window rate limit: `30` requests per minute per client IP (`429 Too Many Requests` when exceeded).
  - System prompt bounded to `8,000` characters; user messages sanitized with `sanitizePromptInput()` in `src/services/securityLogic.js`.
  - Upstream errors sanitized so credentials or infrastructure details never leak to the client.
- **Client Wrapper:** `requestAIChat({ messages, temperature, max_tokens, mode, signal })` and `parseEvaluationJsonResponse(rawReply)` in `src/services/aiChatService.js`.
