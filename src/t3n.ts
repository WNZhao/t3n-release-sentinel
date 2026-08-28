import {
  T3nClient,
  TenantClient,
  createEthAuthInput,
  eth_get_address,
  fetchTrustedManifest,
  getNodeUrl,
  loadWasmComponent,
  metamask_sign,
  setEnvironment,
} from "@terminal3/t3n-sdk";
import { loadEnvironment } from "./config.js";

// The published SDK is minified to a single line; compact stacks keep CLI
// failures readable instead of printing the entire bundle.
Error.stackTraceLimit = 0;

export async function connectToT3n() {
  const { T3N_API_KEY: privateKey } = loadEnvironment();
  setEnvironment("sandbox");
  const address = eth_get_address(privateKey);
  const client = new T3nClient({
    trustAnchor: await fetchTrustedManifest("sandbox"),
    wasmComponent: await loadWasmComponent(),
    handlers: {
      EthSign: metamask_sign(address, undefined, privateKey),
    },
  });

  await client.handshake();
  const authenticated = await client.authenticate(createEthAuthInput(address));
  const tenantDid = authenticated.value;
  const tenant = new TenantClient({
    environment: "sandbox",
    baseUrl: getNodeUrl(),
    endpoint: getNodeUrl(),
    t3n: client,
    tenantDid,
  });

  return { client, tenant, tenantDid };
}
