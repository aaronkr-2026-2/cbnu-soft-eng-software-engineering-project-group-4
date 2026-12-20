# AI_LOG.md

Every time you update your project, please make a note of what you did in the `AI_LOG.md` file, according to the following template.

---

## Milestone 1 — Initializing the project — 17.09.2026
**Tool(s) used:** ReactJS, ThreeJS, AI Assistant
**What I asked for:** I asked AI to initialize the project repository and scaffold the initial React + Vite + Three.js structure.
**What I kept as-is:** Core Vite and React Three Fiber setup.
**What I changed or rejected, and why:** Reorganized the initial folder structure to keep components and services modular.
**Something the AI got wrong that I had to catch:** AI was duplicating helper code across components and mixing folder conventions.

---

## Milestone 2 — Project update & movement fix — 01.10.2026
**Tool(s) used:** AI Assistant
**What I asked for:** I asked AI to fix the character's sudden freezing when stopping and to make the movement code more concise.
**What I kept as-is:** The existing project structure and main gameplay loop.
**What I changed or rejected, and why:** Removed the sudden freezing/stopping issue and shortened the movement logic so it was easier to maintain.
**Something the AI got wrong that I had to catch:** Velocity damping edge case when releasing multiple movement keys simultaneously.

---

## Milestone 3 — 3D Kenney village buildings & collision system — 05.10.2026
**Tool(s) used:** AI Assistant, Three.js, React Three Fiber
**What I asked for:** Help place the Kenney 3D village `.glb` buildings, roads, and bounding-box collision logic so the player cannot walk through walls.
**What I kept as-is:** Building configuration table (`villageBuildingsConfig.js`) and core AABB collision math (`collisionLogic.js`).
**What I changed or rejected, and why:** Adjusted door trigger zones and building coordinates manually after testing in the 3D scene.
**Something the AI got wrong that I had to catch:** Initial door entry triggers overlapped with wall colliders, blocking players from entering the Café.

---

## Milestone 4 — GTA-style third-person camera & collision — 15.10.2026
**Tool(s) used:** AI Assistant, Three.js
**What I asked for:** Implement a smooth GTA-style third-person orbit camera with camera-vs-wall collision (`CameraController.jsx`, `cameraCollisionLogic.js`).
**What I kept as-is:** Spherical orbit math and mouse/keyboard (`Q`/`E`) controls.
**What I changed or rejected, and why:** Tuned indoor vs. outdoor camera radius and restored smooth outdoor pitch (`OUTDOOR_BASE_PHI`).
**Something the AI got wrong that I had to catch:** Camera clipped inside building roofs when rotating near corners.

---

## Milestone 5 — Firebase Authentication & Firestore user profiles — 15.10.2026
**Tool(s) used:** AI Assistant, Firebase Auth, Cloud Firestore
**What I asked for:** Integrate Firebase Authentication (`auth.js`), onboarding preferences (`OnboardingScreen.jsx`), and Firestore profile persistence (`userService.js`).
**What I kept as-is:** Email/Password registration with verification, Google OAuth sign-in, and `createUserProfileIfMissing`.
**What I changed or rejected, and why:** Added immutable `uid` guards in `updateUserProfile` and user-friendly error code mapping (`formatAuthError`, `formatFirestoreError`).
**Something the AI got wrong that I had to catch:** Initial profile update allowed overwriting `uid` in the payload; stripped immutable fields before writing to Firestore.

---

## Milestone 6 — Atomic XP progress, streaks & mission history — 15.10.2026
**Tool(s) used:** AI Assistant, Cloud Firestore Transactions
**What I asked for:** Implement mission completion tracking (`progressService.js`, `ProgressPanelModal.jsx`) with XP, daily streaks, achievements, and history.
**What I kept as-is:** Firestore `runTransaction` pattern writing `/users/{uid}/missionHistory/{attemptId}`.
**What I changed or rejected, and why:** Added idempotency checks on `attemptId` and extracted pure calculation logic into `progressLogic.js` for unit testing.
**Something the AI got wrong that I had to catch:** AI initially placed Firestore writes before reads inside `runTransaction`, which Firestore rejects.

---

## Milestone 7 — North District layout, Café NPC & speech/TTS — 08.11.2026
**Tool(s) used:** AI Assistant, Web Speech API
**What I asked for:** Reconstruct the North District building layout, refine Café NPC persona/gender voice selection, and improve Korean/English TTS (`voiceFeedbackLogic.js`, `speechLogic.js`).
**What I kept as-is:** Voice ranking heuristics (`getBestVoiceForNPC`) and speech error feedback mapping.
**What I changed or rejected, and why:** Cleaned up NPC translation formatting and added Korean TTS diagnostics.
**Something the AI got wrong that I had to catch:** Default TTS voice selection picked a male English voice for a Korean female NPC.

---

