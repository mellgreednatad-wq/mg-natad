```javascript
// ============================================
// LUXE AURA — FIREBASE AUTHENTICATION
// ============================================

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


// GOOGLE PROVIDER

const googleProvider = new GoogleAuthProvider();

googleProvider.setCustomParameters({
  prompt: "select_account"
});


// REDIRECT DESTINATION

const REDIRECT_URL =
"https://sites.google.com/view/mellgreedmnatad/home";


// HTML ELEMENTS

const authForm = document.getElementById("authForm");

const signupTab = document.getElementById("signupTab");
const signinTab = document.getElementById("signinTab");

const nameField = document.getElementById("nameField");
const confirmField = document.getElementById("confirmField");

const displayName = document.getElementById("displayName");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const confirmPasswordInput =
document.getElementById("confirmPassword");

const submitBtn = document.getElementById("submitBtn");
const googleSignInBtn =
document.getElementById("googleSignInBtn");

const message = document.getElementById("message");

const formHeading = document.getElementById("formHeading");
const formDescription =
document.getElementById("formDescription");


// STATE

let isSignupMode = true;
let authInProgress = false;
let initialAuthCheck = true;


// MESSAGE HANDLER

function showMessage(text, type = "error") {
  message.textContent = text;
  message.className = `message ${type}`;
}

function clearMessage() {
  message.textContent = "";
  message.className = "message";
}


// LOADING HANDLER

function setLoading(loading) {
  submitBtn.disabled = loading;
  googleSignInBtn.disabled = loading;

  if (loading) {
    submitBtn.textContent = isSignupMode
      ? "CREATING ACCOUNT..."
      : "SIGNING IN...";

    googleSignInBtn.querySelector("span").textContent =
      "PLEASE WAIT...";

  } else {
    submitBtn.textContent = isSignupMode
      ? "CREATE ACCOUNT"
      : "SIGN IN";

    googleSignInBtn.querySelector("span").textContent =
      "CONTINUE WITH GOOGLE";
  }
}


// AUTH MODE

function setMode(signup) {
  isSignupMode = signup;

  clearMessage();
  authForm.reset();

  nameField.hidden = !signup;
  confirmField.hidden = !signup;

  signupTab.classList.toggle("active", signup);
  signinTab.classList.toggle("active", !signup);

  formHeading.textContent = signup
    ? "Create Account"
    : "Welcome Back";

  formDescription.textContent = signup
    ? "Begin your journey into timeless elegance."
    : "Sign in to continue your Luxe Aura experience.";

  submitBtn.textContent = signup
    ? "CREATE ACCOUNT"
    : "SIGN IN";

  passwordInput.autocomplete = signup
    ? "new-password"
    : "current-password";

  confirmPasswordInput.required = signup;
}

signupTab.addEventListener("click", () => setMode(true));
signinTab.addEventListener("click", () => setMode(false));


// SHOW / HIDE PASSWORD

document.querySelectorAll(".toggle-password").forEach(button => {
  button.addEventListener("click", () => {
    const input = document.getElementById(button.dataset.target);

    const isVisible = input.type === "text";

    input.type = isVisible ? "password" : "text";
    button.textContent = isVisible ? "SHOW" : "HIDE";
  });
});


// FRIENDLY ERROR MESSAGES

function getFriendlyError(error) {
  console.error("Firebase error:", error);

  switch (error.code) {
    case "auth/email-already-in-use":
      return "This email already has an account. Please sign in.";

    case "auth/invalid-email":
      return "Please enter a valid email address.";

    case "auth/weak-password":
      return "Your password must contain at least 6 characters.";

    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Incorrect email or password.";

    case "auth/popup-closed-by-user":
      return "Google sign-in was cancelled.";

    case "auth/popup-blocked":
      return "Your browser blocked the Google sign-in popup.";

    case "auth/unauthorized-domain":
      return "This domain is not authorized in Firebase. Add your Vercel domain.";

    case "auth/operation-not-allowed":
      return "This sign-in method is not enabled in Firebase.";

    case "auth/network-request-failed":
      return "Network error. Check your internet connection.";

    case "auth/too-many-requests":
      return "Too many attempts. Please try again later.";

    default:
      return "Authentication failed. Please try again.";
  }
}


// REDIRECT

function redirectToLandingPage() {
  window.location.replace(REDIRECT_URL);
}


// EMAIL SIGN UP / SIGN IN

authForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (authInProgress) return;

  clearMessage();

  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const name = displayName.value.trim();
  const confirmPassword = confirmPasswordInput.value;

  if (isSignupMode) {
    if (!name) {
      showMessage("Please enter your full name.");
      return;
    }

    if (password.length < 6) {
      showMessage("Password must contain at least 6 characters.");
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
    if (isSignupMode) {

      const userCredential =
        await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );

      await updateProfile(userCredential.user, {
        displayName: name
      });

      showMessage(
        "Account created successfully! Redirecting...",
        "success"
      );

    } else {

      await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      showMessage(
        "Successfully signed in! Redirecting...",
        "success"
      );
    }

    redirectToLandingPage();

  } catch (error) {
    showMessage(getFriendlyError(error));

    authInProgress = false;
    setLoading(false);
  }
});


// GOOGLE SIGN IN

googleSignInBtn.addEventListener("click", async () => {
  if (authInProgress) return;

  clearMessage();

  authInProgress = true;
  setLoading(true);

  try {

    await signInWithPopup(auth, googleProvider);

    showMessage(
      "Google sign-in successful! Redirecting...",
      "success"
    );

    redirectToLandingPage();

  } catch (error) {

    showMessage(getFriendlyError(error));

    authInProgress = false;
    setLoading(false);
  }
});


// CHECK EXISTING SESSION

onAuthStateChanged(auth, (user) => {
  if (!initialAuthCheck) return;

  initialAuthCheck = false;

  if (user && !authInProgress) {
    redirectToLandingPage();
  }
});


// INITIAL MODE

setMode(true);
```
