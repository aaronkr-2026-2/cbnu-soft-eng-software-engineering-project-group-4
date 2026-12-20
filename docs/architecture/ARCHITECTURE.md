# Architecture Overview

## System Diagram

```mermaid
flowchart TD
    Browser["User Browser (Desktop & Mobile)"]
    Browser -->|"Static Assets & Routing"| Vercel["Vercel Edge & Static Hosting (vercel.json)"]
    Vercel --> Landing["Landing Page (src/pages/LandingPage.tsx)"]
    Vercel --> Village["3D Village App (src/App.jsx + VillageCanvas.jsx)"]
    Village -->|"Web Speech API"| Speech["Browser SpeechRecognition & TTS"]
    Village -->|"Auth & User/Mission State"| Firebase["Firebase Backend (Auth + Cloud Firestore)"]
    Firebase -->|"Enforced by"| Rules["firestore.rules (Owner-only /users/{uid})"]
    Village -->|"POST /api/chat (aiChatService.js)"| Proxy["Vercel Serverless Proxy (api/chat.js)"]
    Proxy -->|"GROQ_API_KEY (Server-side only)"| Groq["Groq Cloud API (openai/gpt-oss-120b)"]
```

## Core Layers
1. **Landing & Marketing UI (`src/App.tsx`, `src/pages/LandingPage.tsx`, `src/components/landing/`):**
   - Built with React 19, TypeScript, Tailwind CSS v4, and React Router.
   - Features `VillageNavbar`, `VillageHero`, `WindingRoadWalker`, `VillageHouseArt`, and `CafeDemo`.
2. **3D Open-World Application (`src/App.jsx`, `src/components/r3f/`, `src/components/ui/`):**
   - Built with Three.js, `@react-three/fiber`, and `@react-three/drei`.
   - Includes 13+ interactive 3D buildings (`Cafe`, `Shop`, `LanguageSchool`, `Library`, `Bank`, `Hospital`, `Hotel`, `PoliceStation`, `ActivityCenter`, `CareerCenter`, `CommunityCenter`, `MultiPurposeHall`, `StudyCenter`), `Player`, `CameraController`, `Traffic`, `StreetLights`, `MiniMap`, `MobileJoystick`, `ProgressPanelModal`, `SettingsModal`, and `PrivacyPolicyView`.
3. **Domain & Logic Services (`src/services/`):**
   - Pure, unit-tested logic modules for collisions (`collisionLogic.js`, `cameraCollisionLogic.js`), NPC prompts (`npcPromptLogic.js`), speech & voice feedback (`speechLogic.js`, `voiceFeedbackLogic.js`), missions & XP (`missionsData.js`, `progressLogic.js`), inventory (`inventoryLogic.js`), i18n (`i18n.js`), adaptive rendering (`renderingQualityEngine.js`), and security (`securityLogic.js`).
4. **Firebase Backend (`src/services/firebase.js`, `auth.js`, `userService.js`, `progressService.js`, `firestore.rules`):**
   - **Firebase Authentication:** Email/Password registration + verification, Google OAuth popup, password reset.
   - **Cloud Firestore:** Stores user profiles (`/users/{uid}`) and atomic, idempotent mission completion records (`/users/{uid}/missionHistory/{attemptId}`).
5. **Serverless AI Inference Proxy (`api/chat.js`, `src/services/aiChatService.js`):**
   - Validates payloads, enforces per-IP rate limiting (30 req/min), strips injection patterns, and calls Groq Cloud API with server-side `GROQ_API_KEY`.

## Architecture Critique
- **Strengths:** Clean isolation of pure domain/security logic in `src/services/` (enabling 300+ fast Node.js tests), zero client-side LLM secrets, and atomic Firestore transactions preventing duplicate XP awards.
- **Weaknesses / Next Steps:**
  - `src/App.jsx` (3,600+ lines) handles too many UI/game state responsibilities and should be decomposed into custom hooks/context providers.
  - `src/App.tsx` (landing page entrypoint) and `src/App.jsx` (3D village entrypoint) currently coexist from merging `3d` into `main` and can be unified under a single React Router setup.
  - Rate limiting in `api/chat.js` uses in-memory per-instance state; high-traffic production deployments should back it with Redis/Vercel KV.
