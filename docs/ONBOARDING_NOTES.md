# T3N onboarding findings

Environment: macOS, Node.js 24, Rust 1.94, `@terminal3/t3n-sdk` 5.2.0, T3N sandbox, 2026-08-28.

## What worked well

- Google signup, DID issuance, API key, and 20,000 test credits were immediate.
- `fetchTrustedManifest("sandbox")` made the authenticated handshake straightforward.
- `wasm32-wasip2` produced a valid component without `cargo-component`.
- Contract registration, private KV maps, descriptor publication, execution, inventory, and logs all worked end to end.
- Error messages from control-plane validation were specific enough to fix payloads quickly.

## Friction and reproducible improvements

### 1. Descriptor requirements are not documented with a complete example

`TenantClient.contracts.setDescriptor()` accepts an open-ended `unknown` descriptor type. The public walkthrough does not show the required function fields. Publishing a minimal descriptor produced one validation error at a time:

1. `auth` must be an object
2. `params_schema` must be an object
3. `returns` must be an object
4. `errors` must be an array
5. `examples` must be an array

Recommendation: publish one copyable descriptor example and export a strict `FunctionDescriptorEntry` type containing these required fields.

### 2. Environment naming is inconsistent across current material

The product page and SDK 5.2.0 use `sandbox`, while parts of the quickstart and older examples refer to `testnet`. Both concepts point developers toward the public test environment, but the naming creates avoidable uncertainty.

Recommendation: use `sandbox` in current docs and add one migration note for older `testnet` examples.

### 3. Unhandled SDK errors print the entire minified bundle

The ESM distribution is minified onto a very large single line. A normal unhandled stack trace can print more than a megabyte of source before the useful `RpcError` message.

Workaround used here: `Error.stackTraceLimit = 0` in the CLI integration.

Recommendation: publish source maps with readable line boundaries, or document a compact CLI error wrapper.

### 4. Re-registration makes ACL recovery awkward

Each registration returns a new numeric contract ID, which is needed for private-map readers. The current docs note that there is no API to retrieve the active ID later. If setup fails after registration but before persisting the ID, the safe recovery is another version bump and registration.

Recommendation: include `contract_id` in `contracts.listDetailed()` or add `contracts.get()`.

## Documentation pages used

- [Quickstart](https://docs.terminal3.io/developers/adk/get-started/quickstart)
- [Build a TEE contract](https://docs.terminal3.io/developers/adk/get-started/walkthrough/build-contract)
- [Register a TEE contract](https://docs.terminal3.io/developers/adk/get-started/walkthrough/register-contract)
- [AI coding assistants](https://docs.terminal3.io/developers/adk/support/ai-coding-assistants)
