# ADR 0002: Deploy on Vercel with Serverless `/api/chat` AI Proxy

## Status
Accepted

## Context
Initially, Groq LLM API calls were made directly from the browser using `VITE_GROQ_API_KEY`, which exposed the secret key in the compiled Vite client bundle (`SEC-02` in `docs/audit.md`).

## Decision
Deploy the static Vite SPA on **Vercel** (`https://ai-village-puce.vercel.app/`) and route all AI dialogue and examiner evaluation requests through a **Vercel Serverless Function** at `api/chat.js` (`POST /api/chat`) using server-side `GROQ_API_KEY`, schema validation, and per-IP rate limiting.

## Consequences
- **Positive:** Zero API keys in browser bundles, centralized rate limiting (30 req/min/IP), and strict HTTP security headers configured in `vercel.json`.
- **Negative:** Rate limiting state is per warm serverless instance unless backed by an external store like Redis/Vercel KV.
