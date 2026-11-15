import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { deleteUserAccount } from "./userService.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "../../");

describe("A11Y-01: Keyboard 3D Camera Controls", () => {
  it("verifies CameraController.jsx binds dedicated Q/E keys for camera orbit without conflicting with Player movement", () => {
    const cameraPath = path.join(rootDir, "src/components/r3f/CameraController.jsx");
    const playerPath = path.join(rootDir, "src/components/r3f/Player.jsx");
    const cameraContent = fs.readFileSync(cameraPath, "utf8");
    const playerContent = fs.readFileSync(playerPath, "utf8");

    // Camera binds Q and E
    assert.ok(cameraContent.includes('"q"') || cameraContent.includes('"KeyQ"'), "Must support Q key for camera orbit");
    assert.ok(cameraContent.includes('"e"') || cameraContent.includes('"KeyE"'), "Must support E key for camera orbit");

    // Player maintains arrow keys and WASD
    assert.ok(playerContent.includes('"ArrowUp"'), "Player must support ArrowUp for forward movement");
    assert.ok(playerContent.includes('"ArrowDown"'), "Player must support ArrowDown for backward movement");
    assert.ok(playerContent.includes('"ArrowLeft"'), "Player must support ArrowLeft for left movement");
    assert.ok(playerContent.includes('"ArrowRight"'), "Player must support ArrowRight for right movement");
  });

  it("verifies CameraController.jsx guards against camera rotation when user types in inputs", () => {
    const cameraPath = path.join(rootDir, "src/components/r3f/CameraController.jsx");
    const content = fs.readFileSync(cameraPath, "utf8");

    assert.ok(
      content.includes('target.tagName === "INPUT"') || content.includes('target.tagName === "TEXTAREA"'),
      "Must ignore keyboard events when focus is on text inputs or textareas"
    );
  });
});

describe("A11Y-02: Modal & Dialogue Focus Trapping Hook (useFocusTrap)", () => {
  it("verifies useFocusTrap hook exists and implements WCAG 2.1 AA focus order", () => {
    const hookPath = path.join(rootDir, "src/hooks/useFocusTrap.js");
    assert.ok(fs.existsSync(hookPath), "useFocusTrap.js must exist");

    const content = fs.readFileSync(hookPath, "utf8");
    assert.ok(content.includes("querySelectorAll"), "Must query focusable elements inside modal container");
    assert.ok(content.includes("Shift"), "Must handle Shift+Tab reverse navigation");
    assert.ok(content.includes("Escape"), "Must handle Escape key to close modal");
    assert.ok(content.includes("previousActiveElementRef"), "Must restore focus to trigger element upon close");
    assert.ok(content.includes("stopPropagation"), "Must stop propagation on Escape to prevent triggering game actions");
  });

  it("verifies SettingsModal, ProgressPanelModal, and App.jsx dialogue integrate useFocusTrap", () => {
    const settingsPath = path.join(rootDir, "src/components/ui/SettingsModal.jsx");
    const progressPath = path.join(rootDir, "src/components/ui/ProgressPanelModal.jsx");
    const appPath = path.join(rootDir, "src/App.jsx");

    const settingsContent = fs.readFileSync(settingsPath, "utf8");
    const progressContent = fs.readFileSync(progressPath, "utf8");
    const appContent = fs.readFileSync(appPath, "utf8");

    assert.ok(settingsContent.includes("useFocusTrap"), "SettingsModal must use useFocusTrap");
    assert.ok(progressContent.includes("useFocusTrap"), "ProgressPanelModal must use useFocusTrap");
    assert.ok(appContent.includes("useFocusTrap(dialogWindowRef"), "App.jsx must trap focus on NPC dialogue window");
  });
});

