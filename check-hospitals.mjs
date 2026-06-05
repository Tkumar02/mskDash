import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBYzJ6uzffD6LXvwu8E5_dekwCLx5ClCHU",
  authDomain: "mskdata1.firebaseapp.com",
  projectId: "mskdata1",
  storageBucket: "mskdata1.firebasestorage.app",
  messagingSenderId: "420049874103",
  appId: "1:420049874103:web:9572ab593e33d136c23132",
  measurementId: "G-0LJDS66F9J"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function check() {
  const colRef = collection(db, "hospitals");
  const snap = await getDocs(colRef);
  snap.forEach(doc => {
    console.log("Hospital ID:", doc.id, "Data:", doc.data());
  });
  process.exit(0);
}

check().catch(err => { console.error(err); process.exit(1); });
