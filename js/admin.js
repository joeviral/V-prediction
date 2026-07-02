import { auth, db } from "./firebase-config.js";

import {
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-auth.js";

import {
  collection,
  getDocs,
  getDoc,
  doc,
  updateDoc
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js";

onAuthStateChanged(auth, async (user) => {

  if (!user) {

    window.location.href = "login.html";
    return;

  }

  try {

    const userRef =
    doc(db, "users", user.uid);

    const userSnap =
    await getDoc(userRef);

    if (!userSnap.exists()) {

      window.location.href =
      "dashboard.html";

      return;

    }

    const userData =
    userSnap.data();

    if (
      userData.role !== "Owner" &&
      userData.role !== "Admin"
    ) {

      alert(
        "Access Denied"
      );

      window.location.href =
      "dashboard.html";

      return;

    }

    loadDashboard();

  } catch (error) {

    console.error(error);

  }

});

async function loadDashboard() {

  try {

    // USERS
    const usersSnapshot =
      await getDocs(
        collection(db, "users")
      );

    const usersTable =
      document.getElementById(
        "usersTable"
      );

    usersTable.innerHTML = "";

    usersSnapshot.forEach((docSnap) => {

      const userData =
        docSnap.data();

      const userId =
        docSnap.id;

      usersTable.innerHTML += `

      <tr>

        <td>
          ${userData.fullName || "No Name"}
        </td>

        <td>
          ${userData.plan || "Free"}
        </td>

        <td>
          ${userData.totalRequests || 0}
        </td>

        <td>

          <button
          class="action-btn"
          onclick="manageUser('${userId}')">

          Manage

          </button>

        </td>

      </tr>

      `;

    });

    document.getElementById(
      "totalUsers"
    ).textContent =
      usersSnapshot.size;

    let vipCount = 0;

    usersSnapshot.forEach((docSnap) => {

      const user =
        docSnap.data();

      if (user.plan === "VIP") {

        vipCount++;

      }

    });

    document.getElementById(
      "vipMembers"
    ).textContent =
      vipCount;

    // REQUESTS
    const requestsSnapshot =
      await getDocs(
        collection(db, "requests")
      );

    let pendingCount = 0;

    const requestTable =
      document.getElementById(
        "requestTable"
      );

    requestTable.innerHTML = "";

    requestsSnapshot.forEach((docSnap) => {

      const data =
        docSnap.data();

      const requestId =
        docSnap.id;

      if (
        data.status === "Pending"
      ) {

        pendingCount++;

      }

      requestTable.innerHTML += `

      <tr>

        <td>
          ${data.fullName}
        </td>

        <td>
          ${data.matchName}
        </td>

        <td>
          ${data.status}
        </td>

        <td>

          <button
          class="action-btn"
          onclick="reviewRequest('${requestId}')">

          Review

          </button>

        </td>

      </tr>

      `;

    });

    document.getElementById(
      "pendingRequests"
    ).textContent =
      pendingCount;

  } catch (error) {

    console.error(error);

  }

}

window.rejectPayment=
async function(paymentId){

try{

const paymentRef=
doc(
db,
"payments",
paymentId
);

await updateDoc(
paymentRef,
{

status:"Rejected",

rejectedAt:
new Date().toISOString()

}
);

const paymentSnap=
await getDoc(
paymentRef
);

if(paymentSnap.exists()){

const payment=
paymentSnap.data();

await updateDoc(

doc(
db,
"users",
payment.userId
),

{

notification:
"Your payment was rejected. Please upload a clearer payment proof."

}

);

}

document.getElementById(
"paymentModal"
).style.display="none";

alert(
"Payment Rejected"
);

location.reload();

}catch(error){

console.error(error);

alert(error.message);

}

};

window.viewPayment =
async function(paymentId){

try{

currentPaymentId=
paymentId;

const paymentSnap=
await getDoc(

doc(
db,
"payments",
paymentId
)

);

if(!paymentSnap.exists()){

alert(
"Payment not found"
);

return;

}

const payment=
paymentSnap.data();

document.getElementById(
"paymentUser"
).textContent=
payment.fullName || "";

document.getElementById(
"paymentPlan"
).textContent=
payment.plan || "";

document.getElementById(
"paymentAmount"
).textContent=
(payment.amount || 0)
.toLocaleString();

document.getElementById(
"paymentProof"
).src=
payment.proofImage || "";

document.getElementById(
"paymentModal"
).style.display=
"block";

}catch(error){

console.error(error);

alert(error.message);

}

};

// PAYMENTS

// ==========================
// PAYMENTS
// ==========================

const paymentsTable =
document.getElementById(
"paymentsTable"
);

let currentPaymentId = null;

if (paymentsTable) {

    const paymentsSnapshot =
    await getDocs(
        collection(
            db,
            "payments"
        )
    );

    paymentsTable.innerHTML = "";

    if (paymentsSnapshot.empty) {

        paymentsTable.innerHTML = `

        <tr>

            <td colspan="6">

                No payments found

            </td>

        </tr>

        `;

    } else {

        paymentsSnapshot.forEach((docSnap) => {

            const payment =
            docSnap.data();

            const paymentId =
            docSnap.id;

            paymentsTable.innerHTML += `

            <tr>

                <td>
                    ${payment.fullName || ""}
                </td>

                <td>
                    ${payment.plan || ""}
                </td>

                <td>
                    ₦${(payment.amount || 0).toLocaleString()}
                </td>

                <td>
                    ${payment.status || "Pending"}
                </td>

                <td>

                    <button
                    class="action-btn"
                    onclick="viewPayment('${paymentId}')">

                        View Proof

                    </button>

                </td>

            </tr>

            `;

        });

    }

}

let currentRequestId = null;

window.viewPayment =
async function(paymentId){

try{

currentPaymentId =
paymentId;

const paymentSnap =
await getDoc(
doc(
db,
"payments",
paymentId
)
);

if(!paymentSnap.exists()){

alert("Payment not found");

return;

}

const payment =
paymentSnap.data();

const paymentImage =
document.getElementById(
"paymentImage"
);

if(paymentImage){

paymentImage.src =
payment.proofImage || "";

}

document.getElementById(
"paymentModal"
).style.display =
"block";

}catch(error){

console.error(error);

}

};

window.reviewRequest = function(requestId) {

  currentRequestId =
    requestId;

  document.getElementById(
    "reviewModal"
  ).style.display =
    "block";

};

document
.getElementById("saveReviewBtn")
?.addEventListener(
  "click",
  async () => {

    try {

      const prediction =
        document.getElementById(
          "predictionInput"
        ).value;

      const status =
        document.getElementById(
          "statusInput"
        ).value;

      await updateDoc(

        doc(
          db,
          "requests",
          currentRequestId
        ),

        {
          prediction:
            prediction,

          status:
            status
        }

      );

      alert(
        "Prediction Sent Successfully"
      );

      location.reload();

    } catch (error) {

      console.error(error);

    }

  }
);

let currentUserId = null;

window.manageUser = function(userId) {

  currentUserId = userId;

  document.getElementById(
    "userInfo"
  ).textContent =
    "User ID: " + userId;

  document.getElementById(
    "userModal"
  ).style.display =
    "block";

};

window.approvePayment =
async function(paymentId){

try{

const paymentRef=
doc(
db,
"payments",
paymentId
);

const paymentSnap=
await getDoc(
paymentRef
);

if(!paymentSnap.exists()){

alert("Payment not found");

return;

}

const paymentData=
paymentSnap.data();

await updateDoc(
paymentRef,
{

status:"Approved",

approvedAt:
new Date().toISOString()

}
);

const userRef=
doc(
db,
"users",
paymentData.userId
);

await updateDoc(
userRef,
{

plan:
paymentData.plan,

uploadEnabled:true,

notification:
"Your subscription has been approved. Upload access enabled."

}
);

document.getElementById(
"paymentModal"
).style.display="none";

alert(
"Payment Approved Successfully"
);

location.reload();

}catch(error){

console.error(error);

alert(error.message);

}

};

document.getElementById(
"approvePaymentBtn"
)?.addEventListener(
"click",
()=>{

approvePayment(
currentPaymentId
);

}
);

document.getElementById(
"rejectPaymentBtn"
)?.addEventListener(
"click",
()=>{

rejectPayment(
currentPaymentId
);

}
);

document
.getElementById("saveUserBtn")
?.addEventListener(
  "click",
  async () => {

    try {

      const selectedPlan =
        document.getElementById(
          "planSelect"
        ).value;

      const uploadEnabled =
        document.getElementById(
          "uploadAccess"
        ).value === "true";

      const notification =
        document.getElementById(
          "notificationInput"
        ).value;

      await updateDoc(

        doc(
          db,
          "users",
          currentUserId
        ),

        {

          plan:
            selectedPlan,

          uploadEnabled:
            uploadEnabled,

          notification:
            notification

        }

      );

      alert(
        "User Updated Successfully"
      );

      document.getElementById(
        "userModal"
      ).style.display =
        "none";

      location.reload();

    } catch (error) {

      console.error(error);

      alert(
        "Failed to update user"
      );

    }

  }
);

