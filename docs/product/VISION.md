# Product Vision — Lingo Village (AI Language Village)

## Pitch
**Lingo Village (AI Language Village)** is a GTA-inspired interactive 3D open-world web application where learners practice speaking foreign languages (Korean, English, Uzbek, Spanish) by walking through a 3D village, entering buildings, and conversing via voice or text with AI-powered NPCs.

## Vision
Language learners often struggle to find low-pressure, realistic environments to practice everyday conversations. Lingo Village turns language learning into an explorable 3D neighborhood where learners take on practical errands (ordering at a café, shopping for groceries, visiting a clinic or language school) and receive real-time conversational replies plus CEFR-aligned examiner feedback.

## Target Users
- University students and exchange students practicing conversational Korean or English.
- Beginners to intermediate learners (CEFR A1–C1) seeking a low-stress, immersive alternative to static flashcard apps.

## Tech Stack
- **Frontend & 3D Engine:** React 19, TypeScript & JavaScript (ES Modules), Vite 8, Tailwind CSS v4, Three.js, `@react-three/fiber`, `@react-three/drei`, React Router
- **Backend (Auth & Database):** **Firebase** (`firebase@^13.0.0`) — Firebase Authentication (Email/Password + verification + Google OAuth) & Cloud Firestore (`/users/{uid}`, `/users/{uid}/missionHistory/{attemptId}`, enforced by `firestore.rules`)
- **AI Inference Proxy:** Vercel Serverless Function (`api/chat.js`) forwarding validated, rate-limited requests to **Groq Cloud API** (`openai/gpt-oss-120b`) with server-side `GROQ_API_KEY`
- **Voice & Accessibility:** Browser Web Speech API (`SpeechRecognition` & `speechSynthesis` for Korean/English TTS), custom touch joystick/action HUD, WCAG 2.1 AA focus-trapped modals
- **Deployment:** Vercel (`https://ai-village-puce.vercel.app/`)

## MVP Scope
1. **3D Open-World Village (`src/App.jsx`, `src/components/r3f/`):** Explorable 3D neighborhood with 13+ interactive buildings (Café, Shop, Language School, Library, Bank, Hospital, Hotel, Police Station, Study/Career/Activity/Community Centers, Multi-Purpose Hall), traffic, street lights, third-person camera, and minimap.
2. **Voice & Text AI NPCs:** Real-time dialogue and mission completion evaluation via `/api/chat` + Groq LLM, with Korean/English TTS and Web Speech voice input.
3. **Firebase Auth & Cloud Progress:** Account registration/login, onboarding language/CEFR selection, XP, streaks, achievements, and immutable mission history stored in Cloud Firestore.
4. **Landing Page (`src/pages/LandingPage.tsx`):** Public showcase with an interactive café demo, multilingual village gate, pricing, FAQ, and team overview.
5. **Mobile & Adaptive Quality:** Virtual touch joystick (`MobileJoystick`), responsive breakpoints, and dynamic FPS-based 3D quality scaling (`renderingQualityEngine.js`).

## Team (CBNU Software Engineering Group 4)
- **Ulugbek Temirov** (`trivonce`) — Landing page, DevOps, repository integration
- **Abrorbek Sattorov** — 3D world architecture, Firebase backend, Groq `/api/chat` proxy, security/privacy/accessibility audits, automated tests
- **Abdullo Umurov** (`abdulloumurov`) — Project initialization, language design, coding style guide, core assets
- **Uuree** (`Uurtsaikh111`) — Project reports and resource contributions
- **mirzakhidovic-o2** — Local setup documentation & verification
