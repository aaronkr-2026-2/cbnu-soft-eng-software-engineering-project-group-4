## Summary
<!-- Describe what this PR changes and why. -->

## Related Issue / Milestone
<!-- e.g., Closes #12 or Sprint 01 Task S1-05 -->

## Type of Change
- [ ] Feature (3D world, NPC dialogue, UI, or backend)
- [ ] Bug fix
- [ ] Security / Privacy / Accessibility improvement
- [ ] Documentation / Configuration
- [ ] Refactor / Performance optimization

## Testing & Verification
<!-- Describe how you tested these changes (commands run, browser/mobile checks, etc.). -->
- [ ] `npm run lint` (`tsc --noEmit`) passes
- [ ] `npm test` (`tests/*.test.mjs` & `src/services/*.test.js`) passes
- [ ] `npm run build` (`tsc && vite build`) succeeds

## Security, Docs & Checklist
- [ ] No secrets, `.env` files, or `VITE_GROQ_*` keys are exposed in client code
- [ ] Any Firestore changes respect owner-only access in `firestore.rules`
- [ ] Updated `README.md` or `docs/` if behavior, setup, or architecture changed
- [ ] Added an entry to `AI_LOG.md` if AI tools were used
