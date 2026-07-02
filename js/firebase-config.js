
  // Import the functions you need from the SDKs you need
  import { initializeApp } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-app.js";
  import { getAuth } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-auth.js";
  import { getFirestore } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js";
  import { getStorage } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-storage.js";
  // TODO: Add SDKs for Firebase products that you want to use
  // https://firebase.google.com/docs/web/setup#available-libraries

  // Your web app's Firebase configuration
  const firebaseConfig = {
    apiKey: "AIzaSyD9WLvaCIKsxra8Ln_Nnov9MDe2i9915Ag",
    authDomain: "vsignal-27c3b.firebaseapp.com",
    projectId: "vsignal-27c3b",
    storageBucket: "vsignal-27c3b.firebasestorage.app",
    messagingSenderId: "623191988696",
    appId: "1:623191988696:web:1e08b5cbb09b0adcd2faad"
  };

  // Initialize Firebase
  const app = initializeApp(firebaseConfig);
  
  export const auth = getAuth(app);
  
  export const db = getFirestore(app);

  export const storage = getFirestore(app);
