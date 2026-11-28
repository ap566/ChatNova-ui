import { auth, db } from "./firebase.js";

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  onAuthStateChanged,
  updateProfile
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";

import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
  collection,
  query,
  orderBy,
  startAt,
  endAt,
  limit,
  getDocs
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";

const authScreen = document.querySelector("#auth-screen");
const chatScreen = document.querySelector("#chat-screen");
const loginForm = document.querySelector("#login-form");
const registerForm = document.querySelector("#register-form");
const authMessage = document.querySelector("#auth-message");
const searchForm = document.querySelector("#user-search-form");
const searchInput = document.querySelector("#user-search-input");
const searchResults = document.querySelector("#search-results");
const searchStatus = document.querySelector("#search-status");

let currentUser = null;

const showMessage = (message = "") => {
  authMessage.textContent = message;
};

const showLogin = () => {
  registerForm.classList.add("hidden");
  loginForm.classList.remove("hidden");
  showMessage("");
};

const showRegister = () => {
  loginForm.classList.add("hidden");
  registerForm.classList.remove("hidden");
  showMessage("");
};

document.querySelector("#show-register").addEventListener("click", showRegister);
document.querySelector("#show-login").addEventListener("click", showLogin);

async function ensureUserProfile(user) {
  const userRef = doc(db, "users", user.uid);
  const userSnapshot = await getDoc(userRef);
  const displayName = user.displayName || user.email?.split("@")[0] || "User";

  if (!userSnapshot.exists()) {
    await setDoc(userRef, {
      uid: user.uid,
      displayName,
      createdAt: serverTimestamp()
    });
  } else if (userSnapshot.data().displayName !== displayName) {
    await updateDoc(userRef, { displayName });
  }
}

function friendlyError(error) {
  const messages = {
    "auth/email-already-in-use": "This email is already registered. Please log in.",
    "auth/invalid-email": "Please enter a valid email address.",
    "auth/weak-password": "Password must contain at least 6 characters.",
    "auth/invalid-credential": "Email or password is incorrect.",
    "auth/network-request-failed": "Network error. Check your internet connection.",
    "permission-denied": "Firestore denied this action. Check your security rules."
  };
  return messages[error.code] || error.message || "Something went wrong.";
}

registerForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  showMessage("");

  const name = document.querySelector("#register-name").value.trim();
  const email = document.querySelector("#register-email").value.trim();
  const password = document.querySelector("#register-password").value;

  try {
    const credential = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(credential.user, { displayName: name });
    await ensureUserProfile(credential.user);
    registerForm.reset();
  } catch (error) {
    showMessage(friendlyError(error));
  }
});

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  showMessage("");
  const email = document.querySelector("#login-email").value.trim();
  const password = document.querySelector("#login-password").value;

  try {
    await signInWithEmailAndPassword(auth, email, password);
    loginForm.reset();
  } catch (error) {
    showMessage(friendlyError(error));
  }
});

document.querySelector("#forgot-password").addEventListener("click", async () => {
  const email = document.querySelector("#login-email").value.trim();
  if (!email) {
    showMessage("Enter your email address first.");
    return;
  }
  try {
    await sendPasswordResetEmail(auth, email);
    showMessage("If an account exists for this email, a reset link has been sent.");
  } catch (error) {
    showMessage(friendlyError(error));
  }
});

document.querySelector("#sign-out").addEventListener("click", async () => {
  try {
    await signOut(auth);
    showLogin();
  } catch (error) {
    showMessage(friendlyError(error));
  }
});

// Search profiles by display-name prefix. Profiles contain no email addresses.
searchForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  searchResults.replaceChildren();
  const term = searchInput.value.trim();

  if (!currentUser) {
    searchStatus.textContent = "Please log in to search.";
    return;
  }
  if (term.length < 2) {
    searchStatus.textContent = "Enter at least 2 characters.";
    return;
  }

  searchStatus.textContent = "Searching...";
  try {
    const usersRef = collection(db, "users");
    const usersQuery = query(
      usersRef,
      orderBy("displayName"),
      startAt(term),
      endAt(term + "\uf8ff"),
      limit(10)
    );
    const snapshot = await getDocs(usersQuery);
    const matches = snapshot.docs
      .map((item) => item.data())
      .filter((profile) => profile.uid !== currentUser.uid);

    if (matches.length === 0) {
      searchStatus.textContent = "No matching users found.";
      return;
    }

    searchStatus.textContent = `${matches.length} user(s) found.`;
    for (const profile of matches) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "user-result";

      const avatar = document.createElement("span");
      avatar.className = "avatar";
      avatar.textContent = (profile.displayName || "U").charAt(0).toUpperCase();

      const details = document.createElement("span");
      const name = document.createElement("strong");
      name.textContent = profile.displayName || "ChatNova user";
      const hint = document.createElement("small");
      hint.textContent = "Start private conversation";
      details.append(name, hint);
      button.append(avatar, details);

      button.addEventListener("click", () => startConversation(profile));
      searchResults.append(button);
    }
  } catch (error) {
    console.error("User search failed:", error);
    searchStatus.textContent = friendlyError(error);
  }
});

async function startConversation(otherUser) {
  if (!currentUser || !otherUser?.uid || otherUser.uid === currentUser.uid) return;

  const participantIds = [currentUser.uid, otherUser.uid].sort();
  const conversationId = participantIds.join("_");
  const conversationRef = doc(db, "conversations", conversationId);

  try {
    const conversationSnapshot = await getDoc(conversationRef);
    if (!conversationSnapshot.exists()) {
      await setDoc(conversationRef, {
        participants: participantIds,
        createdAt: serverTimestamp()
      });
    }

    document.querySelector("#conversation-placeholder").classList.add("hidden");
    document.querySelector("#active-conversation").classList.remove("hidden");
    document.querySelector("#conversation-name").textContent = otherUser.displayName || "ChatNova user";
    document.querySelector("#conversation-avatar").textContent =
      (otherUser.displayName || "U").charAt(0).toUpperCase();
    searchStatus.textContent = "Private conversation is ready.";
  } catch (error) {
    console.error("Could not create conversation:", error);
    searchStatus.textContent = friendlyError(error);
  }
}

onAuthStateChanged(auth, async (user) => {
  currentUser = user;

  if (user) {
    authScreen.classList.add("hidden");
    chatScreen.classList.remove("hidden");

    const displayName = user.displayName || user.email?.split("@")[0] || "User";
    document.querySelector("#current-user-name").textContent = displayName;
    document.querySelector("#current-user-email").textContent = user.email || "";
    document.querySelector("#user-avatar").textContent = displayName.charAt(0).toUpperCase();

    try {
      await ensureUserProfile(user);
    } catch (error) {
      console.error("Profile creation error:", error);
      searchStatus.textContent = friendlyError(error);
    }
  } else {
    chatScreen.classList.add("hidden");
    authScreen.classList.remove("hidden");
    searchResults.replaceChildren();
    searchStatus.textContent = "";
    showLogin();
  }
});
