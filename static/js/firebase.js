import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

const config = window.STI_FIREBASE_CONFIG;
const configured = config && Object.values(config).every(value => typeof value === "string" && value.trim());

if (configured) {
  const app = initializeApp(config);
  window.stiChampDatabase = getFirestore(app);
  window.stiChampFirebaseReady = true;
} else {
  window.stiChampFirebaseReady = false;
}
