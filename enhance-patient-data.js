const fs = require("fs");

const patients = JSON.parse(fs.readFileSync("./src/assets/patients.json", "utf-8"));

const jointSites = ["Knee", "Hip", "Shoulder", "Ankle", "Spine"];
const jointSides = ["Left", "Right", "Bilateral"];
const locations = ["London", "Manchester", "Birmingham", "Leeds", "Glasgow"];
const genders = ["Male", "Female"];

const enhanced = patients.map(p => {
    // Generate demographics if missing
    const demographics = p.demographics || {
        age: Math.floor(Math.random() * 50) + 25,
        gender: genders[Math.floor(Math.random() * genders.length)],
        bmi: Math.round((20 + Math.random() * 15) * 10) / 10,
        location: locations[Math.floor(Math.random() * locations.length)]
    };

    // Generate clinical scores if missing
    const clinicalScores = p.clinicalScores || {
        oxfordScore: Math.floor(Math.random() * 30) + 10,
        eq5d: Math.round(Math.random() * 100) / 100,
        painVas: Math.floor(Math.random() * 8) + 2
    };

    // Joint info
    const jointSite = p.jointSite || jointSites[Math.floor(Math.random() * jointSites.length)];
    const jointSide = p.jointSide || jointSides[Math.floor(Math.random() * jointSides.length)];

    return {
        ...p,
        demographics,
        clinicalScores,
        jointSite,
        jointSide
    };
});

fs.writeFileSync("./src/assets/patients.json", JSON.stringify(enhanced, null, 2));
console.log(`Enhanced ${enhanced.length} patients with full metrics.`);
