import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import {
  CONTRACT_TAIL,
  CONTRACT_VERSION,
  POLICY_MAP_TAIL,
  releasePolicy,
} from "./config.js";
import { contractDescriptor } from "./descriptor.js";
import { connectToT3n } from "./t3n.js";

const wasmPath = resolve(
  "contract/target/wasm32-wasip2/release/z_release_sentinel.wasm",
);
const wasm = await readFile(wasmPath);
const { tenant, tenantDid } = await connectToT3n();

try {
  await tenant.tenant.me();
} catch {
  await tenant.tenant.claim();
}

const registration = await tenant.contracts.register({
  tail: CONTRACT_TAIL,
  version: CONTRACT_VERSION,
  wasm,
});

await tenant.contracts.setDescriptor({
  tail: CONTRACT_TAIL,
  version: CONTRACT_VERSION,
  descriptor: contractDescriptor,
});

await tenant.maps.create({
  tail: POLICY_MAP_TAIL,
  visibility: "private",
  writers: { only: [] },
  readers: { only: [registration.contract_id] },
});
await tenant.maps.entrySet(POLICY_MAP_TAIL, "active", JSON.stringify(releasePolicy));

const artifactPath = resolve("artifacts/live-registration.json");
await mkdir(dirname(artifactPath), { recursive: true });
await writeFile(
  artifactPath,
  `${JSON.stringify(
    {
      environment: "sandbox",
      tenantDid,
      contract: registration.name,
      contractId: registration.contract_id,
      version: CONTRACT_VERSION,
      policyRevision: releasePolicy.revision,
      generatedAt: new Date().toISOString(),
    },
    null,
    2,
  )}\n`,
);

console.log(
  JSON.stringify(
    {
      registered: true,
      contract: registration.name,
      contractId: registration.contract_id,
      version: CONTRACT_VERSION,
      policyRevision: releasePolicy.revision,
      artifactPath,
    },
    null,
    2,
  ),
);
