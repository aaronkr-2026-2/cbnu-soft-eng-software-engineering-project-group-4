# Testing Guide

## Running All Tests
All automated tests use Node.js's built-in test runner (`node:test`) and `node:assert/strict`. Run the entire suite with:

```bash
npm test
```

This executes both `tests/*.test.mjs` and `src/services/*.test.js` (300+ tests across 40+ suites).

## Test Suites Overview
- **Repository & Docs Integrity (`tests/app.test.mjs`):** Verifies required `package.json` scripts, core source files, and valid `docs/README.md` links.
- **Security & Privacy (`src/services/securityHardeningConfig.test.js`, `accessibilityAndPrivacy.test.js`, `quickWinsRegression.test.js`, `chatApiProxy.test.js`):** Verifies `firestore.rules`, `vercel.json` headers, prompt injection sanitization, dev-mock isolation, `/api/chat` proxy validation/rate limiting, and account deletion.
- **Game Logic & Physics (`src/services/missionsData.test.js`, `progressLogic.test.js`, `inventoryLogic.test.js`, `joystickLogic.test.js`, `deviceDetection.test.js`):** Verifies mission catalogs, XP/streak calculations, shop inventory rules, and responsive viewport detection.
- **Speech, i18n & NPC Quality (`src/services/speechLogic.test.js`, `voiceFeedbackLogic.test.js`, `npcPromptLogic.test.js`, `i18n.test.js`, `koreanNPCLanguage.test.js`):** Verifies Korean/English TTS voice selection, prompt generation, and translations.
- **Responsive & Mobile (`src/services/responsiveFoundation.test.js`, `mobileControls.test.js`, `phase5MobileReconstruction.test.js`, `phase6PerformanceAndQuality.test.js`):** Verifies mobile viewport meta tags, touch controls, and dynamic FPS quality adaptation.
