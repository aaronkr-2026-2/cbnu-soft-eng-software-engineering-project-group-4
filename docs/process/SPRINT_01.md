# Sprint Plan & Kanban Process

**Board Link:** [GitHub Issues & Pull Requests](https://github.com/cbnu-soft-eng/software-engineering-project-group-4/issues)

## Sprint Goal
Deliver an end-to-end 3D AI Language Village backed by Firebase Auth/Firestore and a secure Vercel `/api/chat` Groq proxy, paired with a public landing page, automated test suite, and complete engineering documentation.

## Workflow
We follow an iterative Kanban / Sprint workflow on GitHub:
- **To Do:** Planned features, audit remediations, and documentation tasks.
- **In Progress:** Active branches (`main`, `3d`, feature/fix branches).
- **In Review:** Pull Requests reviewed against coding style, build, and automated tests.
- **Done:** Merged and verified via `npm run lint`, `npm test`, and `npm run build`.

## Milestone & Sprint Backlog
| ID | Task | Assignee | Status |
|---|---|---|---|
| S1-01 | Initialize repo, `AI_LOG.md`, and `STYLE_GUIDE.md` | `abdulloumurov` | Done |
| S1-02 | Build 3D Kenney village, buildings, collision & GTA camera | Abrorbek Sattorov | Done |
| S1-03 | Integrate Firebase Auth, Firestore user profiles & XP progress | Abrorbek Sattorov | Done |
| S1-04 | Implement mobile joystick, minimap & adaptive 3D quality engine | Abrorbek Sattorov | Done |
| S1-05 | Migrate Groq LLM calls to `/api/chat` proxy & apply `firestore.rules` | Abrorbek Sattorov | Done |
| S1-06 | Complete security, privacy (GDPR/PIPA) & WCAG AA audits (`docs/audit.md`) | Abrorbek Sattorov | Done |
| S1-07 | Build interactive Landing Page (`LandingPage.tsx`) | Ulugbek Temirov (`trivonce`) | Done |
| S1-08 | Upload team reports and presentations (`resources/`) | `Uurtsaikh111` | Done |
| S1-09 | Document local setup (`README.md`, PR #7) | `mirzakhidovic-o2` | Done |
| S1-10 | Merge `3d` into `main` & complete Final Repo Checklist | Team | Done |

## Retrospective Notes
- **What went well:** Strong separation of pure game/security logic into `src/services/` enabled 300+ fast Node.js unit tests without needing a headless browser. Security audit remediation (`api/chat.js`, `firestore.rules`) resolved all critical findings before final submission.
- **What to improve:** Keep `3d` and `main` synchronized earlier in the semester and run CI (`ci.yml`) on every PR from Sprint 1.
