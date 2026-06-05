import { initializeApp } from "firebase/app";
import { getFirestore, doc, setDoc } from "firebase/firestore";
import { readFileSync } from "fs";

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

async function seed() {
  const data = JSON.parse(readFileSync("./src/assets/patients.json", "utf-8"));
  console.log("Seeding", data.length, "patients...");
  
  for (const p of data) {
    // Unique ID based on member/claim
    const id = `${p.memberNumber}_${p.claimNumber}`;
    // Seed with all fields including status and pathwayMetrics as per the json
    await setDoc(doc(db, "patients", id), p);
  }
  
  console.log("Seed complete!");
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
