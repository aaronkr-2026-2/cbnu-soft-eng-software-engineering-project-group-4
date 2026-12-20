# ADR 0003: Use Firebase Authentication and Cloud Firestore as Backend

## Status
Accepted

## Context
Lingo Village needs user registration/login (Email/Password + Google OAuth), persistent language/CEFR settings, XP/streak tracking, and immutable mission history without building and operating a custom auth server and SQL database from scratch.

## Decision
Use **Firebase (`firebase@^13.0.0`)** for backend services:
- **Firebase Authentication** (`src/services/auth.js`) for Email/Password verification, Google Sign-In, and password resets.
- **Cloud Firestore** (`src/services/userService.js`, `src/services/progressService.js`) with transactional updates on `/users/{uid}` and `/users/{uid}/missionHistory/{attemptId}`, enforced by version-controlled `firestore.rules`.

## Consequences
- **Positive:** Real-time authentication, atomic transactions preventing duplicate XP/streak awards, strict owner-only database rules (`request.auth.uid == userId`), and straightforward GDPR/PIPA account erasure (`deleteUserAccount`).
- **Negative:** Client queries must respect Firestore security rules and avoid unauthenticated or dev-mock writes (`isDevMockUser` guards).
