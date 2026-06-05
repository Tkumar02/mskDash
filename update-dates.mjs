import { readFileSync, writeFileSync } from "fs";

// Load the actual data
const data = JSON.parse(readFileSync("./src/assets/patients.json", "utf-8"));

// Update dates to be recent (relative to June 2026) to test the 7-day window
const now = new Date();
const getRecentDate = (daysAgo: number) => {
    const d = new Date(now);
    d.setDate(d.getDate() - daysAgo);
    return d.toISOString().split('T')[0];
};

const transformed = data.map((p: any, index: number) => {
  // Let's force some to be recent to test the logic
  const isRecent = index < 5;
  const openedDate = isRecent ? getRecentDate(2) : p.openedDate;
  const closedDate = isRecent ? getRecentDate(1) : p.closedDate;
  
  const newMember = {
    ...p,
    openedDate,
    closedDate,
    claim: isRecent && index === 0 ? 'closed' : p.claim,
    closureOutcome: isRecent && index === 0 ? 'declined' : p.closureOutcome
  };

  return newMember;
});

writeFileSync("./src/assets/patients.json", JSON.stringify(transformed, null, 2));
console.log("Transformed", transformed.length, "patients with updated dates for testing.");
