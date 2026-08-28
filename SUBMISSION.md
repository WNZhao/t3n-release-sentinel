# Superteam Earn submission

## Project title

T3N Release Sentinel — private, auditable software release gates

## What I built

An enterprise CI/CD agent backed by a live Terminal 3 TEE contract. It evaluates release evidence against a tenant-private policy and returns only an approved/blocked decision with safe reason codes. Internal thresholds never leave the enclave.

## Live proof

- DID: `did:t3n:584526c289ce0e919bb5712af615c99ff8887842`
- Contract: `z:584526c289ce0e919bb5712af615c99ff8887842:release-sentinel`
- Active version: `0.1.4`
- Contract ID: `777`
- Private map: `release-policy`, readable only by contract ID 777
- Live calls: one approved decision and one blocked decision

## Why an enterprise would maintain it

- Keeps security and change-management thresholds out of repository CI files.
- Centralizes release policy while allowing many pipelines to submit evidence.
- Returns all failures in one pass, reducing review cycles.
- Emits safe audit records without leaking source evidence or policy values.
- Policy updates do not require a contract rebuild.
- No external API dependency or outbound network capability.

## Submission links

- GitHub: https://github.com/WNZhao/t3n-release-sentinel
- Google Doc: https://docs.google.com/document/d/1m6LNs4XuQlsBWjbCBOikkuYu7q2E8q1aX1TOv8WwuVs/edit?usp=sharing
- Screenshot: https://github.com/WNZhao/t3n-release-sentinel/blob/main/artifacts/screenshots/release-sentinel-live-proof.png
- Onboarding findings: `docs/ONBOARDING_NOTES.md`

## Handover

I can continue maintaining the project after the challenge. A handover is also straightforward: rotate the sandbox/production API key, register a new version under the same short tail, recreate or update the map ACL with the returned contract ID, and seed the active policy through `TenantMapsNamespace.entrySet`.
