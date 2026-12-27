import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

// FIREBASE CONFIGURATION
const firebaseConfig = {
  apiKey: "AIzaSyBXXwY7UQGwSkmJBXnJf2OTP6fj4dMT6sM",
  authDomain: "natad-e725b.firebaseapp.com",
  projectId: "natad-e725b",
  storageBucket: "natad-e725b.firebasestorage.app",
  messagingSenderId: "370099643158",
  appId: "1:370099643158:web:ab38dcb2666f964d712637"
};

// INITIALIZE FIREBASE
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// GOOGLE SITES LANDING PAGE
const LANDING_PAGE_URL =
  "https://sites.google.com/view/mellgreedmnatad/home";

// FORM ELEMENTS
const authForm = document.getElementById("authForm");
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

// DISPLAY MESSAGE
function showMessage(text, type = "error") {
  if (!message) return;

  message.textContent = text;
  message.className = type;
  message.style.display = "block";
}

// REDIRECT AFTER SUCCESSFUL AUTHENTICATION
function redirectToLanding() {
  if (redirecting) return;

  redirecting = true;

  showMessage(
    "Your account is ready! Redirecting to LUXE AURA...",
    "success"
  );

  submitBtn.disabled = true;
  submitBtn.textContent = "Redirecting...";

  setTimeout(() => {
    window.location.replace(LANDING_PAGE_URL);
  }, 1000);
}

// SWITCH BETWEEN SIGN UP AND SIGN IN
function setMode(mode) {
  currentMode = mode;

  if (message) {
    message.style.display = "none";
  }

  if (mode === "signup") {
    formTitle.textContent = "Create Your Account";
    formSubtitle.textContent = "Join the world of LUXE AURA.";

    nameField.style.display = "block";
    confirmField.style.display = "block";

    signupTab.classList.add("active");
    signinTab.classList.remove("active");

    submitBtn.textContent = "Create Account";
  } else {
    formTitle.textContent = "Welcome Back";
    formSubtitle.textContent = "Sign in to continue.";

    nameField.style.display = "none";
    confirmField.style.display = "none";

    signupTab.classList.remove("active");
    signinTab.classList.add("active");

    submitBtn.textContent = "Sign In";
  }
}

signupTab?.addEventListener("click", () => setMode("signup"));
signinTab?.addEventListener("click", () => setMode("signin"));

// SHOW / HIDE PASSWORD
document.querySelectorAll(".toggle-password").forEach((button) => {
  button.addEventListener("click", () => {
    const target = document.getElementById(button.dataset.target);

    if (!target) return;

    target.type =
      target.type === "password" ? "text" : "password";
  });
});

// FIREBASE ERROR MESSAGES
function getFriendlyError(error) {
  switch (error.code) {
    case "auth/email-already-in-use":
      return "This email already has an account. Please sign in.";

    case "auth/invalid-email":
      return "Please enter a valid email address.";

    case "auth/weak-password":
      return "Your password must be at least 6 characters.";

    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "Incorrect email or password.";

    case "auth/network-request-failed":
      return "Network error. Please check your internet connection.";

    case "auth/too-many-requests":
      return "Too many attempts. Please try again later.";

    default:
      return error.message || "Something went wrong. Please try again.";
  }
}

// SIGN UP / SIGN IN
authForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (redirecting) return;

  const userEmail = email.value.trim();
  const userPassword = password.value;

  submitBtn.disabled = true;
  submitBtn.textContent = "Please wait...";

  try {
    if (currentMode === "signup") {
      const userName = fullName.value.trim();
      const confirmPass = confirmPassword.value;

      if (!userName) {
        throw new Error("Please enter your full name.");
      }

      if (userPassword.length < 6) {
        throw new Error("Password must be at least 6 characters.");
      }

      if (userPassword !== confirmPass) {
        throw new Error("Your passwords do not match.");
      }

      // CREATE FIREBASE ACCOUNT
      const userCredential =
        await createUserWithEmailAndPassword(
          auth,
          userEmail,
          userPassword
        );

      // SAVE USER NAME
      await updateProfile(userCredential.user, {
        displayName: userName
      });

      // SUCCESSFUL SIGN UP: REDIRECT
      redirectToLanding();

    } else {
      // SIGN IN EXISTING USER
      await signInWithEmailAndPassword(
        auth,
        userEmail,
        userPassword
      );

      // SUCCESSFUL SIGN IN: REDIRECT
      redirectToLanding();
    }

  } catch (error) {
    showMessage(getFriendlyError(error), "error");

    submitBtn.disabled = false;
    submitBtn.textContent =
      currentMode === "signup" ? "Create Account" : "Sign In";
  }
});

// REDIRECT USERS WHO ARE ALREADY SIGNED IN
onAuthStateChanged(auth, (user) => {
  if (user && !redirecting) {
    redirectToLanding();
  }
});

// DEFAULT MODE
setMode("signup");
