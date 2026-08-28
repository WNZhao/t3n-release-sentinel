import { CONTRACT_TAIL, CONTRACT_VERSION } from "./config.js";
import { contractDescriptor } from "./descriptor.js";
import { connectToT3n } from "./t3n.js";

const { tenant } = await connectToT3n();
await tenant.contracts.setDescriptor({
  tail: CONTRACT_TAIL,
  version: CONTRACT_VERSION,
  descriptor: contractDescriptor,
});
console.log(JSON.stringify({ descriptorPublished: true, version: CONTRACT_VERSION }));
