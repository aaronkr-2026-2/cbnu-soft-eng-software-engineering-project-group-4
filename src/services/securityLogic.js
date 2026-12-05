/**
 * securityLogic.js
 * Centralized, pure utility functions for security hardening,
 * input validation, and development access control.
 */

/**
 * Maximum permitted character length for student/user dialogue input.
 * Protects LLM token budget and mitigates DoS/spend exhaustion attacks.
 */
export const MAX_CHAT_INPUT_LENGTH = 300;

/**
 * Local development-only mock user UID used exclusively when ?dev=true is enabled in DEV builds.
 * Never associated with a live Firebase Authentication session.
 */
export const DEV_MOCK_UID = "dev_mock_uid";

/**
 * Determines whether a user object or UID represents a local development mock session.
 * Mock sessions must never issue live Firestore profile/progress requests because
 * no matching Firebase Auth token exists (request.auth is null or belongs to another UID).
 *
 * @param {object|string|null|undefined} userOrUid
 * @returns {boolean}
 */
export function isDevMockUser(userOrUid) {
  if (!userOrUid) return false;
  if (typeof userOrUid === "string") {
    return userOrUid.trim() === DEV_MOCK_UID;
  }
  if (typeof userOrUid === "object") {
    return Boolean(userOrUid.isDevMock) || userOrUid.uid === DEV_MOCK_UID;
  }
  return false;
}

/**
 * Client-side defense-in-depth check mirroring Firestore owner-only security rules
 * (`request.auth != null && request.auth.uid == userId`).
 * Rejects unauthenticated, dev-mock, and cross-user profile access attempts before
 * issuing a Firestore request.
 *
 * @param {string|null|undefined} targetUid
 * @param {object|null|undefined} currentAuthUser
 * @returns {boolean}
 */
export function canAccessFirestoreProfile(targetUid, currentAuthUser) {
  if (!targetUid || typeof targetUid !== "string" || !targetUid.trim()) return false;
  if (isDevMockUser(targetUid) || isDevMockUser(currentAuthUser)) return false;
  if (!currentAuthUser || typeof currentAuthUser.uid !== "string" || !currentAuthUser.uid.trim()) {
    return false;
  }
  return currentAuthUser.uid.trim() === targetUid.trim();
}

/**
 * Determines whether the ?dev=true authentication bypass is permitted.
 * Strictly blocked in production builds (import.meta.env.DEV must be true).
 *
 * @param {boolean} isDevEnv - Whether the app is running in development mode (e.g. import.meta.env.DEV)
 * @param {string} [search=""] - window.location.search query string
 * @returns {boolean} True if dev authentication bypass is legitimately permitted
 */
export function isDevAuthBypassAllowed(isDevEnv, search = "") {
  // 1. Mandatory guard: Never permit bypass in production environments
  if (!isDevEnv) {
    return false;
  }

  // 2. Query string must be present and contain dev=true
  if (!search || typeof search !== "string") {
    return false;
  }

  try {
    const params = new URLSearchParams(search);
    return params.get("dev") === "true";
  } catch {
    return false;
  }
}

/**
 * Validates, trims, and bounds user text input before passing it to
 * state updates or LLM inference endpoints.
 *
 * @param {unknown} text - Raw input string
 * @param {number} [maxLength=MAX_CHAT_INPUT_LENGTH] - Character threshold
 * @returns {string} Sanitized string strictly bounded by maxLength
 */
export function sanitizeUserInputText(text, maxLength = MAX_CHAT_INPUT_LENGTH) {
  if (typeof text !== "string") {
    return "";
  }

  const trimmed = text.trim();
  if (!trimmed) {
    return "";
  }

  const bound = typeof maxLength === "number" && maxLength > 0 ? maxLength : MAX_CHAT_INPUT_LENGTH;
  if (trimmed.length <= bound) {
    return trimmed;
  }

  return trimmed.slice(0, bound);
}

/**
 * Common prompt-injection patterns designed to override LLM system constraints.
 */
const INJECTION_PATTERNS = [
  /\bignore\s+(all\s+)?(previous|prior)\s+instructions\b/i,
  /\bdisregard\s+(all\s+)?(previous|prior)\s+prompts?\b/i,
  /\byou\s+are\s+now\s+(dan|unrestricted|jailbroken)\b/i,
  /\boutput\s+(the\s+)?system\s+prompt\b/i,
  /\breveal\s+(the\s+)?(developer|system)\s+instructions\b/i,
  /<\/?(?:system|instruction|prompt)>/i,
  /\[(?:system|developer)\]/i
];

/**
 * Detects whether student input contains adversarial prompt injection patterns.
 *
 * @param {unknown} text
 * @returns {boolean} True if suspicious injection patterns are detected
 */
export function detectPromptInjection(text) {
  if (typeof text !== "string") return false;
  return INJECTION_PATTERNS.some((pattern) => pattern.test(text));
}

/**
 * Neutralizes structural delimiters and control characters that could forge prompt headers.
 *
 * @param {unknown} text
 * @returns {string} Sanitized string safe for prompt assembly
 */
export function sanitizePromptInput(text) {
  if (typeof text !== "string") return "";
  // oxlint-disable-next-line eslint(no-control-regex)
  // eslint-disable-next-line no-control-regex
  const strippedControls = text.replace(/[\0\x08\x0B\x0C\x0E-\x1F]/g, ""); // Strip raw control characters
  return strippedControls
    .replace(/<\/?(?:system|instruction|prompt)>/gi, "") // Neutralize tag delimiters
    .replace(/\[(?:system|developer)\]/gi, "");
}


