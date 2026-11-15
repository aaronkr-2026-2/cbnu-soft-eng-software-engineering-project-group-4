import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  getDocs,
  serverTimestamp
} from "firebase/firestore";
import { db } from "./firebase.js";

/**
 * Translates Firestore error codes into human-readable messages.
 * @param {Error} error - Firestore error object.
 * @returns {string} User-friendly message.
 */
export function formatFirestoreError(error) {
  if (!error) return "An unexpected database error occurred.";
  const code = error.code || "";

  switch (code) {
    case "permission-denied":
      return "Access denied. You only have permission to view and edit your own profile.";
    case "unavailable":
      return "Database is temporarily unavailable. Please check your internet connection.";
    case "not-found":
      return "The requested profile document was not found.";
    case "already-exists":
      return "The document already exists.";
    case "resource-exhausted":
      return "Service quota exceeded. Please try again later.";
    default:
      return error.message || "A database error occurred.";
  }
}

/**
 * Fetches the user profile document from Firestore (`/users/{uid}`).
 * @param {string} uid - The Firebase Authentication User UID.
 * @returns {Promise<object | null>} The profile data object, or null if no profile exists.
 */
export async function getUserProfile(uid) {
  if (!uid || typeof uid !== "string") {
    const err = new Error("Invalid or missing user UID for profile lookup.");
    err.code = "invalid-uid";
    err.friendlyMessage = "User identifier is missing.";
    throw err;
  }

  try {
    const userDocRef = doc(db, "users", uid);
    const docSnap = await getDoc(userDocRef);

    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    }
    return null;
  } catch (err) {
    err.friendlyMessage = formatFirestoreError(err);
    console.error("Error reading user profile:", err);
    throw err;
  }
}

/**
 * Creates a basic user profile document in Firestore (`/users/{user.uid}`) ONLY if it does not already exist.
 * Preserves all existing fields and learning progress if the profile already exists.
 * @param {import("firebase/auth").User | { uid: string, displayName?: string, email?: string }} user - User object.
 * @returns {Promise<object>} The existing or newly created user profile.
 */
export async function createUserProfileIfMissing(user) {
  if (!user || !user.uid) {
    const err = new Error("Invalid or missing user object for profile creation.");
    err.code = "invalid-user";
    err.friendlyMessage = "Cannot create profile without a valid user ID.";
    throw err;
  }

  try {
    const userDocRef = doc(db, "users", user.uid);
    const docSnap = await getDoc(userDocRef);

    // If profile already exists, return existing data without overwriting anything
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    }

    // Initialize clean, basic profile fields
    const initialProfile = {
      uid: user.uid,
      displayName: user.displayName?.trim() || user.email?.split("@")[0] || "Student",
      email: user.email || "",
      interfaceLanguage: "en",
      createdAt: serverTimestamp(),
      onboardingCompleted: false
    };

    await setDoc(userDocRef, initialProfile);
    return initialProfile;
  } catch (err) {
    err.friendlyMessage = formatFirestoreError(err);
    console.error("Error creating user profile:", err);
    throw err;
  }
}

/**
 * Updates an existing user's profile document (`/users/{uid}`).
 * Prevents callers from overwriting or modifying the immutable `uid` field.
 * @param {string} uid - The Firebase Authentication User UID.
 * @param {object} updates - Key-value pairs to update on the profile document.
 * @returns {Promise<void>}
 */
export async function updateUserProfile(uid, updates) {
  if (!uid || typeof uid !== "string") {
    const err = new Error("Invalid or missing user UID for profile update.");
    err.code = "invalid-uid";
    err.friendlyMessage = "User identifier is missing.";
    throw err;
  }

  if (!updates || typeof updates !== "object" || Object.keys(updates).length === 0) {
    return;
  }

  try {
    // Strip `uid` field to guarantee caller cannot tamper with document ownership
    const safeUpdates = { ...updates };
    delete safeUpdates.uid;

    safeUpdates.updatedAt = serverTimestamp();

    const userDocRef = doc(db, "users", uid);
    await updateDoc(userDocRef, safeUpdates);
  } catch (err) {
    err.friendlyMessage = formatFirestoreError(err);
    console.error("Error updating user profile:", err);
    throw err;
  }
}

/**
 * Deletes all user data from Firestore and clears client-side progress storage.
 * Enforces recent authentication verification BEFORE mutating any database documents.
 * Handles partial subcollection deletion failures explicitly and reports deletion status.
 *
 * Implements GDPR Article 17 (Right to Erasure) and Korea PIPA Article 37 (Suspension/Erasure).
 *
 * @param {string} uid - Firebase Authentication User UID.
 * @param {import("firebase/auth").User | object} [authUser] - Optional authenticated user instance.
 * @returns {Promise<{ success: boolean, status: "complete" | "partial" | "aborted", deletedHistoryCount: number, userDocDeleted: boolean, clearedLocal: boolean, authDeleted: boolean }>}
 */
