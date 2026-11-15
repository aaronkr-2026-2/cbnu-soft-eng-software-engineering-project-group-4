import React, { useState, useRef } from "react";
import { t, getLanguageName, getLevelName } from "../../services/i18n";
import { getStoredQualityPreference, setStoredQualityPreference } from "../../services/renderingQualityEngine";
import { useFocusTrap } from "../../hooks/useFocusTrap";
import { deleteUserAccount } from "../../services/userService";

/**
 * SettingsModal
 * Allows the user to independently switch Interface Language, Learning Language,
 * Learning Level, and 3D Graphics Rendering Quality (Auto, Low, Medium, High).
 * Applies changes immediately to the UI and persists to storage.
 */
export function SettingsModal(props) {
  if (!props.isOpen) return null;
  return <SettingsModalDialog {...props} />;
}

function SettingsModalDialog({
  onClose,
  initialInterfaceLanguage = "en",
  initialLearningLanguage = "en",
  initialLearningLevel = "beginner",
  initialQualityPreference = null,
  onSave,
  onOpenPrivacy,
  authUser,
  onAccountDeleted
}) {
  const [interfaceLanguage, setInterfaceLanguage] = useState(initialInterfaceLanguage || "en");
  const [learningLanguage, setLearningLanguage] = useState(initialLearningLanguage || "en");
  const [learningLevel, setLearningLevel] = useState(initialLearningLevel || "beginner");
  const [qualityPreference, setQualityPreference] = useState(
    initialQualityPreference || getStoredQualityPreference()
  );
  const [saving, setSaving] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState(null);
  const [feedbackType, setFeedbackType] = useState("success");

  // Account Erasure State (PRIV-03 / GDPR Art. 17)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  // A11Y-02: Accessible focus trap and focus restoration
  const dialogRef = useRef(null);
  useFocusTrap(dialogRef, true, onClose);

  const currentLang = interfaceLanguage; // UI updates immediately as user toggles

  const handleDeleteAccount = async () => {
    if (!authUser?.uid) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteUserAccount(authUser.uid, authUser);
      if (onAccountDeleted) {
        onAccountDeleted();
      } else if (typeof window !== "undefined") {
        window.location.reload();
      }
    } catch (err) {
      console.error("Account deletion failed:", err);
      setDeleteError(err.friendlyMessage || "Failed to delete account. Please try again.");
      setDeleting(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setFeedbackMsg(null);
    try {
      setStoredQualityPreference(qualityPreference);
      if (onSave) {
        await onSave({
          interfaceLanguage,
          learningLanguage,
          learningLevel,
          qualityPreference
        });
      }
      setFeedbackType("success");
      setFeedbackMsg(t("settings.savedSuccess", {}, interfaceLanguage));
      setTimeout(() => {
        onClose();
      }, 700);
    } catch (err) {
      console.error("Failed to save settings:", err);
      setFeedbackType("error");
      setFeedbackMsg(t("settings.saveError", {}, interfaceLanguage));
    } finally {
      setSaving(false);
    }
  };

  const INTERFACE_OPTIONS = [
    { id: "en", name: "English (US)", flag: "🇺🇸" },
    { id: "ko", name: "한국어 (Korean)", flag: "🇰🇷" }
  ];

  const LEARNING_OPTIONS = [
    { id: "en", name: getLanguageName("en", currentLang), flag: "🇺🇸" },
    { id: "ko", name: getLanguageName("ko", currentLang), flag: "🇰🇷" }
  ];

  const LEVEL_OPTIONS = [
    { id: "beginner", name: getLevelName("beginner", currentLang) },
    { id: "intermediate", name: getLevelName("intermediate", currentLang) },
    { id: "advanced", name: getLevelName("advanced", currentLang) }
  ];

  const QUALITY_OPTIONS = [
    { id: "auto", name: currentLang === "ko" ? "⚡ 자동 (권장)" : "⚡ Auto (Adaptive)", desc: currentLang === "ko" ? "기기 성능에 맞춤" : "Adapts to device" },
    { id: "low", name: currentLang === "ko" ? "🚀 낮음 (원활)" : "🚀 Low (Smooth)", desc: currentLang === "ko" ? "스마트폰 & 저사양용" : "For phones & laptops" },
    { id: "medium", name: currentLang === "ko" ? "⚖️ 보통 (균형)" : "⚖️ Medium (Balanced)", desc: currentLang === "ko" ? "부드러운 표준 품질" : "Standard balanced" },
    { id: "high", name: currentLang === "ko" ? "✨ 높음 (고화질)" : "✨ High (Cinematic)", desc: currentLang === "ko" ? "풀 그래픽 & 그림자" : "Full fidelity & shadows" }
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        width: "100%",
        height: "100dvh",
        background: "rgba(0, 0, 0, 0.72)",
        backdropFilter: "blur(6px)",
        WebkitBackdropFilter: "blur(6px)",
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "clamp(12px, 3vw, 20px)"
      }}
    >
      <div
        ref={dialogRef}
        tabIndex="-1"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: "460px",
          maxHeight: "90dvh",
          overflowY: "auto",
          background: "linear-gradient(180deg, #1e293b 0%, #0f172a 100%)",
          border: "1px solid rgba(255, 255, 255, 0.12)",
          borderRadius: "20px",
          padding: "24px",
          boxShadow: "0 24px 60px rgba(0, 0, 0, 0.55)",
          color: "#f8fafc",
          fontFamily: "system-ui, -apple-system, sans-serif"
        }}
      >
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
          <h2 id="settings-modal-title" style={{ margin: 0, fontSize: "20px", fontWeight: "700" }}>
            ⚙️ {t("settings.title", {}, currentLang)}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("common.close", {}, currentLang)}
            style={{
              background: "rgba(255, 255, 255, 0.08)",
              border: "none",
              color: "#94a3b8",
              fontSize: "18px",
              width: "32px",
              height: "32px",
              borderRadius: "50%",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }}
          >
            ×
          </button>
        </div>

        {/* Feedback Alert */}
        {feedbackMsg && (
          <div
            role="status"
            aria-live="polite"
            style={{
              padding: "10px 14px",
              borderRadius: "10px",
              marginBottom: "16px",
              fontSize: "13px",
              background: feedbackType === "success" ? "rgba(34, 197, 94, 0.18)" : "rgba(239, 68, 68, 0.18)",
              border: feedbackType === "success" ? "1px solid rgba(34, 197, 94, 0.4)" : "1px solid rgba(239, 68, 68, 0.4)",
              color: feedbackType === "success" ? "#86efac" : "#fca5a5"
            }}
          >
            {feedbackMsg}
          </div>
        )}

        {/* 1. Interface Language Selector */}
        <div style={{ marginBottom: "20px" }}>
          <div style={{ fontSize: "14px", fontWeight: "600", color: "#f1f5f9", marginBottom: "4px" }}>
            🌐 {t("settings.interfaceLangLabel", {}, currentLang)}
          </div>
          <div style={{ fontSize: "12px", color: "#94a3b8", marginBottom: "10px", lineHeight: 1.35 }}>
            {t("settings.interfaceLangDesc", {}, currentLang)}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
            {INTERFACE_OPTIONS.map((opt) => {
              const active = interfaceLanguage === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setInterfaceLanguage(opt.id)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    padding: "12px",
                    borderRadius: "12px",
                    border: active ? "2px solid #3b82f6" : "1px solid rgba(255, 255, 255, 0.1)",
                    background: active ? "rgba(37, 99, 235, 0.22)" : "rgba(255, 255, 255, 0.04)",
                    color: active ? "#93c5fd" : "#cbd5e1",
                    fontWeight: active ? "600" : "400",
                    fontSize: "13px",
                    cursor: "pointer",
                    transition: "all 0.15s ease"
                  }}
                >
                  <span style={{ fontSize: "20px" }}>{opt.flag}</span>
                  <span>{opt.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Learning Language Selector */}
        <div style={{ marginBottom: "20px" }}>
          <div style={{ fontSize: "14px", fontWeight: "600", color: "#f1f5f9", marginBottom: "4px" }}>
            🗣️ {t("settings.learningLangLabel", {}, currentLang)}
          </div>
          <div style={{ fontSize: "12px", color: "#94a3b8", marginBottom: "10px", lineHeight: 1.35 }}>
            {t("settings.learningLangDesc", {}, currentLang)}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
            {LEARNING_OPTIONS.map((opt) => {
              const active = learningLanguage === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setLearningLanguage(opt.id)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    padding: "12px",
                    borderRadius: "12px",
                    border: active ? "2px solid #3b82f6" : "1px solid rgba(255, 255, 255, 0.1)",
                    background: active ? "rgba(37, 99, 235, 0.22)" : "rgba(255, 255, 255, 0.04)",
                    color: active ? "#93c5fd" : "#cbd5e1",
                    fontWeight: active ? "600" : "400",
                    fontSize: "13px",
                    cursor: "pointer",
                    transition: "all 0.15s ease"
                  }}
                >
                  <span style={{ fontSize: "20px" }}>{opt.flag}</span>
                  <span>{opt.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. Learning Level Selector */}
        <div style={{ marginBottom: "20px" }}>
          <div style={{ fontSize: "14px", fontWeight: "600", color: "#f1f5f9", marginBottom: "4px" }}>
            📊 {t("settings.levelLabel", {}, currentLang)}
          </div>
          <div style={{ fontSize: "12px", color: "#94a3b8", marginBottom: "10px", lineHeight: 1.35 }}>
            {t("settings.levelDesc", {}, currentLang)}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "8px" }}>
            {LEVEL_OPTIONS.map((opt) => {
              const active = learningLevel === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setLearningLevel(opt.id)}
                  style={{
                    padding: "10px",
                    borderRadius: "10px",
                    border: active ? "2px solid #3b82f6" : "1px solid rgba(255, 255, 255, 0.1)",
                    background: active ? "rgba(37, 99, 235, 0.22)" : "rgba(255, 255, 255, 0.04)",
                    color: active ? "#93c5fd" : "#cbd5e1",
                    fontWeight: active ? "600" : "400",
                    fontSize: "12px",
                    cursor: "pointer",
                    transition: "all 0.15s ease"
                  }}
                >
                  {opt.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* 4. 3D Graphics & Rendering Performance Profile */}
        <div style={{ marginBottom: "26px" }}>
          <div style={{ fontSize: "14px", fontWeight: "600", color: "#f1f5f9", marginBottom: "4px" }}>
            🎮 {currentLang === "ko" ? "3D 그래픽 및 성능 품질" : "3D Graphics & Performance"}
          </div>
          <div style={{ fontSize: "12px", color: "#94a3b8", marginBottom: "10px", lineHeight: 1.35 }}>
            {currentLang === "ko"
              ? "기기 성능에 맞게 렌더링 해상도와 그림자 설정을 조정합니다."
              : "Adjust resolution and shadows for smooth 60 FPS on your hardware."}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
            {QUALITY_OPTIONS.map((opt) => {
              const active = qualityPreference === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setQualityPreference(opt.id)}
                  style={{
                    padding: "10px",
                    borderRadius: "10px",
                    textAlign: "left",
                    border: active ? "2px solid #3b82f6" : "1px solid rgba(255, 255, 255, 0.1)",
                    background: active ? "rgba(37, 99, 235, 0.22)" : "rgba(255, 255, 255, 0.04)",
                    color: active ? "#93c5fd" : "#cbd5e1",
                    cursor: "pointer",
                    transition: "all 0.15s ease"
                  }}
                >
                  <div style={{ fontWeight: active ? "600" : "500", fontSize: "12px" }}>
                    {opt.name}
                  </div>
                  <div style={{ fontSize: "10px", color: active ? "#bfdbfe" : "#64748b", marginTop: "2px" }}>
                    {opt.desc}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Privacy & AI Processing Disclosure */}
        <div
          style={{
            padding: "12px 14px",
            background: "rgba(15, 23, 42, 0.6)",
            border: "1px solid rgba(255, 255, 255, 0.08)",
            borderRadius: "12px",
            fontSize: "11px",
            color: "#94a3b8",
            lineHeight: 1.4,
            display: "flex",
            flexDirection: "column",
            gap: "6px"
          }}
        >
          <div style={{ fontWeight: 600, color: "#cbd5e1", display: "flex", alignItems: "center", gap: "6px" }}>
            <span>🔒</span>
            <span>{currentLang === "ko" ? "개인정보 보호 및 AI 처리 안내" : "Privacy & AI Processing Notice"}</span>
          </div>
          <div>
            {currentLang === "ko"
              ? "학습자의 음성 대화 텍스트는 상황별 NPC 대화 및 미션 평가를 위해 안전한 백엔드 프록시(/api/chat)를 거쳐 Groq Cloud AI로 전송됩니다. API 키는 브라우저에 노출되지 않으며, 서버에서만 안전하게 관리됩니다."
              : "Spoken dialogue transcripts are securely processed via our backend proxy (/api/chat) by Groq Cloud AI for NPC dialogue and mission evaluation. No API secrets are exposed to or stored in your browser."}
          </div>
          <div style={{ paddingTop: "2px" }}>
            <button
              type="button"
              onClick={() => {
                if (onOpenPrivacy) {
                  onOpenPrivacy();
                } else if (typeof window !== "undefined") {
                  window.location.href = "/privacy";
                }
              }}
              style={{
                background: "none",
                border: "none",
                color: "#60a5fa",
                textDecoration: "underline",
                fontSize: "11px",
                padding: 0,
                cursor: "pointer"
              }}
            >
              📄 {currentLang === "ko" ? "전체 개인정보 처리방침 보기 (/privacy)" : "Read Full Privacy Policy (/privacy)"}
            </button>
          </div>
        </div>

        {/* GDPR Article 17 / Korea PIPA: Account Erasure Section */}
        {authUser?.uid && (
          <div
            style={{
              padding: "12px 14px",
              background: "rgba(239, 68, 68, 0.08)",
              border: "1px solid rgba(239, 68, 68, 0.25)",
              borderRadius: "12px",
              fontSize: "11px"
            }}
          >
            <div style={{ fontWeight: 600, color: "#fca5a5", marginBottom: "4px", display: "flex", alignItems: "center", gap: "6px" }}>
              <span>⚠️</span>
              <span>{currentLang === "ko" ? "계정 및 학습 데이터 영구 삭제" : "Permanent Account & Data Erasure"}</span>
            </div>
            <div style={{ color: "#cbd5e1", fontSize: "11px", marginBottom: "8px" }}>
              {currentLang === "ko"
                ? "GDPR 제17조(잊힐 권리) 및 개인정보 보호법에 따라, 언제든지 자신의 모든 학습 기록(XP, 미션 내역, 스트릭) 및 계정을 영구 삭제할 수 있습니다."
                : "Under GDPR Article 17 (Right to Erasure) and Korea PIPA, you may permanently erase your user profile, XP, and mission history at any time."}
            </div>

            {!showDeleteConfirm ? (
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(true)}
                style={{
                  padding: "6px 12px",
                  borderRadius: "8px",
                  border: "1px solid rgba(239, 68, 68, 0.5)",
                  background: "rgba(239, 68, 68, 0.15)",
                  color: "#fca5a5",
                  fontSize: "11px",
                  fontWeight: 600,
                  cursor: "pointer"
                }}
              >
                🗑️ {currentLang === "ko" ? "내 모든 데이터 영구 삭제 요청" : "Request Permanent Account Deletion"}
              </button>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <div style={{ color: "#ef4444", fontWeight: 600, fontSize: "11px" }}>
                  {currentLang === "ko"
                    ? "정말로 모든 데이터를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다."
                    : "Are you sure? This will irreversibly erase all your progress and cannot be undone."}
                </div>
                {deleteError && (
                  <div style={{ color: "#f87171", fontSize: "11px" }}>{deleteError}</div>
                )}
                <div style={{ display: "flex", gap: "8px" }}>
                  <button
                    type="button"
                    onClick={handleDeleteAccount}
                    disabled={deleting}
                    style={{
                      padding: "5px 12px",
                      borderRadius: "6px",
                      border: "none",
                      background: "#dc2626",
                      color: "#fff",
                      fontSize: "11px",
                      fontWeight: 600,
                      cursor: deleting ? "not-allowed" : "pointer"
                    }}
                  >
                    {deleting
                      ? (currentLang === "ko" ? "삭제 중..." : "Deleting...")
                      : (currentLang === "ko" ? "예, 영구 삭제합니다" : "Yes, permanently delete")}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowDeleteConfirm(false);
                      setDeleteError(null);
                    }}
                    disabled={deleting}
                    style={{
                      padding: "5px 10px",
                      borderRadius: "6px",
                      border: "1px solid rgba(255, 255, 255, 0.2)",
                      background: "rgba(255, 255, 255, 0.08)",
                      color: "#cbd5e1",
                      fontSize: "11px",
                      cursor: deleting ? "not-allowed" : "pointer"
                    }}
                  >
                    {currentLang === "ko" ? "취소" : "Cancel"}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Actions */}
        <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end" }}>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            style={{
              padding: "10px 18px",
              borderRadius: "10px",
              border: "1px solid rgba(255, 255, 255, 0.15)",
              background: "rgba(255, 255, 255, 0.06)",
              color: "#cbd5e1",
              fontSize: "13px",
              fontWeight: "600",
              cursor: saving ? "not-allowed" : "pointer"
            }}
          >
            {t("common.cancel", {}, currentLang)}
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            style={{
              padding: "10px 22px",
              borderRadius: "10px",
              border: "none",
              background: "#2563eb",
              color: "#fff",
              fontSize: "13px",
              fontWeight: "600",
              cursor: saving ? "not-allowed" : "pointer",
              boxShadow: "0 4px 14px rgba(37, 99, 235, 0.35)",
              opacity: saving ? 0.7 : 1,
              transition: "all 0.15s ease"
            }}
          >
            {saving ? t("common.saving", {}, currentLang) : t("settings.saveChangesBtn", {}, currentLang)}
          </button>
        </div>
      </div>
    </div>
  );
}
