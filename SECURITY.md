# Security Policy

## Pre-Audit Status

`TimelockContract` (`contracts/timelock/src/lib.rs`) is unaudited (`v0.1.0`). Do not deploy it to Mainnet with real value before an independent audit.

## Pre-Mainnet Deployment Checklist

Protocol teams preparing `TimelockContract` for production must complete an independent security audit and verify each item below before deploying to Stellar Mainnet (see [docs/configuration.md](docs/configuration.md) for parameter details):

- [ ] **Threshold (`threshold`):** Confirm `1 <= threshold <= owners.len()` is set high enough to prevent unilateral or collusive execution (e.g., 3-of-5 or higher for treasury/upgrade governance) while remaining resilient to lost keys.
- [ ] **Minimum delay (`min_delay`):** Configure `min_delay` within `0..=2_592_000` seconds (up to 30 days) with enough lead time for stakeholders to review queued proposals and react or exit before `eta` (e.g., 24–72 hours for critical upgrades).
- [ ] **Owner keys (`owners`):** Verify every owner `Address` is unique, controlled by an independent signer using hardware wallets or isolated key custody, and tested on Testnet for `propose`, `approve`, `cancel`, and `execute` flows.
- [ ] **WASM hash verification (`wasm_hash`):** Reproducibly build the release WASM binary, pin its 32-byte SHA-256 `wasm_hash` in upgrade proposals, and verify the artifact off-chain with `soroban-timelock hash` / `soroban-timelock verify` before approving.
- [ ] **Storage TTL & monitoring:** Ensure operational monitoring alerts on newly queued proposals, approaching `eta` windows, and instance/persistent storage TTL renewal (`TTL_THRESHOLD` / `TTL_EXTEND_TO`).

## Reporting a Vulnerability

Report security issues privately via [GitHub Private Vulnerability Reporting](https://github.com/soroban-relay-labs/soroban-timelock/security/advisories/new). Expect an initial response within **5 business days**.

## Supply-Chain Safety

- Every PR runs [malware-guard.yml](.github/workflows/malware-guard.yml) and [security.yml](.github/workflows/security.yml).
- PRs adding `.vscode/tasks.json`, auto-run settings, npm lifecycle hooks, external symlinks, or whitespace-hidden payloads fail CI and are closed.