## Milestone 8 — Mobile open-world controls, minimap & asset optimization — 12.11.2026
**Tool(s) used:** AI Assistant, Node.js test runner
**What I asked for:** Add mobile touch joystick (`MobileJoystick.jsx`), action buttons, minimap (`MiniMap.jsx`), and adaptive FPS quality scaling (`renderingQualityEngine.js`) plus 3D `.glb` optimization scripts.
**What I kept as-is:** Responsive breakpoints, `deviceDetection.js`, and dynamic FPS adapter thresholds.
**What I changed or rejected, and why:** Isolated touch listeners in `CameraController.jsx` so tapping HUD buttons does not rotate the camera.
**Something the AI got wrong that I had to catch:** Missing `viewport-fit=cover` and `user-scalable=no` meta tags in `index.html` caused pinch-zoom interference on mobile.

---

## Milestone 9 — Secure Groq `/api/chat` proxy & security hardening — 14.11.2026
**Tool(s) used:** AI Assistant, Vercel Serverless Functions, Node.js tests
**What I asked for:** Eliminate client-side `VITE_GROQ_API_KEY` exposure by creating a Vercel serverless proxy (`api/chat.js`), adding `firestore.rules`, and blocking `?dev=true` auth bypass in production.
**What I kept as-is:** Sliding-window rate limiter, schema validation, and `securityLogic.js` prompt-injection sanitization.
**What I changed or rejected, and why:** Verified compiled `dist/` assets contain zero `gsk_` keys and added regression tests (`securityHardeningConfig.test.js`, `chatApiProxy.test.js`).
**Something the AI got wrong that I had to catch:** Initial `api/chat.js` draft allowed unbounded `evaluation` message lengths; added `MAX_EVALUATION_MESSAGE_LENGTH` bounds.

---

## Milestone 10 — Security, GDPR/PIPA privacy & WCAG 2.1 AA audit — 15.11.2026
**Tool(s) used:** AI Assistant
**What I asked for:** Conduct an exhaustive security, data privacy, and accessibility audit (`docs/audit.md`, `docs/privacy-report.md`) and implement modal focus trapping (`useFocusTrap.js`) and permanent account deletion (`deleteUserAccount`).
**What I kept as-is:** Bilingual `PrivacyPolicyView.jsx` and irreversible deletion flow in `SettingsModal.jsx`.
**What I changed or rejected, and why:** Added confirmation prompts and local storage cleanup (`ai_village_*`) to `deleteUserAccount`.
**Something the AI got wrong that I had to catch:** Modal Escape key handling initially failed to restore focus to the trigger button on close.

---

## Milestone 11 — Interactive Landing Page & Coding Style Guide — 05.12.2026
**Tool(s) used:** AI Assistant, React, TypeScript, Tailwind CSS
**What I asked for:** Build an interactive Lingo Village landing page (`LandingPage.tsx`, `VillageHero.tsx`, `CafeDemo.tsx`, `WindingRoadWalker.tsx`) and revise `STYLE_GUIDE.md`.
**What I kept as-is:** Illustrated village gate hero, winding road scroll walker, and interactive café latte ordering preview.
**What I changed or rejected, and why:** Added `prefers-reduced-motion` checks and keyboard support (`Enter`/`Space`) for interactive SVG elements.
**Something the AI got wrong that I had to catch:** Scroll listener animations did not clean up intervals on unmount until refactored.

---

## Milestone 12 — Local setup guide & PR #7 verification — 10.12.2026
**Tool(s) used:** OpenAI Codex
**What I asked for:** Find one improvement for the peer-project homework and verify it.
**What I kept as-is:** Application code and dependency versions.
**What I changed or rejected, and why:** Added a `README.md` quick start because the original `README` provided a live link without local setup instructions. Checked the commands using `package-lock.json` and `npm run build`.
**Something the AI got wrong that I had to catch:** No incorrect setup step was found during verification.

---

## Milestone 13 — Branch merge (`3d` -> `main`), Firebase & full checklist — 20.12.2026
**Tool(s) used:** Antigravity AI Assistant
**What I asked for:** Merge `origin/3d` into `main` without losing landing page or checklist files, document the Firebase backend and `/api/chat` proxy accurately across `docs/` and `README.md`, and complete every Final Repo Checklist item (`LICENSE`, `.github/workflows/ci.yml`, `.github/pull_request_template.md`, ADRs, tests).
**What I kept as-is:** All 3D village components, Firebase Auth/Firestore services, `/api/chat` proxy, and Landing Page components.
**What I changed or rejected, and why:** Added `firebase` to root `package.json`, restored mobile viewport tags in `index.html`, updated `docs/api/README.md` and `docs/architecture/` to accurately reflect Firebase + Groq `/api/chat`, and wired `npm test` to run both `tests/*.test.mjs` and `src/services/*.test.js`.
**Something the AI got wrong that I had to catch:** Initial `docs/api/README.md` drafted before inspecting `origin/3d` stated there was no backend; corrected it to document Firebase Authentication, Cloud Firestore, `firestore.rules`, and `/api/chat`.
