# Code Review

**Reviewed PR:** [PR #7 — Document local setup for Lingo Village](https://github.com/cbnu-soft-eng/software-engineering-project-group-4/pull/7) (merged into `main` as `e5c0026`)  
**Additional Major Review:** [Security, Privacy & Accessibility Audit (`docs/audit.md`)](https://github.com/cbnu-soft-eng/software-engineering-project-group-4/blob/main/docs/audit.md) on branch `3d` (commits `885d258`, `914d722`).

## Review Summary — PR #7
- **Author:** `mirzakhidovic-o2`
- **Reviewer:** Ulugbek Temirov (`trivonce`)
- **Scope:** Added verified local setup instructions (`npm ci`, `npm run dev`, `npm run build`, `npm run preview`) to `README.md` and recorded the check in `AI_LOG.md`.

## Review Summary — Security & Backend Hardening (`3d` -> `main`)
- **Author:** Abrorbek Sattorov
- **Reviewer:** Group 4 Team
- **Scope:** Moved Groq API calls from client-side `VITE_GROQ_API_KEY` into serverless `api/chat.js`, added `firestore.rules` owner-only isolation, hardened `isDevAuthBypassAllowed` against production `?dev=true` bypass, and added automated regression tests in `src/services/*.test.js`.

## Review Checklist
- [x] No client-exposed secrets or `.env` files committed.
- [x] Firestore rules restrict `/users/{uid}` and `/users/{uid}/missionHistory/{attemptId}` to `request.auth.uid == userId`.
- [x] All unit/integration tests pass (`npm test`).
- [x] TypeScript check (`npm run lint`) and production build (`npm run build`) succeed.
