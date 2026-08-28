import { connectToT3n } from "./t3n.js";

const { client, tenant, tenantDid } = await connectToT3n();
let tenantStatus: unknown;
try {
  tenantStatus = await tenant.tenant.me();
} catch {
  tenantStatus = await tenant.tenant.claim();
}
const usage = await client.getUsage();

console.log(
  JSON.stringify(
    {
      connected: true,
      tenantDid,
      tenantStatus,
      creditsAvailable: usage.balance.available,
    },
    null,
    2,
  ),
);
