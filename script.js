
import { initializeApp } from
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  onAuthStateChanged
} from
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

/* ==================================
   FIREBASE CONFIGURATION
   Replace these placeholders with
   your existing LUXE AURA config.
================================== */

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

/* ==================================
   GOOGLE SITES LANDING PAGE
================================== */

const LANDING_PAGE_URL =
  "https://YOUR-GOOGLE-SITES-URL";

/* ==================================
   INITIALIZE FIREBASE
================================== */

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

/* ==================================
   ELEMENTS
================================== */

const form = document.getElementById("authForm");
const signupTab = document.getElementById("signupTab");
const signinTab = document.getElementById("signinTab");

const formTitle = document.getElementById("formTitle");
const formSubtitle = document.getElementById("formSubtitle");

const nameField = document.getElementById("nameField");
const confirmField = document.getElementById("confirmField");

const fullName = document.getElementById("fullName");
const email = document.getElementById("email");
const password = document.getElementById("password");
const confirmPassword = document.getElementById("confirmPassword");

const submitBtn = document.getElementById("submitBtn");
const message = document.getElementById("message");

let currentMode = "signup";

/* ==================================
   MESSAGE DISPLAY
================================== */

function showMessage(text, type = "error") {
  message.textContent = text;
  message.className = `message show ${type}`;
}

function clearMessage() {
  message.textContent = "";
  message.className = "message";
}

/* ==================================
   SWITCH SIGNUP / SIGNIN
================================== */

function setMode(mode) {
  currentMode = mode;
  clearMessage();

  const isSignup = mode === "signup";

  signupTab.classList.toggle("active", isSignup);
  signinTab.classList.toggle("active", !isSignup);

  nameField.style.display = isSignup ? "block" : "none";
  confirmField.style.display = isSignup ? "block" : "none";

  fullName.required = isSignup;
  confirmPassword.required = isSignup;

  password.autocomplete = isSignup
    ? "new-password"
    : "current-password";

  formTitle.textContent = isSignup
    ? "Create Account."
    : "Welcome Back.";

  formSubtitle.textContent = isSignup
    ? "Begin your journey into timeless elegance."
    : "Sign in to continue your LUXE AURA experience.";

  submitBtn.textContent = isSignup
    ? "CREATE MY ACCOUNT ↗"
    : "SIGN IN ↗";
}

signupTab.addEventListener("click", () => setMode("signup"));
signinTab.addEventListener("click", () => setMode("signin"));

/* ==================================
   SHOW / HIDE PASSWORD
================================== */

document.querySelectorAll(".show-password").forEach(button => {
  button.addEventListener("click", () => {
    const target = document.getElementById(button.dataset.target);

    const isPassword = target.type === "password";

    target.type = isPassword ? "text" : "password";
    button.textContent = isPassword ? "HIDE" : "SHOW";
  });
});

/* ==================================
   FIREBASE ERROR MESSAGES
================================== */

function friendlyError(error) {
  switch (error.code) {
    case "auth/email-already-in-use":
      return "An account already exists with this email. Please sign in instead.";

    case "auth/invalid-email":
      return "Please enter a valid email address.";

    case "auth/weak-password":
      return "Your password is too weak. Use at least 6 characters.";

    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "Incorrect email or password. Please try again.";

    case "auth/too-many-requests":
      return "Too many attempts. Please wait a while before trying again.";

    case "auth/network-request-failed":
      return "Network error. Check your internet connection.";

    case "auth/operation-not-allowed":
      return "Email and password sign-in is not enabled in Firebase.";

    default:
      return error.message || "Something went wrong. Please try again.";
  }
}

/* ==================================
   AUTHENTICATION FORM
================================== */

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearMessage();

  const userEmail = email.value.trim();
  const userPassword = password.value;

  submitBtn.disabled = true;
  submitBtn.textContent = "PLEASE WAIT...";

  try {

    if (currentMode === "signup") {

      const userName = fullName.value.trim();
      const confirm = confirmPassword.value;

      if (!userName) {
        throw new Error("Please enter your full name.");
      }

      if (userPassword.length < 6) {
        throw new Error("Your password must contain at least 6 characters.");
      }

      if (userPassword !== confirm) {
        throw new Error("Your passwords do not match.");
      }

      const result = await createUserWithEmailAndPassword(
        auth,
        userEmail,
        userPassword
      );

      await updateProfile(result.user, {
        displayName: userName
      });

      showMessage(
        "Your LUXE AURA account has been created. Redirecting...",
        "success"
      );

      setTimeout(() => {
        window.location.replace(LANDING_PAGE_URL);
      }, 1200);

    } else {

      await signInWithEmailAndPassword(
        auth,
        userEmail,
        userPassword
      );

      showMessage(
        "Welcome back. Redirecting to LUXE AURA...",
        "success"
      );

      setTimeout(() => {
        window.location.replace(LANDING_PAGE_URL);
      }, 1000);

    }

  } catch (error) {

    showMessage(friendlyError(error));

  } finally {

    submitBtn.disabled = false;
    submitBtn.textContent = currentMode === "signup"
      ? "CREATE MY ACCOUNT ↗"
      : "SIGN IN ↗";

  }
});

/* ==================================
   EXISTING AUTHENTICATED USER
================================== */

onAuthStateChanged(auth, (user) => {
  if (user) {
    window.location.replace(LANDING_PAGE_URL);
  }
});

setMode("signup");
