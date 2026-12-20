# Security & Privacy Audit Summary

For the complete engineering audit and compliance reports, see:
- [Full Security, Privacy, Accessibility & Code Quality Audit](../audit.md)
- [Data Privacy & Protection Compliance Report (GDPR & Korea PIPA)](../privacy-report.md)

## Implemented Controls & Remediations
1. **Serverless AI Proxy (`api/chat.js`, `src/services/aiChatService.js`):**
   - `GROQ_API_KEY` is strictly server-side; zero `VITE_GROQ_*` secrets exist in the client bundle.
   - Enforces payload bounds, allowed model (`openai/gpt-oss-120b`), and sliding-window rate limiting (30 requests/minute per IP).
2. **Firebase & Firestore Security (`firestore.rules`, `firebase.json`, `src/services/securityLogic.js`):**
   - Owner-only access rules (`request.auth != null && request.auth.uid == userId`) on `/users/{userId}` and `/users/{userId}/missionHistory/{attemptId}`, with default deny on all other paths.
   - `isDevAuthBypassAllowed` blocks `?dev=true` mock sessions in production builds (`import.meta.env.DEV === false`), and `isDevMockUser` guards prevent mock sessions from accessing Firestore.
3. **Prompt Injection & Input Sanitization (`src/services/securityLogic.js`):**
   - `detectPromptInjection` and `sanitizePromptInput` strip system/developer delimiter tags and control characters before sending user messages to `/api/chat`.
4. **HTTP Security Headers (`vercel.json`):**
   - Configures `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy` restricting camera/geolocation while allowing self microphone for Web Speech API.
5. **Privacy & Data Erasure (`src/services/userService.js`, `src/components/ui/SettingsModal.jsx`, `PrivacyPolicyView.jsx`):**
   - Provides bilingual privacy disclosure and user-triggered permanent account + Firestore history erasure (`deleteUserAccount`).