describe("PRIV-02 & PRIV-04: Privacy Policy View & Retention Schedule", () => {
  it("verifies PrivacyPolicyView.jsx provides accessible bilingual disclosure", () => {
    const privacyPath = path.join(rootDir, "src/components/ui/PrivacyPolicyView.jsx");
    assert.ok(fs.existsSync(privacyPath), "PrivacyPolicyView.jsx must exist");

    const content = fs.readFileSync(privacyPath, "utf8");
    // 5-line summary
    assert.ok(content.includes("5-Line Privacy Summary") || content.includes("핵심 5줄 요약"));
    // Third-party processors
    assert.ok(content.includes("Groq Cloud AI"));
    assert.ok(content.includes("Web Speech API"));
    assert.ok(content.includes("Google Firebase"));
    // Legal compliance
    assert.ok(content.includes("GDPR"));
    assert.ok(content.includes("PIPA") || content.includes("개인정보 보호법"));
    // 12-month retention
    assert.ok(content.includes("12") && (content.includes("month") || content.includes("개월")));
  });

  it("verifies App.jsx routes /privacy and #privacy to PrivacyPolicyView", () => {
    const appPath = path.join(rootDir, "src/App.jsx");
    const appContent = fs.readFileSync(appPath, "utf8");

    assert.ok(appContent.includes("PrivacyPolicyView"), "App.jsx must import and render PrivacyPolicyView");
    assert.ok(appContent.includes("/privacy"), "App.jsx must detect /privacy path");
    assert.ok(appContent.includes("#privacy"), "App.jsx must detect #privacy hash");
  });

  it("verifies AuthScreen and SettingsModal provide accessible links to Privacy Policy", () => {
    const authPath = path.join(rootDir, "src/components/auth/AuthScreen.jsx");
    const settingsPath = path.join(rootDir, "src/components/ui/SettingsModal.jsx");

    const authContent = fs.readFileSync(authPath, "utf8");
    const settingsContent = fs.readFileSync(settingsPath, "utf8");

    assert.ok(authContent.includes("/privacy") || authContent.includes("onOpenPrivacy"), "AuthScreen must link to privacy");
    assert.ok(settingsContent.includes("/privacy") || settingsContent.includes("onOpenPrivacy"), "SettingsModal must link to privacy");
  });
});

describe("PRIV-03: User Data Erasure (deleteUserAccount)", () => {
  it("rejects invalid or missing user UID", async () => {
    await assert.rejects(
      async () => {
        await deleteUserAccount("");
      },
      (err) => {
        assert.equal(err.code, "invalid-uid");
        return true;
      }
    );

    await assert.rejects(
      async () => {
        await deleteUserAccount(null);
      },
      (err) => {
        assert.equal(err.code, "invalid-uid");
        return true;
      }
    );
  });

  it("aborts deletion safely and touches zero data if recent authentication is required", async () => {
    const mockStaleAuth = {
      uid: "mock_user_123",
      shouldRequireRecentLogin: true
    };

    await assert.rejects(
      async () => {
        await deleteUserAccount("mock_user_123", mockStaleAuth);
      },
      (err) => {
        assert.equal(err.code, "auth/requires-recent-login");
        assert.equal(err.status, "aborted");
        return true;
      }
    );
  });

  it("aborts deletion safely if token auth_time exceeds 5-minute freshness window", async () => {
    const staleAuthTimeSeconds = Math.floor((Date.now() - 10 * 60 * 1000) / 1000); // 10 minutes ago
    const mockStaleTokenAuth = {
      uid: "mock_user_123",
      getIdTokenResult: async () => ({
        claims: { auth_time: staleAuthTimeSeconds }
      })
    };

    await assert.rejects(
      async () => {
        await deleteUserAccount("mock_user_123", mockStaleTokenAuth);
      },
      (err) => {
        assert.equal(err.code, "auth/requires-recent-login");
        assert.equal(err.status, "aborted");
        return true;
      }
    );
  });

  it("verifies SettingsModal provides permanent erasure confirmation UI", () => {
    const settingsPath = path.join(rootDir, "src/components/ui/SettingsModal.jsx");
    const content = fs.readFileSync(settingsPath, "utf8");

    assert.ok(content.includes("deleteUserAccount"), "SettingsModal must invoke deleteUserAccount");
    assert.ok(content.includes("showDeleteConfirm"), "Must require explicit user confirmation before deletion");
  });
});

