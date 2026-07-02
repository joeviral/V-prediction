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
  where
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js";

const copyBtn =
document.getElementById("copyBtn");

if (copyBtn) {

  copyBtn.addEventListener("click", () => {

    const referralLink =
    document.getElementById(
      "referralLink"
    );

    if (!referralLink) return;

    referralLink.select();

    navigator.clipboard.writeText(
      referralLink.value
    );

    copyBtn.innerText =
    "Copied!";

    setTimeout(() => {

      copyBtn.innerText =
      "Copy";

    }, 2000);

  });

}

onAuthStateChanged(
  auth,
  async (user) => {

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

      const referralCode =
      userData.referralCode || "";

      const referralLink =
      document.getElementById(
        "referralLink"
      );

      if (referralLink) {

        referralLink.value =
        window.location.origin +
        "/register.html?ref=" +
        referralCode;

      }

      const referralsQuery =
      query(
        collection(
          db,
          "users"
        ),
        where(
          "referredBy",
          "==",
          referralCode
        )
      );

      const referralsSnapshot =
      await getDocs(
        referralsQuery
      );

      document.getElementById(
        "totalReferrals"
      ).textContent =
      referralsSnapshot.size;

      let totalEarnings = 0;

      let pendingBonus = 0;

      const historyBody =
      document.getElementById(
        "referralHistory"
      );

      if (!historyBody) {

        return;

      }

      historyBody.innerHTML = "";

      if (
        referralsSnapshot.empty
      ) {

        document.getElementById(
          "totalEarnings"
        ).textContent =
        "₦0";

        document.getElementById(
          "pendingBonus"
        ).textContent =
        "₦0";

        historyBody.innerHTML = `

        <tr>

          <td colspan="3">
            No referrals yet
          </td>

        </tr>

        `;

        return;

      }

      referralsSnapshot.forEach(
        (docSnap) => {

          const referral =
          docSnap.data();

          let commission = 0;

          if (
            referral.plan ===
            "Starter"
          ) {

            commission = 1000;

          }

          if (
            referral.plan ===
            "VIP"
          ) {

            commission = 2500;

          }

          totalEarnings +=
          commission;

          pendingBonus +=
          commission;

          historyBody.innerHTML += `

          <tr>

            <td>
              ${referral.fullName || ""}
            </td>

            <td>
              ${referral.plan || "Free"}
            </td>

            <td>
              ₦${commission.toLocaleString()}
            </td>

          </tr>

          `;

        }
      );

      document.getElementById(
        "totalEarnings"
      ).textContent =
      "₦" +
      totalEarnings.toLocaleString();

      document.getElementById(
        "pendingBonus"
      ).textContent =
      "₦" +
      pendingBonus.toLocaleString();

    } catch (error) {

      console.error(error);

    }

  }
);