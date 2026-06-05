const fs = require("fs");

const patients = JSON.parse(fs.readFileSync("./src/assets/patients.json", "utf-8"));

const now = new Date();
const getPastDate = (daysAgo) => {
    const d = new Date(now);
    d.setDate(d.getDate() - daysAgo);
    return d.toISOString().split('T')[0];
};

const updatedPatients = patients.map(p => {
    if (p.pathway === 'ABC' && p.claim === 'closed') {
        const treatments = [];
        
        // Randomly assign combinations of treatments
        const roll = Math.random();
        
        if (roll < 0.3) {
            // Case 1: Physio only
            treatments.push({ treatment: "Completed Physiotherapy Course", date: getPastDate(10), outcome: "Full Recovery" });
        } else if (roll < 0.6) {
            // Case 2: Consultation + Physio
            treatments.push({ treatment: "Specialist Consultation", date: getPastDate(20), outcome: "Recommended Physio" });
            treatments.push({ treatment: "Physiotherapy Rehabilitation", date: getPastDate(5), outcome: "Improved" });
        } else if (roll < 0.8) {
            // Case 3: Consultation + Diagnostic
            treatments.push({ treatment: "Clinical Consultation", date: getPastDate(25), outcome: "Ordered MRI" });
            treatments.push({ treatment: "Diagnostic MRI Scan", date: getPastDate(15), outcome: "Clear" });
        } else {
            // Case 4: All three
            treatments.push({ treatment: "Triage Consultation", date: getPastDate(30), outcome: "Referred" });
            treatments.push({ treatment: "Physiotherapy Initial", date: getPastDate(20), outcome: "Ongoing" });
            treatments.push({ treatment: "Diagnostic X-Ray", date: getPastDate(10), outcome: "Confirmed Alignment" });
        }

        return {
            ...p,
            treatmentHistory: treatments
        };
    }
    return p;
});

fs.writeFileSync("./src/assets/patients.json", JSON.stringify(updatedPatients, null, 2));
console.log(`Updated treatment histories for closed ABC claims.`);
