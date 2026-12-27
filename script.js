```javascript
// ==========================================
// LUXEAURA JEWELS
// FIREBASE AUTHENTICATION
// Firebase SDK 10.12.5
// GOOGLE REDIRECT METHOD
// ==========================================

import { initializeApp } from
"https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  GoogleAuthProvider,
  signInWithRedirect,
  getRedirectResult
} from
"https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

// ==========================================
// FIREBASE CONFIGURATION
// ==========================================

const firebaseConfig = {
  apiKey: "AIzaSyDuBPlmE7erUUx7hQ9SZBYHAzQCcyvZ7bI",
  authDomain: "luxeaura-708ac.firebaseapp.com",
  projectId: "luxeaura-708ac",
  storageBucket: "luxeaura-708ac.firebasestorage.app",
  messagingSenderId: "448306435177",
  appId: "1:448306435177:web:b3c39e4629cd8d335fbef8",
  measurementId: "G-ZWG8ZPNH77"
};

// ==========================================
// INITIALIZE FIREBASE
// ==========================================

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();

googleProvider.setCustomParameters({
  prompt: "select_account"
});

// ==========================================
// WEBSITE URL
// ==========================================

const LANDING_URL =
"https://sites.google.com/view/mellgreedmnatad/home";

// ==========================================
// HTML ELEMENTS
// ==========================================

const signupForm = document.getElementById("signupForm");
const loginForm = document.getElementById("loginForm");

const signupName = document.getElementById("signupName");
const signupEmail = document.getElementById("signupEmail");
const signupPassword = document.getElementById("signupPassword");

const loginEmail = document.getElementById("loginEmail");
const loginPassword = document.getElementById("loginPassword");

const signupButton = document.getElementById("signupButton");
const loginButton = document.getElementById("loginButton");
const googleButton = document.getElementById("googleSignIn");

const signupMessage = document.getElementById("signupMessage");
const loginMessage = document.getElementById("loginMessage");
const googleMessage = document.getElementById("googleMessage");

const formTitle = document.getElementById("formTitle");
const formSubtitle = document.getElementById("formSubtitle");
const switchText = document.getElementById("switchText");

// ==========================================
// MESSAGE SYSTEM
// ==========================================

function showMessage(element, message, type) {
  if (!element) return;

  element.textContent = message;
  element.className = `message show ${type}`;
}

function clearMessages() {
  [
    signupMessage,
    loginMessage,
    googleMessage
  ].forEach(element => {
    if (!element) return;

    element.textContent = "";
    element.className = "message";
  });
}

// ==========================================
// ERROR HANDLING
// ==========================================

function getErrorMessage(error) {

  console.error(
    "Firebase Authentication Error:",
    error.code,
    error.message
  );

  const errors = {
    "auth/email-already-in-use":
      "This email already has an account. Please sign in.",

    "auth/invalid-email":
      "Please enter a valid email address.",

    "auth/weak-password":
      "Your password must contain at least 6 characters.",

    "auth/user-not-found":
      "No account was found with this email.",

    "auth/wrong-password":
      "Incorrect password. Please try again.",

    "auth/invalid-credential":
      "Incorrect email or password.",

    "auth/too-many-requests":
      "Too many attempts. Please try again later.",

    "auth/network-request-failed":
      "Network error. Check your internet connection.",

    "auth/operation-not-allowed":
      "Google or email authentication is not enabled in Firebase.",

    "auth/unauthorized-domain":
      "Your Vercel domain is not authorized in Firebase.",

    "auth/account-exists-with-different-credential":
      "An account already exists with this email using another sign-in method.",

    "auth/user-disabled":
      "This account has been disabled.",

    "auth/web-storage-unsupported":
      "Your browser does not support the required storage for sign-in.",

    "auth/redirect-cancelled-by-user":
      "Google sign-in was cancelled.",

    "auth/invalid-api-key":
      "The Firebase API key is invalid. Check your Firebase configuration."
  };

  return errors[error.code] ||
    "Authentication failed. Please try again.";
}

// ==========================================
// LOADING BUTTON
// ==========================================

function setLoading(button, loading, normalText) {
  if (!button) return;

  button.disabled = loading;
  button.textContent = loading
    ? "PLEASE WAIT..."
    : normalText;
}

// ==========================================
// REDIRECT TO LANDING PAGE
// ==========================================

function redirectToLanding() {
  window.location.replace(LANDING_URL);
}

// ==========================================
// SIGNUP / LOGIN SWITCH
// ==========================================

function showSignup() {

  clearMessages();

  signupForm.classList.remove("hidden");
  loginForm.classList.add("hidden");

  formTitle.textContent = "Create Account.";

  formSubtitle.textContent =
    "Begin your journey with timeless elegance.";

  switchText.innerHTML = `
    Already have an account?
    <button type="button" id="showLogin">Sign In</button>
  `;

  document.getElementById("showLogin")
    .addEventListener("click", showLogin);
}

function showLogin() {

  clearMessages();

  signupForm.classList.add("hidden");
  loginForm.classList.remove("hidden");

  formTitle.textContent = "Welcome Back.";

  formSubtitle.textContent =
    "Sign in to continue your Luxeaura experience.";

  switchText.innerHTML = `
    New to Luxeaura?
    <button type="button" id="showSignup">Create Account</button>
  `;

  document.getElementById("showSignup")
    .addEventListener("click", showSignup);
}

document.getElementById("showLogin")
  .addEventListener("click", showLogin);

// ==========================================
// SHOW / HIDE PASSWORD
// ==========================================

document.querySelectorAll(".toggle-password").forEach(button => {

  button.addEventListener("click", () => {

    const input = document.getElementById(
      button.dataset.target
    );

    if (!input) return;

    const isHidden = input.type === "password";

    input.type = isHidden ? "text" : "password";

    button.textContent = isHidden ? "HIDE" : "SHOW";

  });

});

// ==========================================
// EMAIL SIGNUP
// ==========================================

signupForm.addEventListener("submit", async event => {

  event.preventDefault();

  clearMessages();

  const name = signupName.value.trim();
  const email = signupEmail.value.trim();
  const password = signupPassword.value;

  if (name.length < 2) {

    showMessage(
      signupMessage,
      "Please enter your full name.",
      "error"
    );

    return;
  }

  if (password.length < 6) {

    showMessage(
      signupMessage,
      "Password must contain at least 6 characters.",
      "error"
    );

    return;
  }

  setLoading(
    signupButton,
    true,
    "CREATE MY ACCOUNT ↗"
  );

  try {

    const result = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );

    await updateProfile(result.user, {
      displayName: name
    });

    showMessage(
      signupMessage,
      `Welcome to Luxeaura, ${name}! Redirecting...`,
      "success"
    );

    signupForm.reset();

    setTimeout(redirectToLanding, 1200);

  } catch (error) {

    showMessage(
      signupMessage,
      getErrorMessage(error),
      "error"
    );

    setLoading(
      signupButton,
      false,
      "CREATE MY ACCOUNT ↗"
    );

  }

});

// ==========================================
// EMAIL LOGIN
// ==========================================

loginForm.addEventListener("submit", async event => {

  event.preventDefault();

  clearMessages();

  const email = loginEmail.value.trim();
  const password = loginPassword.value;

  setLoading(
    loginButton,
    true,
    "SIGN IN ↗"
  );

  try {

    const result = await signInWithEmailAndPassword(
      auth,
      email,
      password
    );

    const name = result.user.displayName;

    showMessage(
      loginMessage,
      `Welcome back${name ? ", " + name : ""}! Redirecting...`,
      "success"
    );

    loginForm.reset();

    setTimeout(redirectToLanding, 1200);

  } catch (error) {

    showMessage(
      loginMessage,
      getErrorMessage(error),
      "error"
    );

    setLoading(
      loginButton,
      false,
      "SIGN IN ↗"
    );

  }

});

// ==========================================
// GOOGLE SIGN-IN - REDIRECT METHOD
// NO POPUP
// ==========================================

googleButton.addEventListener("click", async () => {

  clearMessages();

  googleButton.disabled = true;
  googleButton.textContent = "REDIRECTING TO GOOGLE...";

  try {

    await signInWithRedirect(
      auth,
      googleProvider
    );

    // Browser navigates to Google.
    // getRedirectResult handles the return.

  } catch (error) {

    showMessage(
      googleMessage,
      getErrorMessage(error),
      "error"
    );

    googleButton.disabled = false;
    googleButton.textContent = "CONTINUE WITH GOOGLE";

  }

});

// ==========================================
// HANDLE GOOGLE REDIRECT RESULT
// RUNS WHEN USER RETURNS TO VERCEL
// ==========================================

async function handleGoogleRedirect() {

  try {

    const result = await getRedirectResult(auth);

    if (result && result.user) {

      const user = result.user;

      showMessage(
        googleMessage,
        `Welcome${user.displayName ? ", " + user.displayName : ""}! Redirecting...`,
        "success"
      );

      setTimeout(redirectToLanding, 1200);

    }

  } catch (error) {

    showMessage(
      googleMessage,
      getErrorMessage(error),
      "error"
    );

    googleButton.disabled = false;
    googleButton.textContent = "CONTINUE WITH GOOGLE";

  }

}

// Check whether the user is returning from Google.
handleGoogleRedirect();

// ==========================================
// SELECTED PRODUCT
// ==========================================

const selectedProduct =
  document.getElementById("selectedProduct");

const productName =
  document.getElementById("productName");

const params = new URLSearchParams(
  window.location.search
);

const product = params.get("product");

const allowedProducts = [
  "Golden Elegance",
  "Heart of Love",
  "Classic Shine"
];

if (
  product &&
  allowedProducts.includes(product) &&
  selectedProduct &&
  productName
) {

  productName.textContent = product;

  selectedProduct.classList.add("show");

}

// ==========================================
// INITIALIZED
// ==========================================

console.log(
  "LUXEAURA JEWELS Firebase Authentication Ready."
);
```