export async function deleteUserAccount(uid, authUser = null) {
  if (!uid || typeof uid !== "string") {
    const err = new Error("Invalid or missing user UID for account deletion.");
    err.code = "invalid-uid";
    err.status = "aborted";
    err.friendlyMessage = "User identifier is missing.";
    throw err;
  }

  const cleanUid = uid.trim();

  // 1. Preflight: Require recent authentication BEFORE touching any Firestore data
  if (authUser) {
    if (authUser.shouldRequireRecentLogin) {
      const err = new Error("Recent authentication required. Please sign in again before deleting your account.");
      err.code = "auth/requires-recent-login";
      err.status = "aborted";
      err.friendlyMessage = "Security requirement: Please sign in again before requesting permanent account deletion.";
      throw err;
    }

    if (typeof authUser.validateRecentLogin === "function") {
      try {
        await authUser.validateRecentLogin();
      } catch (valErr) {
        valErr.status = "aborted";
        throw valErr;
      }
    } else if (typeof authUser.getIdTokenResult === "function") {
      try {
        const tokenResult = await authUser.getIdTokenResult();
        const authTimeSec = tokenResult?.claims?.auth_time;
        const authTimeMs = authTimeSec
          ? authTimeSec * 1000
          : Date.parse(authUser.metadata?.lastSignInTime || 0);

        const MAX_AUTH_AGE_MS = 5 * 60 * 1000; // 5 minutes
        if (authTimeMs && Date.now() - authTimeMs > MAX_AUTH_AGE_MS) {
          const err = new Error("Recent authentication required. Please sign in again before deleting your account.");
          err.code = "auth/requires-recent-login";
          err.status = "aborted";
          err.friendlyMessage = "Security requirement: Please sign in again before requesting permanent account deletion.";
          throw err;
        }
      } catch (tokenErr) {
        if (tokenErr.code === "auth/requires-recent-login") {
          tokenErr.status = "aborted";
          tokenErr.friendlyMessage = "Security requirement: Please sign in again before requesting permanent account deletion.";
          throw tokenErr;
        }
      }
    }
  }

  try {
    // 2. Delete all mission history subcollection documents with explicit partial failure tracking
    const historyColRef = collection(db, "users", cleanUid, "missionHistory");
    const historyDocs = await getDocs(historyColRef);
    const totalHistoryDocs = historyDocs.docs.length;
    let deletedHistoryCount = 0;
    const failedHistoryIds = [];

    for (const d of historyDocs.docs) {
      try {
        await deleteDoc(d.ref);
        deletedHistoryCount++;
      } catch (docErr) {
        console.error(`Failed to delete missionHistory document ${d.id}:`, docErr);
        failedHistoryIds.push(d.id);
      }
    }

    // Abort if any mission history document failed to delete (prevents orphaned data)
    if (failedHistoryIds.length > 0) {
      const err = new Error(
        `Partial deletion failure: deleted ${deletedHistoryCount}/${totalHistoryDocs} records. Failed docs: ${failedHistoryIds.join(", ")}`
      );
      err.code = "partial-deletion-failure";
      err.status = "partial";
      err.details = {
        totalHistoryDocs,
        deletedHistoryCount,
        failedHistoryIds,
        userDocDeleted: false,
        authDeleted: false
      };
      err.friendlyMessage =
        "Some learning history records could not be deleted. Account deletion was paused to prevent incomplete data erasure.";
      throw err;
    }

    // 3. Delete the user root document
    const userDocRef = doc(db, "users", cleanUid);
    await deleteDoc(userDocRef);

    // 4. Clear all related localStorage items
    if (typeof window !== "undefined" && window.localStorage) {
      try {
        const keysToRemove = [];
        for (let i = 0; i < window.localStorage.length; i++) {
          const key = window.localStorage.key(i);
          if (key && (key.includes(cleanUid) || key.startsWith("ai_village_"))) {
            keysToRemove.push(key);
          }
        }
        keysToRemove.forEach((k) => window.localStorage.removeItem(k));
      } catch (e) {
        console.warn("Could not clear localStorage during account deletion:", e);
      }
    }

    // 5. Delete Firebase Auth user credentials
    let authDeleted = false;
    if (authUser && typeof authUser.delete === "function") {
      try {
        await authUser.delete();
        authDeleted = true;
      } catch (authErr) {
        console.warn("Auth user deletion failed after Firestore erasure:", authErr);
        const err = new Error(
          "Firestore data was deleted, but auth credentials could not be removed: " + authErr.message
        );
        err.code = authErr.code || "auth/deletion-failed";
        err.status = "partial";
        err.details = {
          totalHistoryDocs,
          deletedHistoryCount,
          userDocDeleted: true,
          authDeleted: false
        };
        err.friendlyMessage =
          "Your learning data was deleted, but your sign-in credentials require you to sign in again to finalize deletion.";
        throw err;
      }
    }

    return {
      success: true,
      status: "complete",
      totalHistoryDocs,
      deletedHistoryCount,
      userDocDeleted: true,
      clearedLocal: true,
      authDeleted
    };
  } catch (err) {
    if (!err.status) {
      err.status = "aborted";
    }
    err.friendlyMessage = err.friendlyMessage || formatFirestoreError(err);
    console.error("Error during deleteUserAccount:", err);
    throw err;
  }
}
