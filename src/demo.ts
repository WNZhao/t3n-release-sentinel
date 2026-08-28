import { spawnSync } from "node:child_process";
import { resolve } from "node:path";

for (const fixture of ["release-approved.json", "release-blocked.json"]) {
  const result = spawnSync(
    process.execPath,
    ["--import", "tsx", "src/evaluate.ts", resolve("examples", fixture)],
    { encoding: "utf8", env: process.env },
  );
  if (result.status !== 0) {
    throw new Error(result.stderr || `evaluation failed for ${fixture}`);
  }
  console.log(`\n=== ${fixture} ===`);
  console.log(result.stdout.trim());
}
