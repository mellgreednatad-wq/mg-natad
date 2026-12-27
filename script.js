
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
   LUXE AURA FIREBASE CONFIG
================================== */

const firebaseConfig = {
  apiKey: "AIzaSyBXXwY7UQGwSkmJBXnJf2OTP6fj4dMT6sM",
  authDomain: "natad-e725b.firebaseapp.com",
  projectId: "natad-e725b",
  storageBucket: "natad-e725b.firebasestorage.app",
  messagingSenderId: "370099643158",
  appId: "1:370099643158:web:ab38dcb2666f964d712637"
};

/* ==================================
   GOOGLE SITES LANDING PAGE
   Replace when URL is available.
================================== */

const LANDING_PAGE_URL = "https://YOUR-GOOGLE-SITES-URL";

/* ==================================
   FIREBASE INITIALIZATION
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
let redirecting = false;

/* ==================================
   REDIRECT FUNCTION
================================== */

function redirectToLanding() {
  if (redirecting) return;

  if (
    LANDING_PAGE_URL.includes("YOUR-GOOGLE-SITES-URL") ||
    !LANDING_PAGE_URL.startsWith("https://")
  ) {
    showMessage(
      "Authentication successful. Add your Google Sites URL in script.js to enable automatic redirection.",
      "success"
    );
    return;
  }

  redirecting = true;
  window.location.replace(LANDING_PAGE_URL);
}

/* ==================================
   MESSAGE FUNCTIONS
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
   FORM MODE
================================== */

function setMode(mode) {
  currentMode = mode;

  const isSignup = mode === "signup";

  clearMessage();

  signupTab.classList.toggle("active", isSignup);
  signinTab.classList.toggle("active", !isSignup);

  nameField.hidden = !isSignup;
  confirmField.hidden = !isSignup;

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
   PASSWORD VISIBILITY
================================== */

document.querySelectorAll(".show-password").forEach(button => {
  button.addEventListener("click", () => {
    const target = document.getElementById(button.dataset.target);

    const show = target.type === "password";

    target.type = show ? "text" : "password";
    button.textContent = show ? "HIDE" : "SHOW";
  });
});

/* ==================================
   FIREBASE ERROR HANDLING
================================== */

function friendlyError(error) {
  switch (error.code) {
    case "auth/email-already-in-use":
      return "An account already exists with this email. Please sign in instead.";

    case "auth/invalid-email":
      return "Please enter a valid email address.";

    case "auth/weak-password":
      return "Your password must contain at least 6 characters.";

    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "Incorrect email or password. Please try again.";

    case "auth/too-many-requests":
      return "Too many attempts. Please wait before trying again.";

    case "auth/network-request-failed":
      return "Network error. Please check your internet connection.";

    case "auth/operation-not-allowed":
      return "Email and password authentication is not enabled in Firebase.";

    case "auth/unauthorized-domain":
      return "This website domain is not authorized in Firebase.";

    default:
      return error.message || "Something went wrong. Please try again.";
  }
}

/* ==================================
   SUBMIT FORM
================================== */

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (submitBtn.disabled || redirecting) return;

  clearMessage();

  const userEmail = email.value.trim();
  const userPassword = password.value;

  if (!email.checkValidity()) {
    showMessage("Please enter a valid email address.");
    email.focus();
    return;
  }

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
        "Your LUXE AURA account has been created successfully.",
        "success"
      );

      redirectToLanding();

    } else {

      await signInWithEmailAndPassword(
        auth,
        userEmail,
        userPassword
      );

      showMessage(
        "Welcome back to LUXE AURA.",
        "success"
      );

      redirectToLanding();

    }

  } catch (error) {

    showMessage(friendlyError(error));

  } finally {

    submitBtn.disabled = false;

    if (!redirecting) {
      submitBtn.textContent = currentMode === "signup"
        ? "CREATE MY ACCOUNT ↗"
        : "SIGN IN ↗";
    }

  }
});

/* ==================================
   AUTH STATE
================================== */

onAuthStateChanged(auth, (user) => {
  if (user) {
    redirectToLanding();
  }
});

/* ==================================
   INITIAL STATE
================================== */

setMode("signup");
