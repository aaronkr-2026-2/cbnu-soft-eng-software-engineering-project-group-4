# Microservices

Lingo Village uses a **Serverless + Backend-as-a-Service (BaaS)** architecture rather than custom microservices. Authentication, user profiles, and mission progress are managed by **Firebase (Auth + Cloud Firestore)**, while AI NPC dialogue and evaluation are routed through a single lightweight **Vercel Serverless Function** (`api/chat.js`) to **Groq Cloud API**. Splitting this into separate containerized microservices would add unnecessary DevOps, latency, and maintenance overhead for a student capstone project without providing scaling benefits at our current load.
