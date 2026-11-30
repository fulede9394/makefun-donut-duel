// Donut Duel — 1 kg high-protein donut recipe.
// Builds the recipe text from a config object, sanity-checks the
// baker's percentages, and writes it to /output/entry.txt.

import * as fs from "node:fs";
import { join } from "node:path";

const OUTPUT_DIR = "/output";
const OUTPUT_FILE = join(OUTPUT_DIR, "entry.txt");

// Every amount is in grams (milk in ml, treated as grams for the dough total).
const RECIPE = {
  title: "GOLDEN HIGH-PROTEIN DONUTS - 1 kg flour, makes 24",
  flourGrams: 1000,
  proteinPercent: "12-13%",
  ingredients: [
    { name: "high-protein flour", amount: 1000, unit: "g" },
    { name: "instant yeast (or 25 g fresh)", amount: 11, unit: "g" },
    { name: "sugar", amount: 100, unit: "g" },
    { name: "eggs", amount: 3, unit: "", note: "~150 g" },
    { name: "milk", amount: 500, unit: "ml" },
    { name: "butter", amount: 90, unit: "g" },
    { name: "salt", amount: 18, unit: "g" },
  ],
  // Baker's percentages (flour = 100%): yeast 1.1, sugar 10, eggs 15,
  // milk 50, butter 9, salt 1.8. Total dough ~1869 g.
  expectedPercents: {
    yeast: 1.1,
    sugar: 10,
    eggs: 15,
    milk: 50,
    butter: 9,
    salt: 1.8,
  },
  sections: [
    "GOLDEN HIGH-PROTEIN DONUTS - 1 kg flour, makes 24",
    "INGREDIENTS: 1000 g high-protein flour (12-13% protein); 11 g instant yeast (or 25 g fresh); 100 g sugar; 3 eggs (~150 g); 500 ml milk; 90 g butter; 18 g salt.",
    "METHOD: 1. Mix flour, yeast, sugar, salt. Add eggs and warm milk; knead 10-12 min until smooth and elastic (windowpane test). 2. Work in butter, knead 3-4 min, rest 10 min to relax strong flour. 3. Proof 60-90 min at 26-28 C until doubled. 4. Roll 1.5 cm thick, cut rings, proof 30-45 min until puffy. 5. Fry at 170-180 C, 60-90 s per side, until golden. Drain on a rack.",
    "TOPPINGS: Vanilla glaze: 150 g icing sugar, 3 tbsp milk, 1 tsp vanilla; dip warm donuts. Cinnamon sugar: toss warm donuts in 100 g sugar + 2 tsp cinnamon.",
    "TIPS: 1. Not greasy: keep oil 170-180 C; cool oil soaks in, hot oil burns outside. 2. Full rise: poke test - dent springs back slowly = ready; collapses = over-proofed. 3. Stay fluffy: don't over-knead after butter; fry small batches so oil stays hot.",
  ],
};

function bakersPercent(amount: number): number {
  return (amount / RECIPE.flourGrams) * 100;
}

function checkPercents(): string[] {
  const problems: string[] = [];
  const lookup: Record<string, number> = {
    yeast: 11,
    sugar: 100,
    eggs: 150,
    milk: 500,
    butter: 90,
    salt: 18,
  };
  for (const [key, expected] of Object.entries(RECIPE.expectedPercents)) {
    const got = bakersPercent(lookup[key]);
    if (Math.abs(got - expected) > 0.05) {
      problems.push(`${key}: got ${got.toFixed(2)}%, expected ${expected}%`);
    }
  }
  return problems;
}

function composeEntry(): string {
  return RECIPE.sections.join("\n\n") + "\n";
}

function validate(entry: string): string[] {
  const problems: string[] = [];
  const chars = [...entry].length;
  if (chars < 1 || chars > 1000) {
    problems.push(`entry is ${chars} chars, must be 1-1000`);
  }
  if (entry.trim().length === 0) {
    problems.push("entry is only whitespace");
  }
  // Every required ingredient and the fry temperature must appear.
  const required = ["flour", "yeast", "sugar", "eggs", "milk", "butter", "salt", "170-180"];
  for (const word of required) {
    if (!entry.toLowerCase().includes(word)) {
      problems.push(`entry missing "${word}"`);
    }
  }
  // Must be valid UTF-8 round-trip.
  if (Buffer.from(entry, "utf8").toString("utf8") !== entry) {
    problems.push("entry is not clean UTF-8");
  }
  problems.push(...checkPercents());
  return problems;
}

function persistEntry(entry: string): void {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  fs.writeFileSync(OUTPUT_FILE, entry, "utf8");
}

function main(): void {
  const entry = composeEntry();
  const problems = validate(entry);
  if (problems.length > 0) {
    for (const p of problems) console.error("FAIL: " + p);
    process.exit(1);
  }
  persistEntry(entry);
  const doughTotal =
    1000 + 11 + 100 + 150 + 500 + 90 + 18;
  console.log(`wrote ${OUTPUT_FILE}: ${[...entry].length} chars`);
  console.log(`dough total ~${doughTotal} g; yeast 1.1%, sugar 10%, eggs 15%, milk 50%, butter 9%, salt 1.8%`);
}

main();
