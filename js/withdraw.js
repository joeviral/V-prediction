import { auth, db } from "./firebase-config.js";

import {
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-auth.js";

import {
  doc,
  getDoc,
  collection,
  addDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js";

const walletBalance = document.getElementById("walletBalance");
const withdrawForm = document.getElementById("withdrawForm");
const message = document.getElementById("message");
const submitBtn = document.getElementById("submitBtn");

let currentBalance = 0;
let currentUser = null;
let currentName = "";

onAuthStateChanged(auth, async (user) => {

  if (!user) {
    window.location.href = "login.html";
    return;
  }

  currentUser = user;

  try {

    const userRef = doc(db, "users", user.uid);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      message.textContent = "User account not found.";
      return;
    }

    const userData = userSnap.data();

    currentName = userData.fullName || "User";
    currentBalance = Number(userData.referralEarnings || 0);

    walletBalance.textContent =
      "₦" + currentBalance.toLocaleString();

  } catch (error) {

    console.error(error);
    message.textContent = "Failed to load wallet.";

  }

});

withdrawForm.addEventListener("submit", async (e) => {

  e.preventDefault();

  const amount = Number(
    document.getElementById("amount").value
  );

  const bankName =
    document.getElementById("bankName").value.trim();

  const accountName =
    document.getElementById("accountName").value.trim();

  const accountNumber =
    document.getElementById("accountNumber").value.trim();

  if (
    !amount ||
    !bankName ||
    !accountName ||
    !accountNumber
  ) {

    message.textContent = "Please complete all fields.";
    return;

  }

  if (amount <= 0) {

    message.textContent =
      "Enter a valid amount.";

    return;

  }

  if (amount > currentBalance) {

    message.textContent =
      "Insufficient referral earnings.";

    return;

  }

  try {

    submitBtn.disabled = true;
    submitBtn.textContent = "Submitting...";

    await addDoc(collection(db, "withdrawals"), {

      userId: currentUser.uid,
      fullName: currentName,
      amount: amount,
      bankName: bankName,
      accountName: accountName,
      accountNumber: accountNumber,
      status: "Pending",
      createdAt: serverTimestamp()

    });

    message.style.color = "#00d084";
    message.textContent =
      "Withdrawal request submitted successfully.";

    withdrawForm.reset();

  } catch (error) {

    console.error(error);

    message.style.color = "red";
    message.textContent =
      "Something went wrong. Please try again.";

  } finally {

    submitBtn.disabled = false;
    submitBtn.textContent = "Request Withdrawal";

  }

});