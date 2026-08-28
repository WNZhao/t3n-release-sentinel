import { readFile } from "node:fs/promises";
import { CONTRACT_TAIL, CONTRACT_VERSION } from "./config.js";
import { releaseDecisionSchema, releaseEvidenceSchema } from "./evidence.js";
import { connectToT3n } from "./t3n.js";

const inputPath = process.argv[2];
if (!inputPath) {
  throw new Error("Usage: npm run evaluate -- <release-evidence.json>");
}

const evidence = releaseEvidenceSchema.parse(
  JSON.parse(await readFile(inputPath, "utf8")),
);
const { tenant } = await connectToT3n();
const raw = await tenant.contracts.execute(CONTRACT_TAIL, {
  version: CONTRACT_VERSION,
  functionName: "evaluate-release",
  input: evidence,
});
const decision = releaseDecisionSchema.parse(raw);
console.log(JSON.stringify(decision, null, 2));
