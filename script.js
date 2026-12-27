```javascript
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  setPersistence,
  browserLocalPersistence
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

// FIREBASE CONFIGURATION
const firebaseConfig = {
  apiKey: "AIzaSyDuBPlmE7erUUx7hQ9SZBYHAzQCcyvZ7bI",
  authDomain: "luxeaura-708ac.firebaseapp.com",
  projectId: "luxeaura-708ac",
  storageBucket: "luxeaura-708ac.firebasestorage.app",
  messagingSenderId: "448306435177",
  appId: "1:448306435177:web:b3c39e4629cd8d335fbef8",
  measurementId: "G-ZWG8ZPNH77"
};

// INITIALIZE FIREBASE
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const authReady = setPersistence(auth, browserLocalPersistence);

const landingPage =
  "https://sites.google.com/view/mellgreedmnatad/home";

// ELEMENTS
const signupForm = document.getElementById("signupForm");
const loginForm = document.getElementById("loginForm");

const signupButton = document.getElementById("signupButton");
const loginButton = document.getElementById("loginButton");

const signupMessage = document.getElementById("signupMessage");
const loginMessage = document.getElementById("loginMessage");

const signupTab = document.getElementById("signupTab");
const loginTab = document.getElementById("loginTab");

const formTitle = document.getElementById("formTitle");
const formSubtitle = document.getElementById("formSubtitle");

// HELPERS
function showMessage(element, message, error = false) {
  element.textContent = message;
  element.style.color = error ? "#e6a09a" : "#c6a56b";
}

function setLoading(button, loading, normalText, loadingText) {
  button.disabled = loading;
  button.textContent = loading ? loadingText : normalText;
}

function redirectToLanding() {
  window.location.replace(landingPage);
}

function getErrorMessage(error) {
  const messages = {
    "auth/email-already-in-use":
      "This email already has an account. Please sign in.",

    "auth/invalid-email":
      "Please enter a valid email address.",

    "auth/weak-password":
      "Your password must contain at least 6 characters.",

    "auth/user-not-found":
      "No account found with this email.",

    "auth/wrong-password":
      "Incorrect password. Please try again.",

    "auth/invalid-credential":
      "Incorrect email or password.",

    "auth/invalid-login-credentials":
      "Incorrect email or password.",

    "auth/too-many-requests":
      "Too many attempts. Please try again later.",

    "auth/network-request-failed":
      "Network error. Check your internet connection."
  };

  return messages[error.code] ||
    "Something went wrong. Please try again.";
}

// SWITCH FORMS
function showSignup() {
  signupForm.classList.add("active");
  loginForm.classList.remove("active");

  signupTab.classList.add("active");
  loginTab.classList.remove("active");

  formTitle.textContent = "Create Your Account";
  formSubtitle.textContent =
    "Begin your journey into timeless elegance.";

  showMessage(signupMessage, "");
  showMessage(loginMessage, "");
}

function showLogin() {
  loginForm.classList.add("active");
  signupForm.classList.remove("active");

  loginTab.classList.add("active");
  signupTab.classList.remove("active");

  formTitle.textContent = "Welcome Back";
  formSubtitle.textContent =
    "Sign in to continue your Luxeaura journey.";

  showMessage(signupMessage, "");
  showMessage(loginMessage, "");
}

signupTab.addEventListener("click", showSignup);
loginTab.addEventListener("click", showLogin);

// SHOW / HIDE PASSWORD
document.querySelectorAll(".toggle-password").forEach(button => {
  button.addEventListener("click", () => {
    const input = document.getElementById(button.dataset.target);
    const show = input.type === "password";

    input.type = show ? "text" : "password";
    button.textContent = show ? "HIDE" : "SHOW";
  });
});

// EMAIL SIGN UP
signupForm.addEventListener("submit", async event => {
  event.preventDefault();

  const name = document.getElementById("signupName").value.trim();
  const email = document.getElementById("signupEmail").value.trim();
  const password = document.getElementById("signupPassword").value;

  if (!name) {
    showMessage(signupMessage, "Please enter your full name.", true);
    return;
  }

  if (password.length < 6) {
    showMessage(
      signupMessage,
      "Password must contain at least 6 characters.",
      true
    );
    return;
  }

  setLoading(
    signupButton,
    true,
    "CREATE ACCOUNT",
    "CREATING ACCOUNT..."
  );

  try {
    await authReady;

    const credential = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );

    await updateProfile(credential.user, {
      displayName: name
    });

    showMessage(
      signupMessage,
      "Account created successfully. Redirecting..."
    );

    setTimeout(redirectToLanding, 1000);

  } catch (error) {
    console.error("Signup error:", error);

    showMessage(
      signupMessage,
      getErrorMessage(error),
      true
    );

    setLoading(
      signupButton,
      false,
      "CREATE ACCOUNT",
      "CREATING ACCOUNT..."
    );
  }
});

// EMAIL SIGN IN
loginForm.addEventListener("submit", async event => {
  event.preventDefault();

  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value;

  setLoading(loginButton, true, "SIGN IN", "SIGNING IN...");

  try {
    await authReady;

    await signInWithEmailAndPassword(auth, email, password);

    showMessage(
      loginMessage,
      "Welcome back. Redirecting..."
    );

    setTimeout(redirectToLanding, 1000);

  } catch (error) {
    console.error("Login error:", error);

    showMessage(
      loginMessage,
      getErrorMessage(error),
      true
    );

    setLoading(loginButton, false, "SIGN IN", "SIGNING IN...");
  }
});

// SELECTED PRODUCT
const allowedProducts = [
  "Golden Elegance",
  "Heart of Love",
  "Classic Shine"
];

const params = new URLSearchParams(window.location.search);
const selectedProduct = params.get("product");

const productNote = document.getElementById("productNote");
const productName = document.getElementById("productName");

if (
  selectedProduct &&
  allowedProducts.includes(selectedProduct) &&
  productNote &&
  productName
) {
  productName.textContent = selectedProduct;
  productNote.hidden = false;
}

console.log("LUXEAURA JEWELS email authentication ready.");
```
