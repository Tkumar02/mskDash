import { initializeApp } from "firebase/app";
import { getFirestore, doc, setDoc } from "firebase/firestore";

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
  const data = [
    { source: "Private GP", count: 4000, destinations: [{ destination: "ABC Pathway", count: 2000 }, { destination: "PMI Pathway", count: 1500 }, { destination: "Rejected", count: 500 }] },
    { source: "NHS", count: 3500, destinations: [{ destination: "ABC Pathway", count: 1500 }, { destination: "PMI Pathway", count: 1200 }, { destination: "Rejected", count: 800 }] },
    { source: "Self Referral", count: 2500, destinations: [{ destination: "ABC Pathway", count: 1000 }, { destination: "PMI Pathway", count: 800 }, { destination: "Rejected", count: 700 }] }
  ];
  for (const d of data) {
    await setDoc(doc(db, "sourceDistributions", d.source.replace(/\s/g, "")), d);
  }
  console.log("Seed complete!");
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
