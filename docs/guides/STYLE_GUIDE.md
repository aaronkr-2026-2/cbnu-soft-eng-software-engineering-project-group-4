# Lingo Village — Coding Style Guide

## 1. Naming Rules
- Use `camelCase` for variables, hooks, and functions (`userName`, `useFocusTrap`, `recordMissionProgress`).
- Use `PascalCase` for React and R3F components (`VillageCanvas`, `CafeDemo`, `ProgressPanelModal`).
- Use `UPPER_SNAKE_CASE` for module-level constants (`MAX_DIALOGUE_MESSAGE_LENGTH`, `DEV_MOCK_UID`).

## 2. Formatting & Modularity
- Keep indentation consistent (2 spaces).
- Extract pure business, collision, prompt, and security logic into `src/services/*Logic.js` modules so they can be unit-tested in Node.js without DOM/WebGL dependencies.
- Document exported functions with JSDoc comments (`@param`, `@returns`).

## 3. Linting & Type Checking
- TypeScript compiler checks: `npm run lint` (`tsc --noEmit`, configured via `tsconfig.json`).
- Oxlint rules: `.oxlintrc.json` (and ESLint baseline in `.eslintrc.cjs`).
