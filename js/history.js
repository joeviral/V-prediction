import { auth, db } from "./firebase-config.js";

import {
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-auth.js";

import {
  collection,
  query,
  where,
  getDocs
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js";

const historyTable =
document.getElementById("historyTable");

onAuthStateChanged(auth, async (user) => {

  if (!user) return;

  try {

    const q = query(
      collection(db, "requests"),
      where("userId", "==", user.uid)
    );

    const querySnapshot =
      await getDocs(q);

    historyTable.innerHTML = "";

    if (querySnapshot.empty) {

      historyTable.innerHTML = `
        <tr>
          <td colspan="4">
            No requests found
          </td>
        </tr>
      `;

      return;

    }

    querySnapshot.forEach((docSnap) => {

      const data =
        docSnap.data();
        const requestId = docSnap.id;

      historyTable.innerHTML += `

        <tr>

          <td>
            ${new Date(
              data.createdAt
            ).toLocaleDateString()}
          </td>

          <td>
            ${data.matchName}
          </td>

          <td>
            ${
              data.prediction ||
              "Pending Review"
            }
          </td>

          <td>

            <span class="status ${data.status.toLowerCase()}">

              ${data.status}

            </span>

          </td>

        </tr>

      `;

    });

  } catch (error) {

    console.error(error);

  }

});