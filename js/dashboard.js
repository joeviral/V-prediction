import { auth, db } from "./firebase-config.js";

import {
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-auth.js";

import {
  doc,
  getDoc,
  collection,
  getDocs,
  query,
  where,
  orderBy
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js";

onAuthStateChanged(auth, async (user) => {

  if (!user) {

    window.location.href =
    "login.html";

    return;

  }

  try {

    const userRef =
    doc(
      db,
      "users",
      user.uid
    );

    const userSnap =
    await getDoc(
      userRef
    );

    if (
      !userSnap.exists()
    ) {

      return;

    }

    const userData =
    userSnap.data();

    // Notification

    if (
      userData.notification
    ) {

      const notificationBox =
      document.getElementById(
        "notificationBox"
      );

      const notificationText =
      document.getElementById(
        "notificationText"
      );

      if (
        notificationBox &&
        notificationText
      ) {

        notificationBox.style.display =
        "block";

        notificationText.textContent =
        userData.notification;

      }

    }

    // Welcome

    const welcomeText =
    document.getElementById(
      "welcomeText"
    );

    if (welcomeText) {

      welcomeText.textContent =
      "Welcome " +
      (
        userData.fullName ||
        "User"
      ) +
      " 👋";

    }

    // Plan

    const userPlan =
    document.getElementById(
      "userPlan"
    );

    if (userPlan) {

      userPlan.textContent =
      userData.plan ||
      "Free";

    }

    // Referral Code

    const referralCode =
    document.getElementById(
      "referralCode"
    );

    if (referralCode) {

      referralCode.textContent =
      userData.referralCode ||
      "N/A";

    }

    // Referral Earnings

    const referralEarnings =
    document.getElementById(
      "referralEarnings"
    );

    if (
      referralEarnings
    ) {

      referralEarnings.textContent =
      "₦" +
      (
        userData.referralEarnings || 0
      ).toLocaleString();

    }

    // LOAD USER REQUESTS

    const requestsQuery =
    query(
      collection(
        db,
        "requests"
      ),
      where(
        "userId",
        "==",
        user.uid
      )
    );

    const requestsSnapshot =
    await getDocs(
      requestsQuery
    );

    // TOTAL REQUESTS

    const totalRequests =
    document.getElementById(
      "totalRequests"
    );

    if (
      totalRequests
    ) {

      totalRequests.textContent =
      requestsSnapshot.size;

    }

    // RECENT REQUESTS

    const recentRequestsTable =
    document.getElementById(
      "recentRequestsTable"
    );

    if (
      recentRequestsTable
    ) {

      recentRequestsTable.innerHTML =
      "";

      if (
        requestsSnapshot.empty
      ) {

        recentRequestsTable.innerHTML = `

        <tr>

          <td colspan="3">
            No requests yet
          </td>

        </tr>

        `;

      } else {

        requestsSnapshot.forEach(
          (docSnap) => {

            const request =
            docSnap.data();

            recentRequestsTable.innerHTML += `

            <tr>

              <td>
                ${request.matchName || ""}
              </td>

              <td>
                ${request.league || ""}
              </td>

              <td>
                ${request.status || "Pending"}
              </td>

            </tr>

            `;

          }
        );

      }

    }

  } catch (error) {

    console.error(error);

  }

});