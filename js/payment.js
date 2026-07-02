import { auth, db, storage } from "./firebase-config.js";

import {
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-auth.js";

import {
  doc,
  getDoc,
  collection,
  addDoc,
  query,
  where,
  getDocs
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js";

import {
  ref,
  uploadBytes,
  getDownloadURL
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-storage.js";

const paymentForm =
document.getElementById("paymentForm");

const plan =
document.getElementById("plan");

const amount =
document.getElementById("amount");

const paymentProof =
document.getElementById("paymentProof");

const previewImage =
document.getElementById("previewImage");

const paymentStatus =
document.getElementById("paymentStatus");

const submitPaymentBtn =
document.getElementById("submitPaymentBtn");

let currentUser = null;
let currentUserData = null;

// Plan Amount

plan?.addEventListener("change", () => {

  switch (plan.value) {

    case "Starter":

      amount.value = "5000";

      break;

    case "VIP":

      amount.value = "15000";

      break;

    default:

      amount.value = "";

  }

});

// Image Preview

paymentProof?.addEventListener("change", (e) => {

  const file = e.target.files[0];

  if (!file) {

    previewImage.style.display = "none";

    return;

  }

  const reader = new FileReader();

  reader.onload = (event) => {

    previewImage.src = event.target.result;

    previewImage.style.display = "block";

  };

  reader.readAsDataURL(file);

});

// Logged-in User

onAuthStateChanged(auth, async (user) => {

  if (!user) {

    window.location.href = "login.html";

    return;

  }

  currentUser = user;

  try {

    const userSnap =

    await getDoc(

      doc(db, "users", user.uid)

    );

    if (!userSnap.exists()) {

      return;

    }

    currentUserData =

    userSnap.data();

    const paymentQuery =

    query(

      collection(db, "payments"),

      where("userId", "==", user.uid)

    );

    const paymentSnapshot =

    await getDocs(paymentQuery);

    if (!paymentSnapshot.empty) {

      let latestStatus =

      "No payment submitted yet.";

      paymentSnapshot.forEach((docSnap) => {

        latestStatus =

        docSnap.data().status;

      });

      paymentStatus.textContent =

      "Latest Payment Status: " +

      latestStatus;

    }

  } catch (error) {

    console.error(error);

  }

});

// Submit Payment

paymentForm?.addEventListener(

"submit",

async (e) => {

e.preventDefault();

try {

if (!currentUser) {

alert("Login required.");

return;

}

if (!plan.value) {

alert("Select a plan.");

return;

}

const file =

paymentProof.files[0];

if (!file) {

alert("Upload payment proof.");

return;

}

submitPaymentBtn.disabled = true;

submitPaymentBtn.textContent =

"Uploading...";

const pendingQuery =

query(

collection(db, "payments"),

where("userId", "==", currentUser.uid),

where("status", "==", "Pending")

);

const pendingSnap =

await getDocs(pendingQuery);

if (!pendingSnap.empty) {

submitPaymentBtn.disabled = false;

submitPaymentBtn.textContent =

"Submit Payment";

alert(

"You already have a pending payment."

);

return;

}

const storageRef =

ref(

storage,

"payments/" +

currentUser.uid +

"/" +

Date.now() +

"_" +

file.name

);

await uploadBytes(

storageRef,

file

);

const proofImage =

await getDownloadURL(

storageRef

);

await addDoc(

collection(

db,

"payments"

),

{

userId:

currentUser.uid,

fullName:

currentUserData.fullName,

email:

currentUserData.email,

plan:

plan.value,

amount:

Number(amount.value),

proofImage:

proofImage,

status:

"Pending",

createdAt:

new Date().toISOString()

}

);

paymentStatus.textContent =

"Payment submitted successfully. Waiting for admin approval.";

paymentForm.reset();

previewImage.src = "";

previewImage.style.display = "none";

submitPaymentBtn.disabled = false;

submitPaymentBtn.textContent =

"Submit Payment";

alert(

"Payment submitted successfully."

);

} catch (error) {

submitPaymentBtn.disabled = false;

submitPaymentBtn.textContent =

"Submit Payment";

console.error(error);

alert(error.message);

}

});