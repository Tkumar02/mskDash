import { initializeApp } from "firebase/app";
import { getFirestore, doc, getDoc } from "firebase/firestore";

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
  const statsRef = doc(db, "metadata", "headlineStats");
  const snap = await getDoc(statsRef);
  console.log("Stats exists:", snap.exists());
  console.log("Stats data:", snap.data());
  process.exit(0);
}

check().catch(err => { console.error(err); process.exit(1); });
