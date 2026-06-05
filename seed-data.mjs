import { initializeApp } from "firebase/app";
import { getFirestore, doc, setDoc, collection } from "firebase/firestore";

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
  console.log("Starting seed...");

  // 1. Headline Stats
  await setDoc(doc(db, "metadata", "headlineStats"), {
    totalOpenClaims: 10000,
    abcPathwayCount: 4500,
    pmiPathwayCount: 3500,
    awaitingPreAuthNew: 1200,
    awaitingPreAuthExisting: 800
  });

  // 2. ABC Pathway Stats
  await setDoc(doc(db, "metadata", "abcPathway"), {
    awaitingTriage: 450,
    awaitingPhysio: 1200,
    awaitingConsultation: 800,
    awaitingDiagnostic: 600,
    triageWaitStats: {
      lessThanOneDay: 210,
      oneToTwoDays: 160,
      moreThanTwoDays: 80
    },
    physioDrilldown: {
      segment1Label: 'Specialist Review Only',
      segment1Count: 300,
      segment2Label: 'Diagnostics Only',
      segment2Count: 200,
      segment3Label: 'Both (Specialist & Diag)',
      segment3Count: 150,
      noneLabel: 'None',
      noneCount: 550
    },
    consultationDrilldown: {
      segment1Label: 'Physio Already',
      segment1Count: 350,
      segment2Label: 'Diagnostic Already',
      segment2Count: 150,
      segment3Label: 'Both (Physio & Diag)',
      segment3Count: 100,
      noneLabel: 'Neither',
      noneCount: 200
    },
    diagnosticDrilldown: {
      segment1Label: 'Physio Only',
      segment1Count: 280,
      segment2Label: 'Consultation Only',
      segment2Count: 120,
      segment3Label: 'Both (Physio & Cons)',
      segment3Count: 80,
      noneLabel: 'Neither',
      noneCount: 120
    },
    completedLastDays: [
      { days: 7, physio: 120, consultation: 80, triage: 150, diagnostics: 90, referredToPmi: 30 },
      { days: 30, physio: 500, consultation: 350, triage: 600, diagnostics: 400, referredToPmi: 110 },
      { days: 90, physio: 1400, consultation: 950, triage: 1700, diagnostics: 1100, referredToPmi: 320 }
    ]
  });

  // 3. PMI Hospital Stats
  await setDoc(doc(db, "metadata", "pmiHospital"), {
    awaitingInitialConsultation: 420,
    awaitingDiagnostic: 310,
    awaitingProcedure: 150,
    awaitingFollowUp: 280
  });

  // 4. Historical Trends
  const trends = [
    { id: "7d", days: 7, declinedReferrals: 45, claimsThrough: 320 },
    { id: "30d", days: 30, declinedReferrals: 180, claimsThrough: 1450 },
    { id: "90d", days: 90, declinedReferrals: 520, claimsThrough: 4200 },
    { id: "120d", days: 120, declinedReferrals: 710, claimsThrough: 5600 }
  ];
  for (const t of trends) {
    await setDoc(doc(db, "historicalTrends", t.id), t);
  }

  // 5. Hospitals
  const hospitals = [
    {
      id: "HOSP-A",
      name: "Hospital A",
      totalMembers: 92,
      nonCompliantPercentage: 18,
      dataOutstandingPercentage: 12,
      awaitingInTolerance: 12,
      awaitingOutTolerance: 45,
      awaitingProcedure: 12,
      awaitingDiagnostic: 8,
      awaitingFollowUp: 15
    },
    {
      id: "HOSP-B",
      name: "Hospital B",
      totalMembers: 100,
      nonCompliantPercentage: 32,
      dataOutstandingPercentage: 10,
      awaitingInTolerance: 18,
      awaitingOutTolerance: 32,
      awaitingProcedure: 10,
      awaitingDiagnostic: 12,
      awaitingFollowUp: 10
    },
    {
      id: "HOSP-C",
      name: "Hospital C",
      totalMembers: 114,
      nonCompliantPercentage: 55,
      dataOutstandingPercentage: 15,
      awaitingInTolerance: 8,
      awaitingOutTolerance: 55,
      awaitingProcedure: 15,
      awaitingDiagnostic: 6,
      awaitingFollowUp: 22
    }
  ];

  for (const h of hospitals) {
    // Generate some members for each hospital
    const members = Array.from({ length: 5 }, (_, i) => ({
      memberNumber: `MBR-${h.id}-${Math.floor(100000 + Math.random() * 900000)}`,
      comorbiditiesCount: Math.floor(Math.random() * 4),
      isCompliantPath: Math.random() > 0.3,
      procedureAwaiting: 'Knee Arthroscopy',
      daysWaiting: 10 + i * 5,
      medicalHistory: 'Sample medical history.',
      estimatedCosts: 2500,
      nonComplianceReason: 'Patient Preference',
      leadSurgeon: { name: 'Dr. Smith', specialty: 'Orthopaedics', grade: 'Consultant' },
      treatmentHistory: [{ treatment: 'Physio', date: new Date().toISOString(), outcome: 'Good' }]
    }));
    
    await setDoc(doc(db, "hospitals", h.id), { ...h, members });
  }

  console.log("Seed complete!");
  process.exit(0);
}

seed().catch(err => {
  console.error(err);
  process.exit(1);
});
