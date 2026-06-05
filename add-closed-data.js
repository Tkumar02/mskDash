const fs = require("fs");

const patients = JSON.parse(fs.readFileSync("./src/assets/patients.json", "utf-8"));

const now = new Date();
const getPastDate = (daysAgo) => {
    const d = new Date(now);
    d.setDate(d.getDate() - daysAgo);
    return d.toISOString().split('T')[0];
};

// Add ABC outcome fields to existing patients
const updatedPatients = patients.map(p => {
    if (p.pathway === 'ABC') {
        return {
            ...p,
            abcPathwayComplete: p.claim === 'closed',
            referralIntoPMI: p.claim === 'closed' && Math.random() > 0.7
        };
    }
    return p;
});

// Create 10 closed claims with varied outcomes
const newClosedClaims = Array.from({ length: 10 }, (_, i) => {
    const isABC = i < 5;
    const isDeclined = i % 3 === 0;
    const isPMIReferral = isABC && !isDeclined;

    return {
        memberNumber: `MBR-900${i}`,
        claimNumber: `CLM-500${i}`,
        pathway: isABC ? 'ABC' : 'PMI',
        claim: 'closed',
        openedDate: getPastDate(20 + i),
        closedDate: getPastDate(2 + (i % 5)),
        closureOutcome: isDeclined ? 'declined' : 'completed',
        referralSource: i % 2 === 0 ? 'Private GP' : 'NHS',
        awaiting: 'completed',
        currentStatus: 'Case Finalized',
        hospital: !isABC ? 'Hospital A' : undefined,
        medicalHistory: 'Historical MSK record.',
        comorbiditiesCount: i % 3,
        pathwayMetrics: {
            referralDate: getPastDate(22 + i),
            triageDate: getPastDate(20 + i),
            listingDate: isABC ? null : getPastDate(10 + i),
            daysOnWaitlist: 15,
            isCompliantPath: true,
            nonComplianceReason: null
        },
        estimatedCosts: 2000 + (i * 500),
        leadSurgeon: { name: 'Dr. Historical', specialty: 'Orthopaedics', grade: 'Consultant' },
        treatmentHistory: [
            { treatment: 'Initial Consultation', date: getPastDate(15 + i), outcome: 'Proceeded' }
        ],
        abcPathwayComplete: isABC,
        referralIntoPMI: isPMIReferral,
        daysWaiting: 0,
        presentingComplaint: 'Archived issue'
    };
});

const finalData = [...updatedPatients, ...newClosedClaims];

fs.writeFileSync("./src/assets/patients.json", JSON.stringify(finalData, null, 2));
console.log(`Added 10 closed claims and outcome fields. Total patients: ${finalData.length}`);
