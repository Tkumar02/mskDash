import { readFileSync, writeFileSync } from "fs";

const data = JSON.parse(readFileSync("./src/assets/patients.json", "utf-8"));

const transformed = data.map((p) => {
  const newMember = {
    memberNumber: p.memberNumber,
    claimNumber: p.claimNumber,
    pathway: p.pathway,
    medicalHistory: p.medicalHistory,
    comorbiditiesCount: p.comorbiditiesCount,
    pathwayMetrics: p.pathwayMetrics,
    estimatedCosts: p.estimatedCosts,
    leadSurgeon: p.leadSurgeon,
    treatmentHistory: p.treatmentHistory,
    daysWaiting: p.pathwayMetrics.daysOnWaitlist,
    presentingComplaint: p.medicalHistory
  };

  if (p.pathway === 'PMI') {
    newMember.hospital = p.hospital;
  }

  // Map 'awaiting'
  if (p.procedureAwaiting) {
    newMember.awaiting = 'procedure';
    newMember.procedureName = p.procedureAwaiting;
  } else {
    // Basic mapping of currentStatus
    if (p.currentStatus === 'consultation') newMember.awaiting = 'consultation';
    else if (p.currentStatus === 'review') newMember.awaiting = 'consultation';
    else newMember.awaiting = 'followup'; 
  }

  return newMember;
});

writeFileSync("./src/assets/patients.json", JSON.stringify(transformed, null, 2));
console.log("Transformed", transformed.length, "patients.");
