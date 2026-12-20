# User Stories

## Epic 1: Authentication, Onboarding & Cloud Persistence (Firebase)

1. **Register and Verify Account**
   - *As a* student,
   - *I want to* register with Email/Password (with verification) or Google Sign-In via Firebase Authentication,
   - *So that* my profile and learning progress are securely saved to my personal account.

2. **Configure Learning Language & CEFR Level**
   - *As a* learner,
   - *I want to* choose my interface language (`en`, `ko`, `uz`, `es`), target learning language, and proficiency level during onboarding,
   - *So that* NPC dialogues, hints, and evaluations match my level.

3. **View Progress & Delete Account (GDPR / PIPA)**
   - *As a* privacy-conscious user,
   - *I want to* view my XP, streaks, and mission history in `ProgressPanelModal` and permanently erase my Firestore data and Firebase Auth account from `SettingsModal`,
   - *So that* I maintain full control over my personal data.

## Epic 2: 3D Village Exploration & AI NPC Missions

4. **Explore the 3D Village on Desktop or Mobile**
   - *As a* player,
   - *I want to* walk through the 3D village using WASD/Arrow keys + Q/E camera orbit on desktop or the virtual joystick on mobile,
   - *So that* I can visit different neighborhood buildings naturally.

5. **Converse with AI NPCs by Voice or Text**
   - *As a* language learner,
   - *I want to* speak into my microphone (Web Speech API) or type messages to NPCs (like the Café barista or Shop seller) and hear natural TTS responses,
   - *So that* I can practice real-world listening and speaking skills.

6. **Complete Missions & Earn Evaluated Feedback**
   - *As a* learner,
   - *I want* my completed conversations and collected shop items (`inventoryLogic`) to be evaluated by the AI examiner and saved atomically in Firestore (`missionHistory`),
   - *So that* I receive a score, constructive feedback, XP, and achievements without duplicate awards.

## Epic 3: Public Landing Page & Developer Experience

7. **Preview Lingo Village on the Landing Page**
   - *As a* first-time visitor,
   - *I want to* try an interactive café preview and read about features, pricing, and the team on `LandingPage`,
   - *So that* I understand what Lingo Village offers before entering the 3D app.
