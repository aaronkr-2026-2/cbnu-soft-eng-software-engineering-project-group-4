import React, { useState, useEffect } from "react";

/**
 * PrivacyPolicyView
 * Accessible, responsive, bilingual (EN/KO) Privacy Policy & Data Processing Notice.
 * Accessible directly at `/privacy` or via `#privacy` modal/view.
 *
 * Requirements satisfied:
 * - PRIV-01: Plain-language 5-line privacy summary.
 * - PRIV-02: Third-party AI data flow disclosure (Groq proxy, Web Speech API, Firebase).
 * - PRIV-03: GDPR (Articles 12-21) and Korea PIPA compliance + data erasure rights.
 * - PRIV-04: 12-month data retention schedule.
 * - A11Y: WCAG 2.1 AA compliance (semantic tags, high contrast, keyboard navigable).
 */
export function PrivacyPolicyView({ onClose, initialLang = "en" }) {
  const [lang, setLang] = useState(initialLang);

  useEffect(() => {
    // Scroll to top when view is mounted
    if (typeof window !== "undefined") {
      window.scrollTo(0, 0);
    }
  }, []);

  const handleBack = () => {
    if (onClose) {
      onClose();
    } else if (typeof window !== "undefined") {
      if (window.history.length > 1) {
        window.history.back();
      } else {
        window.location.href = "/";
      }
    }
  };

  const isKo = lang === "ko";

  return (
    <div
      style={{
        minHeight: "100dvh",
        backgroundColor: "#0a0f1d",
        color: "#f1f5f9",
        fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        lineHeight: 1.6,
        padding: "clamp(16px, 4vw, 36px) clamp(16px, 6vw, 48px)",
        boxSizing: "border-box"
      }}
    >
      <div
        style={{
          maxWidth: "880px",
          margin: "0 auto",
          background: "#131b2e",
          border: "1px solid rgba(255, 255, 255, 0.12)",
          borderRadius: "18px",
          padding: "clamp(20px, 4vw, 40px)",
          boxShadow: "0 20px 50px rgba(0, 0, 0, 0.6)"
        }}
      >
        {/* Navigation Bar */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "12px",
            borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
            paddingBottom: "16px",
            marginBottom: "28px"
          }}
        >
          <button
            type="button"
            onClick={handleBack}
            aria-label={isKo ? "마을로 돌아가기" : "Back to Village"}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              padding: "9px 16px",
              backgroundColor: "rgba(59, 130, 246, 0.15)",
              color: "#60a5fa",
              border: "1px solid rgba(59, 130, 246, 0.35)",
              borderRadius: "10px",
              fontSize: "14px",
              fontWeight: 600,
              cursor: "pointer",
              transition: "all 0.2s ease"
            }}
          >
            ← {isKo ? "마을로 돌아가기" : "Back to Village"}
          </button>

          {/* Language Switcher */}
          <div style={{ display: "flex", gap: "6px" }} role="group" aria-label="Language selection">
            <button
              type="button"
              onClick={() => setLang("en")}
              aria-pressed={!isKo}
              style={{
                padding: "6px 14px",
                borderRadius: "8px",
                fontSize: "13px",
                fontWeight: 600,
                border: !isKo ? "1px solid #3b82f6" : "1px solid rgba(255, 255, 255, 0.15)",
                backgroundColor: !isKo ? "#2563eb" : "rgba(255, 255, 255, 0.05)",
                color: "#ffffff",
                cursor: "pointer"
              }}
            >
              🇺🇸 English
            </button>
            <button
              type="button"
              onClick={() => setLang("ko")}
              aria-pressed={isKo}
              style={{
                padding: "6px 14px",
                borderRadius: "8px",
                fontSize: "13px",
                fontWeight: 600,
                border: isKo ? "1px solid #3b82f6" : "1px solid rgba(255, 255, 255, 0.15)",
                backgroundColor: isKo ? "#2563eb" : "rgba(255, 255, 255, 0.05)",
                color: "#ffffff",
                cursor: "pointer"
              }}
            >
              🇰🇷 한국어
            </button>
          </div>
        </div>

        {/* Title & Metadata */}
        <header style={{ marginBottom: "28px" }}>
          <h1
            style={{
              fontSize: "clamp(22px, 3.5vw, 32px)",
              fontWeight: 800,
              color: "#ffffff",
              margin: "0 0 8px 0"
            }}
          >
            {isKo ? "AI Language Village 개인정보 처리방침" : "AI Language Village Privacy Policy"}
          </h1>
          <p style={{ fontSize: "13px", color: "#94a3b8", margin: 0 }}>
            {isKo
              ? "최종 수정일: 2026년 11월 14일 | 법률 기준: 대한민국 개인정보 보호법(PIPA) 및 EU GDPR (Articles 12-21)"
              : "Last Updated: November 14, 2026 | Legal Standard: Korea PIPA & EU GDPR (Articles 12-21)"}
          </p>
        </header>

        {/* 1. Five-Line Privacy Summary (PRIV-01) */}
        <section
          aria-labelledby="summary-heading"
          style={{
            backgroundColor: "rgba(37, 99, 235, 0.12)",
            border: "1px solid rgba(59, 130, 246, 0.35)",
            borderRadius: "14px",
            padding: "20px 24px",
            marginBottom: "32px"
          }}
        >
          <h2
            id="summary-heading"
            style={{
              fontSize: "17px",
              fontWeight: 700,
              color: "#93c5fd",
              marginTop: 0,
              marginBottom: "12px",
              display: "flex",
              alignItems: "center",
              gap: "8px"
            }}
          >
            <span>📋</span>
            <span>{isKo ? "핵심 5줄 요약 (5-Line Privacy Summary)" : "5-Line Privacy Summary"}</span>
          </h2>
          <ul
            style={{
              margin: 0,
              paddingLeft: "20px",
              fontSize: "14px",
              color: "#e2e8f0",
              display: "flex",
              flexDirection: "column",
              gap: "8px"
            }}
          >
            <li>
              <strong>{isKo ? "수집 정보: " : "Information Collected: "}</strong>
              {isKo
                ? "사용자 계정 식별자(이메일, 표시 이름) 및 게임 학습 통계(XP, 미션 점수, 연속 학습일, 언어 설정)만을 수집합니다."
                : "We only collect account identifiers (email, display name) and learning progress metrics (XP, mission scores, streaks, language preferences)."}
            </li>
            <li>
              <strong>{isKo ? "음성 인식 처리: " : "Speech Recognition: "}</strong>
              {isKo
                ? "음성은 기기의 웹 브라우저(Web Speech API) 내에서 로컬 텍스트로 변환되며, 원본 오디오 파일은 절대 녹음되거나 서버에 저장되지 않습니다."
                : "Speech is converted to text locally via your browser's Web Speech API; raw audio recordings are never recorded, transmitted, or stored on our servers."}
            </li>
            <li>
              <strong>{isKo ? "AI 대화 처리 보안: " : "AI Dialogue Security: "}</strong>
              {isKo
                ? "NPC 대화 텍스트는 안전한 서버리스 프록시(/api/chat)를 통해 Groq Cloud AI로 전송되며, 브라우저에는 API 비밀 키가 노출되지 않습니다. 대화 데이터는 모델 학습에 사용되지 않습니다."
                : "NPC dialogue transcripts are securely processed via a serverless proxy (/api/chat) to Groq Cloud AI without exposing secrets in client bundles, and messages are not used to train foundation models."}
            </li>
            <li>
              <strong>{isKo ? "데이터 보관 기간: " : "Data Retention: "}</strong>
              {isKo
                ? "학습 기록은 마지막 로그인 시점으로부터 최대 12개월 동안 보관되며, 사용자 탈퇴 또는 삭제 요청 시 즉시 완전 영구 파기됩니다."
                : "Learning progress is retained for up to 12 months after your last active session, or permanently erased immediately upon your deletion request."}
            </li>
            <li>
              <strong>{isKo ? "학습자 권리 보장: " : "Your Rights: "}</strong>
              {isKo
                ? "언제든지 설정 메뉴(Settings)에서 '계정 및 학습 기록 삭제' 버튼을 눌러 자신의 모든 개인정보를 즉시 영구 삭제할 수 있습니다 (잊힐 권한)."
                : "You have full control to inspect, export, or permanently erase your profile and mission history at any time directly in Settings (Right to be Forgotten)."}
            </li>
          </ul>
        </section>

        {/* 2. Third-Party AI & Infrastructure Data Flow (PRIV-02) */}
        <section aria-labelledby="dataflow-heading" style={{ marginBottom: "32px" }}>
          <h2
            id="dataflow-heading"
            style={{ fontSize: "20px", fontWeight: 700, color: "#ffffff", borderBottom: "1px solid rgba(255, 255, 255, 0.1)", paddingBottom: "8px", marginBottom: "16px" }}
          >
            {isKo ? "1. 제3자 AI 및 인프라 데이터 흐름 (Data Flow)" : "1. Third-Party AI & Infrastructure Data Flow"}
          </h2>
          <p style={{ fontSize: "14px", color: "#cbd5e1" }}>
            {isKo
              ? "AI Language Village는 사용자에게 몰입형 언어 학습 경험을 제공하기 위해 다음과 같은 검증된 인프라 및 서드파티 서비스를 활용합니다:"
              : "AI Language Village utilizes verified cloud infrastructure and third-party AI services to deliver immersive language practice:"}
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: "16px", marginTop: "16px" }}>
            {/* Groq Cloud */}
            <div
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.03)",
                border: "1px solid rgba(255, 255, 255, 0.08)",
                borderRadius: "12px",
                padding: "16px 20px"
              }}
            >
              <h3 style={{ margin: "0 0 8px 0", fontSize: "16px", color: "#60a5fa" }}>
                🤖 Groq Cloud AI (Llama 3.3 70B Versatile)
              </h3>
              <p style={{ margin: 0, fontSize: "13px", color: "#cbd5e1" }}>
                {isKo
                  ? "사용자가 NPC에게 입력한 텍스트 및 미션 상황 프롬프트는 Vercel 서버리스 프록시(/api/chat)를 통해 전송됩니다. 프록시는 서버 전용 GROQ_API_KEY를 사용하여 Groq API와 안전하게 통신하며, 클라이언트 번들에 비밀 키를 노출하지 않습니다. Groq는 상업적 모델 학습 목적으로 사용자 입력 프롬프트를 영구 저장하거나 사용하지 않습니다."
                  : "Player dialogue text and mission scenarios are routed through our serverless function (/api/chat). The backend proxy attaches a confidential server-side GROQ_API_KEY, preventing credential exposure to client bundles. Dialogue payloads are processed ephemerally and are not used to re-train AI models."}
              </p>
            </div>

            {/* Web Speech API */}
            <div
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.03)",
                border: "1px solid rgba(255, 255, 255, 0.08)",
                borderRadius: "12px",
                padding: "16px 20px"
              }}
            >
              <h3 style={{ margin: "0 0 8px 0", fontSize: "16px", color: "#34d399" }}>
                🎙️ Web Speech API (Browser Speech-to-Text Platform)
              </h3>
              <p style={{ margin: 0, fontSize: "13px", color: "#cbd5e1" }}>
                {isKo
                  ? "마이크 음성 입력은 사용자의 웹 브라우저 내장 음성인식 플랫폼(Google Chrome 또는 Apple Safari/iOS Speech Services)을 통해 텍스트로 변환됩니다. AI Language Village 애플리케이션 및 백엔드 서버는 원본 음성 오디오를 수신, 저장, 또는 녹음하지 않으며, 브라우저가 생성한 텍스트 문자열만을 NPC 대화 입력으로 수신합니다. 권한은 브라우저 설정에서 언제든 해제 가능합니다."
                  : "Voice input is recognized and transcribed into text by the user's host browser engine (e.g. Google Speech Services on Chrome or Apple Speech on Safari/iOS), governed by browser platform privacy policies. AI Language Village application code and servers receive only the resulting text transcript and never capture, record, or store raw voice audio or biometric voiceprints."}
              </p>
            </div>

            {/* Firebase */}
            <div
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.03)",
                border: "1px solid rgba(255, 255, 255, 0.08)",
                borderRadius: "12px",
                padding: "16px 20px"
              }}
            >
              <h3 style={{ margin: "0 0 8px 0", fontSize: "16px", color: "#fbbf24" }}>
                🔥 Google Firebase (Authentication & Cloud Firestore)
              </h3>
              <p style={{ margin: 0, fontSize: "13px", color: "#cbd5e1" }}>
                {isKo
                  ? "계정 인증과 학습 진행 데이터는 Firebase에 저장됩니다. Firestore 보안 규칙(firestore.rules)에 따라 각 학습자는 자신의 문서(/users/{userId}) 및 미션 기록 하위 컬렉션에 대해서만 읽기/쓰기가 허용되며, 다른 사용자의 데이터에는 절대 접근할 수 없습니다."
                  : "Authentication tokens and gamified learning metrics are stored in Google Cloud Firebase. Document-level Firestore security rules enforce strict owner isolation (/users/{userId}), guaranteeing that players can only access and modify their own records."}
              </p>
            </div>
          </div>
        </section>

        {/* 3. Legal Compliance: GDPR & Korea PIPA (PRIV-03) */}
        <section aria-labelledby="legal-heading" style={{ marginBottom: "32px" }}>
          <h2
            id="legal-heading"
            style={{ fontSize: "20px", fontWeight: 700, color: "#ffffff", borderBottom: "1px solid rgba(255, 255, 255, 0.1)", paddingBottom: "8px", marginBottom: "16px" }}
          >
            {isKo ? "2. 법적 준수: 대한민국 PIPA 및 EU GDPR (User Rights)" : "2. Legal Compliance: Korea PIPA & EU GDPR"}
          </h2>
          <p style={{ fontSize: "14px", color: "#cbd5e1" }}>
            {isKo
              ? "본 서비스는 대한민국 개인정보 보호법(PIPA) 및 유럽연합 일반 데이터 보호 규정(GDPR Articles 12-21)에 규정된 정보주체의 권리를 전적으로 존중합니다:"
              : "AI Language Village upholds all data subject rights under the Korean Personal Information Protection Act (PIPA) and EU General Data Protection Regulation (GDPR Articles 12-21):"}
          </p>

          <ul
            style={{
              paddingLeft: "20px",
              fontSize: "13.5px",
              color: "#cbd5e1",
              display: "flex",
              flexDirection: "column",
              gap: "8px",
              marginTop: "12px"
            }}
          >
            <li>
              <strong>{isKo ? "열람 및 접근권 (Right of Access - GDPR Art. 15 / PIPA 제35조): " : "Right of Access (GDPR Art. 15 / PIPA Art. 35): "}</strong>
              {isKo
                ? "학습자는 프로필 및 진행상황 패널(Progress Modal)에서 자신의 누적 XP, 미션 점수, 연속 학습일 등 저장된 모든 정보를 실시간으로 열람할 수 있습니다."
                : "Users can inspect their entire stored profile, mission history, XP, and streak in real time via the Progress modal."}
            </li>
            <li>
              <strong>{isKo ? "정정 및 수정권 (Right to Rectification - GDPR Art. 16 / PIPA 제36조): " : "Right to Rectification (GDPR Art. 16 / PIPA Art. 36): "}</strong>
              {isKo
                ? "설정(Settings) 메뉴에서 학습 언어, 난이도 레벨, 인터페이스 언어 및 표시 이름을 언제든지 자유롭게 변경할 수 있습니다."
                : "Language preferences, difficulty level, and user settings can be updated at any time in the Settings menu."}
            </li>
            <li>
              <strong>{isKo ? "삭제권 / 잊힐 권한 (Right to Erasure - GDPR Art. 17 / PIPA 제37조): " : "Right to Erasure / Forgotten (GDPR Art. 17 / PIPA Art. 37): "}</strong>
              {isKo
                ? "설정(Settings) 메뉴 하단의 '계정 및 학습 데이터 영구 삭제' 기능을 클릭하면 Firestore 데이터베이스의 모든 사용자 기록 및 로컬 캐시가 즉시 영구 삭제됩니다. (Firebase 보안 요건상 로그인 세션이 만료된 경우 안전하게 중단되며 재인증 후 삭제가 진행됩니다)."
                : "Users can exercise immediate account and progress erasure via the 'Delete Account & Data' button in Settings, permanently deleting Firestore documents and local storage. Note: Under Firebase Authentication security policies, account deletion requires a recent sign-in; if your session has expired, deletion safely pauses to prevent orphaned credentials and prompts you to sign in again."}
            </li>
            <li>
              <strong>{isKo ? "처리 제한 및 동의 철회권 (Right to Restriction & Consent Withdrawal): " : "Right to Restriction & Consent Withdrawal: "}</strong>
              {isKo
                ? "회원 로그아웃 또는 브라우저 마이크 권한 차단을 통해 언제든지 데이터 처리를 중단하고 동의를 철회할 수 있습니다."
                : "You may withdraw consent at any time by signing out or revoking browser microphone permissions."}
            </li>
          </ul>
        </section>

        {/* 4. Data Retention Schedule (PRIV-04) */}
        <section aria-labelledby="retention-heading" style={{ marginBottom: "32px" }}>
          <h2
            id="retention-heading"
            style={{ fontSize: "20px", fontWeight: 700, color: "#ffffff", borderBottom: "1px solid rgba(255, 255, 255, 0.1)", paddingBottom: "8px", marginBottom: "16px" }}
          >
            {isKo ? "3. 데이터 보유 및 파기 일정 (Retention Schedule)" : "3. Data Retention Schedule"}
          </h2>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: "13px",
              marginTop: "12px",
              color: "#cbd5e1"
            }}
          >
            <thead>
              <tr style={{ backgroundColor: "rgba(255, 255, 255, 0.05)", textAlign: "left" }}>
                <th style={{ padding: "10px 12px", border: "1px solid rgba(255, 255, 255, 0.1)" }}>
                  {isKo ? "데이터 항목" : "Data Category"}
                </th>
                <th style={{ padding: "10px 12px", border: "1px solid rgba(255, 255, 255, 0.1)" }}>
                  {isKo ? "보관 목적" : "Purpose"}
                </th>
                <th style={{ padding: "10px 12px", border: "1px solid rgba(255, 255, 255, 0.1)" }}>
                  {isKo ? "보유 기간" : "Retention Period"}
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ padding: "10px 12px", border: "1px solid rgba(255, 255, 255, 0.08)" }}>
                  {isKo ? "계정 프로필 (이메일, UID)" : "Account Profile (Email, UID)"}
                </td>
                <td style={{ padding: "10px 12px", border: "1px solid rgba(255, 255, 255, 0.08)" }}>
                  {isKo ? "로그인 인증 및 세션 유지" : "Authentication & session management"}
                </td>
                <td style={{ padding: "10px 12px", border: "1px solid rgba(255, 255, 255, 0.08)" }}>
                  {isKo ? "탈퇴 시 즉시 파기 (미접속 시 12개월)" : "Immediate upon deletion (max 12 months inactivity)"}
                </td>
              </tr>
              <tr>
                <td style={{ padding: "10px 12px", border: "1px solid rgba(255, 255, 255, 0.08)" }}>
                  {isKo ? "학습 진행 통계 (XP, 미션, 스트릭)" : "Learning Progress (XP, Missions, Streaks)"}
                </td>
                <td style={{ padding: "10px 12px", border: "1px solid rgba(255, 255, 255, 0.08)" }}>
                  {isKo ? "학습 연속성 및 성취도 시각화" : "Learning continuity & achievement metrics"}
                </td>
                <td style={{ padding: "10px 12px", border: "1px solid rgba(255, 255, 255, 0.08)" }}>
                  {isKo ? "탈퇴 시 즉시 파기 (미접속 시 12개월)" : "Immediate upon deletion (max 12 months inactivity)"}
                </td>
              </tr>
              <tr>
                <td style={{ padding: "10px 12px", border: "1px solid rgba(255, 255, 255, 0.08)" }}>
                  {isKo ? "AI 대화 임시 페이로드" : "AI Dialogue Ephemeral Payload"}
                </td>
                <td style={{ padding: "10px 12px", border: "1px solid rgba(255, 255, 255, 0.08)" }}>
                  {isKo ? "NPC 실시간 대화 응답 생성" : "Real-time conversational NPC response"}
                </td>
                <td style={{ padding: "10px 12px", border: "1px solid rgba(255, 255, 255, 0.08)" }}>
                  {isKo ? "영구 보관 안 함 (서버 메모리 즉시 소멸)" : "Zero persistent retention (ephemeral in-flight only)"}
                </td>
              </tr>
              <tr>
                <td style={{ padding: "10px 12px", border: "1px solid rgba(255, 255, 255, 0.08)" }}>
                  {isKo ? "음성 오디오 데이터" : "Voice Audio Data"}
                </td>
                <td style={{ padding: "10px 12px", border: "1px solid rgba(255, 255, 255, 0.08)" }}>
                  {isKo ? "해당 없음 (수집하지 않음)" : "Not Applicable (Never captured)"}
                </td>
                <td style={{ padding: "10px 12px", border: "1px solid rgba(255, 255, 255, 0.08)" }}>
                  {isKo ? "0초 (원천 미수집)" : "0 seconds (Never stored or received)"}
                </td>
              </tr>
            </tbody>
          </table>
          <p style={{ fontSize: "12px", color: "#94a3b8", marginTop: "12px", fontStyle: "italic" }}>
            {isKo
              ? "* 안내: 12개월 보관 정책은 관리적 데이터 수명주기 기준입니다. 즉시 영구 삭제는 설정 메뉴를 통해 사용자가 직접 실행할 수 있으며, 12개월 이상 미접속 계정에 대한 자동 백그라운드 파기는 클라우드 서버리스 스케줄러를 통해 관리됩니다."
              : "* Note: The 12-month retention policy represents our formal administrative lifecycle commitment. Immediate permanent erasure is directly executable by users in Settings; automated background purging of dormant accounts (>12 months) is managed via cloud scheduled tasks."}
          </p>
        </section>

        {/* 5. Contact & Capstone Project Info */}
        <section aria-labelledby="contact-heading" style={{ borderTop: "1px solid rgba(255, 255, 255, 0.1)", paddingTop: "20px" }}>
          <h2 id="contact-heading" style={{ fontSize: "17px", fontWeight: 700, color: "#ffffff", marginBottom: "8px" }}>
            {isKo ? "4. 개인정보 보호 담당 및 프로젝트 문의" : "4. Contact & Project Governance"}
          </h2>
          <p style={{ fontSize: "13px", color: "#94a3b8", margin: "0 0 16px 0" }}>
            {isKo
              ? "충북대학교 소프트웨어학부 캡스톤 디자인 Group 4 (AI Language Village Team)"
              : "Chungbuk National University, Department of Computer Science & Engineering, Capstone Group 4."}
          </p>
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={handleBack}
              style={{
                padding: "10px 20px",
                backgroundColor: "#2563eb",
                color: "#ffffff",
                border: "none",
                borderRadius: "10px",
                fontSize: "14px",
                fontWeight: 600,
                cursor: "pointer",
                boxShadow: "0 4px 14px rgba(37, 99, 235, 0.35)"
              }}
            >
              {isKo ? "확인 및 마을로 복귀" : "Acknowledge & Return to Village"}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

export default PrivacyPolicyView;

