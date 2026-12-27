
import { initializeApp } from
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile,
  onAuthStateChanged
} from
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";


// =====================================
// FIREBASE CONFIGURATION
// =====================================

const firebaseConfig = {
  apiKey: "AIzaSyBXXwY7UQGwSkmJBXnJf2OTP6fj4dMT6sM",
  authDomain: "natad-e725b.firebaseapp.com",
  projectId: "natad-e725b",
  storageBucket: "natad-e725b.firebasestorage.app",
  messagingSenderId: "370099643158",
  appId: "1:370099643158:web:ab38dcb2666f964d712637"
};


// =====================================
// INITIALIZE FIREBASE
// =====================================

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);


// =====================================
// REDIRECT DESTINATION
// =====================================

const LANDING_PAGE_URL =
  "https://sites.google.com/view/mellgreedmnatad/home";


// =====================================
// GOOGLE PROVIDER
// =====================================

const googleProvider = new GoogleAuthProvider();

googleProvider.setCustomParameters({
  prompt: "select_account"
});


// =====================================
// HTML ELEMENTS
// =====================================

const authForm = document.getElementById("authForm");

const signupTab = document.getElementById("signupTab");
const signinTab = document.getElementById("signinTab");

const nameField = document.getElementById("nameField");
const confirmField = document.getElementById("confirmField");

const displayNameInput = document.getElementById("displayName");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const confirmPasswordInput = document.getElementById("confirmPassword");

const submitBtn = document.getElementById("submitBtn");
const googleSignInBtn = document.getElementById("googleSignInBtn");
const messageElement = document.getElementById("message");


// =====================================
// AUTHENTICATION MODE
// =====================================

let isSignup = true;
let authInProgress = false;
let initialAuthCheck = true;


// =====================================
// MESSAGE DISPLAY
// =====================================

function showMessage(message, type = "error") {
  messageElement.textContent = message;
  messageElement.className = `message show ${type}`;
}

function clearMessage() {
  messageElement.textContent = "";
  messageElement.className = "message";
}


// =====================================
// BUTTON LOADING
// =====================================

function setLoading(loading, button = submitBtn) {
  button.disabled = loading;

  if (button === submitBtn) {
    button.textContent = loading
      ? "PLEASE WAIT..."
      : isSignup
        ? "CREATE ACCOUNT"
        : "SIGN IN";
  }

  if (button === googleSignInBtn) {
    button.innerHTML = loading
      ? "CONNECTING TO GOOGLE..."
      : `
        <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="">
        CONTINUE WITH GOOGLE
      `;
  }
}


// =====================================
// REDIRECT
// =====================================

function redirectToLanding() {
  window.location.replace(LANDING_PAGE_URL);
}


// =====================================
// SWITCH SIGNUP / SIGNIN
// =====================================

function setMode(signupMode) {
  isSignup = signupMode;

  signupTab.classList.toggle("active", isSignup);
  signinTab.classList.toggle("active", !isSignup);

  nameField.hidden = !isSignup;
  confirmField.hidden = !isSignup;

  displayNameInput.required = isSignup;
  confirmPasswordInput.required = isSignup;

  passwordInput.autocomplete = isSignup
    ? "new-password"
    : "current-password";

  submitBtn.textContent = isSignup
    ? "CREATE ACCOUNT"
    : "SIGN IN";

  clearMessage();
}

signupTab.addEventListener("click", () => {
  setMode(true);
});

signinTab.addEventListener("click", () => {
  setMode(false);
});


// =====================================
// SHOW / HIDE PASSWORD
// =====================================

document.querySelectorAll(".show-password").forEach(button => {
  button.addEventListener("click", () => {
    const target = document.getElementById(button.dataset.target);

    const showing = target.type === "text";

    target.type = showing ? "password" : "text";
    button.textContent = showing ? "SHOW" : "HIDE";
  });
});


// =====================================
// EMAIL SIGNUP AND SIGNIN
// =====================================

authForm.addEventListener("submit", async event => {
  event.preventDefault();

  clearMessage();

  const name = displayNameInput.value.trim();
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const confirmPassword = confirmPasswordInput.value;

  if (isSignup) {
    if (!name) {
      showMessage("Please enter your full name.");
      return;
    }

    if (password.length < 6) {
      showMessage("Your password must contain at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      showMessage("Your passwords do not match.");
      return;
    }
  }

  authInProgress = true;
  setLoading(true);

  try {

    if (isSignup) {

      // CREATE NEW ACCOUNT
      const userCredential =
        await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );

      // SAVE DISPLAY NAME
      await updateProfile(userCredential.user, {
        displayName: name
      });

      showMessage(
        "Your LUXE AURA account has been created. Redirecting...",
        "success"
      );

    } else {

      // SIGN IN EXISTING ACCOUNT
      await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      showMessage(
        "Welcome back to LUXE AURA. Redirecting...",
        "success"
      );
    }

    redirectToLanding();

  } catch (error) {

    console.error("Authentication error:", error);

    let errorMessage =
      "Something went wrong. Please try again.";

    switch (error.code) {

      case "auth/email-already-in-use":
        errorMessage =
          "An account already exists with this email. Please sign in instead.";
        break;

      case "auth/invalid-email":
        errorMessage =
          "Please enter a valid email address.";
        break;

      case "auth/weak-password":
        errorMessage =
          "Your password is too weak. Please use a stronger password.";
        break;

      case "auth/user-not-found":
      case "auth/invalid-credential":
      case "auth/wrong-password":
        errorMessage =
          "Incorrect email or password. Please check your details.";
        break;

      case "auth/too-many-requests":
        errorMessage =
          "Too many attempts. Please wait before trying again.";
        break;

      case "auth/network-request-failed":
        errorMessage =
          "Network error. Please check your internet connection.";
        break;
    }

    showMessage(errorMessage);

    authInProgress = false;
    setLoading(false);
  }
});


// =====================================
// GOOGLE SIGN-IN
// =====================================

googleSignInBtn.addEventListener("click", async () => {

  clearMessage();

  authInProgress = true;
  setLoading(true, googleSignInBtn);

  try {

    await signInWithPopup(auth, googleProvider);

    showMessage(
      "Google authentication successful. Redirecting...",
      "success"
    );

    redirectToLanding();

  } catch (error) {

    console.error("Google sign-in error:", error);

    let errorMessage =
      "Google sign-in failed. Please try again.";

    switch (error.code) {

      case "auth/popup-closed-by-user":
        errorMessage =
          "Google sign-in was cancelled.";
        break;

      case "auth/popup-blocked":
        errorMessage =
          "Your browser blocked the Google popup. Please allow popups and try again.";
        break;

      case "auth/unauthorized-domain":
        errorMessage =
          "This domain is not authorized in Firebase.";
        break;

      case "auth/account-exists-with-different-credential":
        errorMessage =
          "An account already exists using another sign-in method. Try signing in with your original method.";
        break;

      case "auth/network-request-failed":
        errorMessage =
          "Network error. Please check your internet connection.";
        break;
    }

    showMessage(errorMessage);

    authInProgress = false;
    setLoading(false, googleSignInBtn);
  }
});


// =====================================
// CHECK EXISTING AUTHENTICATION
// =====================================

onAuthStateChanged(auth, user => {

  if (initialAuthCheck) {
    initialAuthCheck = false;

    if (user) {
      redirectToLanding();
    }

    return;
  }

  // Prevent the authentication observer from
  // interrupting an active signup/login operation.
  if (authInProgress) return;

  if (user) {
    redirectToLanding();
  }

});


// =====================================
// INITIAL PAGE MODE
// =====================================

setMode(true);
