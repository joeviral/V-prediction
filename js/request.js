import { auth, db } from "./firebase-config.js";

import {
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-auth.js";

import {
  collection,
  addDoc,
  doc,
  getDoc
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js";

const requestForm =
document.getElementById("requestForm");

const planMessage =
document.getElementById("planMessage");

let currentUser = null;
let currentUserData = null;

onAuthStateChanged(auth, async (user) => {

  if (!user) return;

  currentUser = user;

  const userRef =
  doc(db, "users", user.uid);

  const userSnap =
  await getDoc(userRef);

  if (!userSnap.exists()) return;

  currentUserData =
  userSnap.data();

  if (currentUserData.plan === "Free") {

    planMessage.innerHTML = `
      <div class="plan-warning">
      Free users can request predictions.
      screenshot upload is available for
      subscribed users only. 
      </div>
    `;

  }

});

requestForm?.addEventListener(
  "submit",
  async (e) => {

    e.preventDefault();

    try {

      await addDoc(
        collection(db, "requests"),
        {
          userId: currentUser.uid,
          fullName:
            currentUserData.fullName,

          plan:
            currentUserData.plan,

          matchName:
            document.getElementById("matchName").value,

          league:
            document.getElementById("league").value,

          odds:
            document.getElementById("odds").value,

          notes:
            document.getElementById("notes").value,

          prediction: "",

          status: "Pending",

          createdAt:
            new Date().toISOString()
        }
      );

      alert(
        "Request Submitted Successfully!"
      );

      requestForm.reset();

    } catch (error) {

      alert(error.message);

    }

  }
);