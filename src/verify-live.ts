import { CONTRACT_TAIL, CONTRACT_VERSION } from "./config.js";
import { connectToT3n } from "./t3n.js";

const { client, tenant, tenantDid } = await connectToT3n();
const inventory = await tenant.contracts.listDetailed({ limit: 50 });
const contract = inventory.contracts.find(
  (entry) => entry.short_name === CONTRACT_TAIL,
);
const logs = await tenant.contracts.logs(CONTRACT_TAIL, { limit: 10 });
const usage = await client.getUsage();

console.log(
  JSON.stringify(
    {
      verifiedAt: new Date().toISOString(),
      environment: "sandbox",
      tenantDid,
      expectedVersion: CONTRACT_VERSION,
      contract,
      decisionLogs: logs.entries.map((entry) => ({
        level: entry.level,
        message: entry.message,
      })),
      creditsAvailable: usage.balance.available,
    },
    null,
    2,
  ),
);
