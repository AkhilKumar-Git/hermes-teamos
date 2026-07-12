import fs from "node:fs";
const seed = JSON.parse(fs.readFileSync("docs/seed/teammates.seed.json", "utf8"));
for (const t of seed.teammates) {
  if (!t.name || !t.currentRole || !t.personaLean) throw new Error(`Bad teammate seed: ${JSON.stringify(t)}`);
}
console.log(`Seed OK: ${seed.teammates.length} teammates`);
