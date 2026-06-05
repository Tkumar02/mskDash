const fs = require("fs");

const data = JSON.parse(fs.readFileSync("./src/assets/patients.json", "utf-8"));

const now = new Date();
const getRecentDate = (daysAgo) => {
    const d = new Date(now);
    d.setDate(d.getDate() - daysAgo);
    return d.toISOString().split('T')[0];
};

const transformed = data.map((p, index) => {
  const isRecent = index < 5;
  const openedDate = isRecent ? getRecentDate(2) : p.openedDate;
  const closedDate = isRecent ? getRecentDate(1) : p.closedDate;
  
  return {
    ...p,
    openedDate,
    closedDate,
    claim: isRecent && index === 0 ? 'closed' : p.claim,
    closureOutcome: isRecent && index === 0 ? 'declined' : p.closureOutcome
  };
});

fs.writeFileSync("./src/assets/patients.json", JSON.stringify(transformed, null, 2));
console.log("Transformed", transformed.length, "patients with updated dates for testing.");
