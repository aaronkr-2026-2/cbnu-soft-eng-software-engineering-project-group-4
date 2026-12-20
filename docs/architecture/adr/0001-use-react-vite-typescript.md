# ADR 0001: Use React, TypeScript/JS, Vite, and React Three Fiber

## Status
Accepted

## Context
We needed a fast frontend stack capable of rendering an interactive 3D village in the browser (desktop and mobile) while also supporting a polished marketing landing page and strict type/lint checks.

## Decision
Use **React 19** and **Vite 8**, combining **Three.js / `@react-three/fiber` / `@react-three/drei`** for the 3D village (`src/components/r3f/`) with **TypeScript + Tailwind CSS v4** for the landing page (`src/pages/LandingPage.tsx`).

## Consequences
- **Positive:** Fast HMR, declarative 3D scene composition, shared React state across 2D HUD modals and 3D objects, and fast Vite production builds.
- **Negative:** Large 3D `.glb` assets and Three.js chunks require dynamic quality adaptation (`renderingQualityEngine.js`) and asset optimization (`scripts/`) for mobile devices.
