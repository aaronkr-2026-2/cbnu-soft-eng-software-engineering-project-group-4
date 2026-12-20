# Lingo Village — Documentation Index

Welcome to the **Lingo Village (AI Language Village)** documentation.  
Lingo Village is a 3D interactive language-learning platform powered by **React Three Fiber**, a **Firebase backend (Authentication + Cloud Firestore)**, and a **Vercel serverless Groq AI proxy (`/api/chat`)**.

**Live Link:** https://ai-village-puce.vercel.app/

## Product & Process
- [Product Vision](product/VISION.md) — Pitch, target users, full stack, MVP scope, and team
- [User Personas](product/PERSONAS.md) — Primary university, exchange, and mobile learner personas
- [User Stories](product/USER_STORIES.md) — Auth, 3D exploration, voice/text NPCs, and landing page stories
- [Sprint Plan & Kanban](process/SPRINT_01.md) — Board link, backlog, and retrospective
- [Code Review](process/CODE_REVIEW.md) — Reviewed PRs and security hardening reviews

## Architecture & Decisions
- [Architecture Overview](architecture/ARCHITECTURE.md) — System diagram (SPA + Firebase + `/api/chat` + Groq) and critique
- [Deployment](architecture/DEPLOYMENT.md) — Vercel & Firebase deployment, headers, and environment variables
- [Microservices Rationale](architecture/MICROSERVICES.md) — Why we use Serverless + Firebase BaaS instead of microservices
- [ADR 0001: React, TypeScript/JS, Vite, and R3F](architecture/adr/0001-use-react-vite-typescript.md)
- [ADR 0002: Vercel Deployment & Serverless `/api/chat` Proxy](architecture/adr/0002-client-side-spa-deployment.md)
- [ADR 0003: Firebase Authentication & Cloud Firestore Backend](architecture/adr/0003-firebase-auth-and-firestore-backend.md)

## Backend, Guides & Audits
- [Backend & API Documentation](api/README.md) — Firebase Auth/Firestore collections & `POST /api/chat` Groq proxy
- [Run Guide](guides/RUN.md) — Prerequisites, `.env.example` setup, local dev, lint, test, and build
- [Coding Style Guide](guides/STYLE_GUIDE.md) — Naming, service separation, and linting rules
- [Testing Guide](guides/TESTING.md) — 300+ automated tests across `tests/` and `src/services/*.test.js`
- [Security Audit Summary](audits/SECURITY.md) — Summary of security, privacy, and accessibility controls
- [Full Engineering Audit Report](audit.md) — Detailed OWASP Top 10, WCAG 2.1 AA, and code quality audit
- [Privacy Compliance Report](privacy-report.md) — GDPR & Korea PIPA compliance assessment
