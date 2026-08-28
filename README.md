# T3N Release Sentinel

Release Sentinel is a privacy-preserving release gate for software teams. A CI/CD agent sends release evidence to a Rust/WASM contract running inside Terminal 3's trusted execution environment (TEE). The contract reads the company's private policy, decides whether the release may proceed, and returns only safe reason codes—not the confidential thresholds.

The project is live on the T3N sandbox:

- Tenant DID: `did:t3n:584526c289ce0e919bb5712af615c99ff8887842`
- Contract: `z:584526c289ce0e919bb5712af615c99ff8887842:release-sentinel`
- Version: `0.1.4`
- Contract ID: `777`
- Verified outcomes: one approved release and one blocked release with eight policy failures

See [live proof](artifacts/live-proof.json) and [submission notes](SUBMISSION.md).

## Why this is useful

Release rules often reveal internal risk posture: minimum coverage, acceptable vulnerability counts, required approvals, protected branches, and change-management requirements. Hard-coding those values into a CI workflow exposes them to every repository and automation process.

Release Sentinel keeps one tenant-owned policy in a private T3N KV map. The agent can ask for a decision, but cannot read the thresholds. The TEE contract is the only reader allowed by the map ACL.

## Flow

```mermaid
sequenceDiagram
    participant CI as CI/CD Agent
    participant SDK as T3N SDK + DID Auth
    participant TEE as Release Sentinel WASM
    participant KV as Private release-policy KV
    participant Audit as T3N Audit Log

    CI->>SDK: release evidence JSON
    SDK->>TEE: evaluate-release
    TEE->>KV: read active policy
    KV-->>TEE: confidential thresholds
    TEE->>TEE: evaluate all gates
    TEE->>Audit: approved/blocked + reason count
    TEE-->>CI: decision + safe reason codes
```

## Evidence checked

- protected environment and allowed branch
- test result and coverage
- critical and high vulnerability counts
- reviewer approvals
- rollback-plan availability
- change-ticket presence

The contract evaluates every rule in one pass so a blocked response is actionable. It truncates commit hashes and never returns private threshold values.

## Quick start

Prerequisites: Node.js 20+, Rust, `wasm32-wasip2`, and a free T3N sandbox key from the [Terminal 3 ADK page](https://terminal3.io/products/agent-developer-kit).

```bash
npm install
rustup target add wasm32-wasip2
export T3N_API_KEY="your-sandbox-key"

npm run check
npm run contract:build
npm run connect
npm run setup
npm run demo
```

Evaluate one evidence file:

```bash
npm run evaluate -- examples/release-approved.json
npm run evaluate -- examples/release-blocked.json
```

Verify the live contract inventory and audit records:

```bash
npm run verify:live
```

## Example decisions

Approved:

```json
{
  "approved": true,
  "policy_revision": "2026-08-28.1",
  "service": "checkout-api",
  "environment": "production",
  "commit_sha": "8f31b5e7a996",
  "reasons": ["all_policy_checks_passed"]
}
```

Blocked:

```json
{
  "approved": false,
  "policy_revision": "2026-08-28.1",
  "service": "checkout-api",
  "environment": "production",
  "commit_sha": "badc0ffee0dd",
  "reasons": [
    "branch_not_allowed",
    "tests_failed",
    "coverage_below_policy",
    "critical_vulnerability_limit_exceeded",
    "high_vulnerability_limit_exceeded",
    "insufficient_approvals",
    "rollback_plan_missing",
    "change_ticket_missing"
  ]
}
```

## Repository layout

```text
contract/             Rust/WASM TEE contract and WIT interfaces
src/                  T3N connection, setup, evaluation, and verification CLIs
examples/             approved and blocked release evidence
test/                 TypeScript input validation tests
artifacts/             sanitized live proof and decision outputs
docs/                 architecture and onboarding findings
```

## Maintainability

- The policy is data, not code. Update the `active` KV entry without rebuilding the contract.
- JSON Schema is published with the T3N contract descriptor for tool discovery.
- Pure Rust policy logic has native unit tests; TypeScript validates inputs before network calls.
- Contract logs contain only the decision and reason count.
- A missing or malformed protected policy fails closed.
- Secrets stay in environment variables and are ignored by Git.

## Security boundaries

- Never commit `T3N_API_KEY` or place it in evidence JSON.
- The policy map is private, write-disabled for contract callers, and readable only by the registered contract ID.
- The contract has no outbound HTTP capability, reducing its attack surface.
- T3N authenticates the operator through a `did:t3n` identity and records contract activity.

## Verification

```bash
npm run check
```

Current automated suite:

- 2 TypeScript schema tests
- 5 Rust policy/contract tests
- TypeScript strict typecheck
- Rust Clippy with warnings denied
- optimized `wasm32-wasip2` build (about 148 KB)
- live sandbox approved and blocked calls

## Documentation

- [Architecture and threat model](docs/ARCHITECTURE.md)
- [T3N onboarding findings](docs/ONBOARDING_NOTES.md)
- [Bounty submission summary](SUBMISSION.md)

Built for the Terminal 3 Network agent challenge on Superteam Earn.
