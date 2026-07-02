import { auth, db } from "./firebase-config.js";

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-auth.js";


import {
  doc,
  setDoc,
  getDoc
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js";

const registerForm = document.getElementById("registerForm");

if (registerForm) {

  registerForm.addEventListener("submit", async (e) => {

    e.preventDefault();

    const fullName =
      document.getElementById("fullName").value;

    const email =
      document.getElementById("email").value;

    const password =
      document.getElementById("password").value;

    const confirmPassword =
      document.getElementById("confirmPassword").value;

    const urlParams =
new URLSearchParams(
window.location.search
);

const referralInput =
urlParams.get("ref") || "";

    const referralCode =
      fullName
      .replace(/\s+/g, "")
      .toUpperCase()
      .substring(0, 6) +
      Math.floor(
        1000 + Math.random() * 9000
      );

    if (password !== confirmPassword) {

      alert("Passwords do not match");

      return;

    }

    try {

      const userCredential =
        await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );

      const user =
        userCredential.user;

      await setDoc(

        doc(
          db,
          "users",
          user.uid
        ),

        {

          fullName:
            fullName,

          email:
            email,

          plan:
            "Free",

          role:
            "user",

          referralCode:
            referralCode,

          referredBy:
            referralInput,

          referrals:
            0,

          totalReferrals:
            0,

          referralEarnings:
            0,

          uploadEnabled:
            false,

          notification:
            "",

          createdAt:
            new Date().toISOString()

        }

      );

      alert(
        "Registration Successful!"
      );

      window.location.href =
        "login.html";

    } catch (error) {

      console.log(error);

      alert(
        error.code +
        ": " +
        error.message
      );

    }

  });

}


// LOGIN
const loginForm = document.getElementById("loginForm");

if (loginForm) {

  loginForm.addEventListener("submit", async (e) => {

    e.preventDefault();

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    try {

      await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      alert("Login Successful!");

      window.location.href = "dashboard.html";

    } catch (error) {

      alert(error.message);

    }

  });

}