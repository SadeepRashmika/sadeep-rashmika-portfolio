import { initializeApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyBSrfX-b6JXjylEJUYtGV8Zl1Dzsn9j2KM",
  authDomain: "sadeep-rashmika-portfolio.firebaseapp.com",
  projectId: "sadeep-rashmika-portfolio",
  storageBucket: "sadeep-rashmika-portfolio.firebasestorage.app",
  messagingSenderId: "877722596999",
  appId: "1:877722596999:web:393e055689ade7ab406a22",
  measurementId: "G-C04G1D40SY",
};

export const firebaseApp = initializeApp(firebaseConfig);

export let analytics = null;
if (typeof window !== "undefined") {
  isSupported()
    .then((ok) => {
      if (ok) {
        analytics = getAnalytics(firebaseApp);
      }
    })
    .catch(() => {});
}
