# Lingo Village (AI Language Village)

**Lingo Village** is a 3D interactive language-learning web application where learners walk through a cozy neighborhood, enter shops and buildings, and practice real-world conversations (Korean, English, Uzbek, Spanish) by voice or text with AI-powered NPCs.

**Live Link:** https://ai-village-puce.vercel.app/

## Features & Architecture

- **3D Open-World Village (`src/App.jsx`, `src/components/r3f/`):** Built with React 19, Three.js, `@react-three/fiber`, and `@react-three/drei`. Includes 13+ interactive buildings (Café, Shop, Language School, Library, Bank, Hospital, Hotel, Police Station, Study/Career/Activity/Community Centers, Multi-Purpose Hall), traffic, street lights, third-person camera, minimap, and mobile touch joystick.
- **Firebase Backend (`src/services/firebase.js`, `auth.js`, `userService.js`, `progressService.js`, `firestore.rules`):**
  - **Firebase Authentication:** Email/Password sign-up with verification, Google Sign-In, and password reset.
  - **Cloud Firestore:** Stores student profiles (`/users/{uid}`) and atomic mission evaluation history, XP, streaks, and achievements (`/users/{uid}/missionHistory/{attemptId}`).
- **Serverless AI Inference Proxy (`api/chat.js`, `src/services/aiChatService.js`):** Vercel Serverless Function (`POST /api/chat`) forwarding rate-limited, sanitized requests to Groq Cloud API (`openai/gpt-oss-120b`) using server-side `GROQ_API_KEY`.
- **Voice & Accessibility:** Browser Web Speech API (`SpeechRecognition` + Korean/English TTS), adaptive 3D quality engine, focus-trapped modals, and GDPR/PIPA Right to Erasure.
- **Interactive Landing Page (`src/pages/LandingPage.tsx`, `src/components/landing/`):** Public showcase with an interactive café demo, multilingual village gate, pricing, FAQ, and team overview.

## How to Run Locally

Use **Node.js 22.12+** and **npm**.

1. **Install dependencies:**
   ```bash
   npm ci
   ```

2. **Configure environment variables (optional for static UI, required for live Firebase & AI features):**
   ```bash
   cp .env.example .env
   ```
   Fill in your `VITE_FIREBASE_*` keys and server-side `GROQ_API_KEY` in `.env` (never commit `.env`).

3. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` in your browser (or the URL printed by Vite). Press `Ctrl+C` to stop.

### Lint, Test, and Build

```bash
npm run lint    # Run TypeScript check (tsc --noEmit)
npm test        # Run all unit & integration tests (tests/*.test.mjs & src/services/*.test.js)
npm run build   # Type-check and build production bundle to dist/
npm run preview # Preview the production build locally
```

## Documentation

See [docs/README.md](docs/README.md) for the complete documentation index:
- [Product Vision](docs/product/VISION.md), [Personas](docs/product/PERSONAS.md) & [User Stories](docs/product/USER_STORIES.md)
- [Sprint Plan](docs/process/SPRINT_01.md) & [Code Review](docs/process/CODE_REVIEW.md)
- [Architecture Overview](docs/architecture/ARCHITECTURE.md), [Deployment](docs/architecture/DEPLOYMENT.md) & [ADRs](docs/architecture/adr/0001-use-react-vite-typescript.md)
- [Backend & API Docs (Firebase + `/api/chat`)](docs/api/README.md)
- [Run Guide](docs/guides/RUN.md), [Style Guide](docs/guides/STYLE_GUIDE.md) & [Testing Guide](docs/guides/TESTING.md)
- [Security Audit Summary](docs/audits/SECURITY.md), [Full Audit](docs/audit.md) & [Privacy Report](docs/privacy-report.md)

## Team (CBNU Software Engineering Group 4)

- **Ulugbek Temirov** (`trivonce`) — Landing page, DevOps, repository integration
- **Abrorbek Sattorov** — 3D world architecture, Firebase backend, Groq `/api/chat` proxy, security/privacy/accessibility audits, automated tests
- **Abdullo Umurov** (`abdulloumurov`) — Project initialization, language design, coding style guide, core assets
- **Uuree** (`Uurtsaikh111`) — Project reports and resource contributions
- **mirzakhidovic-o2** — Local setup documentation & verification

## License

This project is licensed under the [MIT License](LICENSE).

## AI Use

AI coding assistants were used across development milestones for 3D scene scaffolding, Firebase & serverless API hardening, automated test generation, and documentation. Every AI-assisted milestone and human verification is logged in [AI_LOG.md](AI_LOG.md).
