# Architecture and threat model

## Components

| Component | Responsibility |
|---|---|
| CI/CD agent | Collect typed release evidence and request a decision |
| T3N SDK client | Authenticate with the operator's DID and encrypt the session |
| `release-sentinel` contract | Read private policy and evaluate every gate inside the TEE |
| `release-policy` KV map | Store the active tenant-owned policy as JSON |
| T3N contract logs | Record decision status and reason count without evidence or thresholds |

## Trust boundaries

The calling agent is not trusted with policy thresholds. It may supply release evidence and receive an approved/blocked response. The T3N host is trusted to enforce the private-map ACL and execute the WASM component inside the TEE.

The contract imports only three host capabilities:

- `tenant-context` to resolve the authenticated tenant namespace
- `kv-store` to read the active private policy
- `logging` to emit a non-sensitive audit line

There is no outbound HTTP capability. A compromised or malformed evidence payload therefore cannot turn the contract into a network proxy.

## Failure behavior

- Invalid evidence: rejected before policy access.
- Missing policy: blocked by a contract error.
- Invalid policy JSON: blocked by a contract error.
- Protected environment: all configured checks must pass.
- Non-governed environment: allowed with the explicit `environment_not_governed` reason.
- Multiple failures: all reason codes are returned in one response.

## Policy evolution

The policy has a revision string that is included in every decision. Operators can update the active KV value independently of the contract binary. Schema-breaking policy changes should ship as a new contract version and policy revision together.

Re-registering a T3N contract allocates a new numeric contract ID. The private-map reader ACL must be updated or recreated with that new ID. `src/setup.ts` deliberately creates the ACL from the registration result rather than hard-coding it.
