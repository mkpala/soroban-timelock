# soroban-timelock

[![CI](https://github.com/soroban-relay-labs/soroban-timelock/actions/workflows/ci.yml/badge.svg)](https://github.com/soroban-relay-labs/soroban-timelock/actions/workflows/ci.yml)
[![Docs](https://github.com/soroban-relay-labs/soroban-timelock/actions/workflows/docs.yml/badge.svg)](https://github.com/soroban-relay-labs/soroban-timelock/actions/workflows/docs.yml)
[![Security](https://github.com/soroban-relay-labs/soroban-timelock/actions/workflows/security.yml/badge.svg)](https://github.com/soroban-relay-labs/soroban-timelock/actions/workflows/security.yml)
[![Malware guard](https://github.com/soroban-relay-labs/soroban-timelock/actions/workflows/malware-guard.yml/badge.svg)](https://github.com/soroban-relay-labs/soroban-timelock/actions/workflows/malware-guard.yml)
[![License: Apache-2.0](https://img.shields.io/badge/License-Apache--2.0-blue.svg)](./LICENSE)

**An on-chain Soroban governance timelock and M-of-N multisig kit — paired with a TypeScript SDK and WASM SHA-256 verifier CLI — that complements `soroban-sdk` and `@stellar/stellar-sdk` without replacing official Stellar tooling.**

> **Security notice:** `contracts/timelock/src/lib.rs` (`TimelockContract`) is pre-audit (`v0.1.0`). Do not deploy it to Stellar Mainnet with real value before a formal security audit.

---

## Architecture

```text
  Owners (M-of-N) ──▶ TimelockContract (contracts/timelock/src/lib.rs)
                          ├── init(owners, threshold, min_delay)
                          ├── propose(proposer, target, fn, eta, wasm_hash?)
                          ├── approve(owner, proposal_id)
                          ├── cancel(owner, proposal_id)
                          └── execute(executor, proposal_id)   [quorum & eta met]

  Off-chain tooling (src/)
     ├── src/auth/quorum.ts  (validateOwners, computeApprovalQuorum, checkDelayWindow)
     ├── src/sdk/wasm.ts     (computeWasmHash, verifyWasmHash, buildTimelockProposalArgs)
     └── src/cli/index.ts    (hash | verify | check-quorum | check-delay)
```

See [docs/architecture.md](docs/architecture.md) for module boundaries and contract lifecycle.

---

## Quickstart (3 minutes)

Open in the [Dev Container](.devcontainer/devcontainer.json) or run locally with **Node.js 20+** and **Rust** (`wasm32-unknown-unknown`):

```bash
git clone https://github.com/soroban-relay-labs/soroban-timelock.git
cd soroban-timelock
npm run setup
npm test
npm run contract:test
```

Verify a compiled WASM hash or quorum policy from the CLI:

```bash
node dist/cli/index.js check-delay --created 1000 --eta 5000 --min-delay 3600 --now 5000
node dist/cli/index.js hash target/wasm32-unknown-unknown/release/soroban_timelock.wasm
```

### GitHub Action: verify a WASM hash in CI

Drop WASM verification into any workflow (for example release PRs) in one step. The job fails when the digest does not match.

```yaml
- uses: soroban-relay-labs/soroban-timelock@main   # pin a tag or commit SHA in production
  id: wasm
  with:
    wasm-file: target/wasm32-unknown-unknown/release/soroban_timelock.wasm
    expected-sha256: ${{ vars.EXPECTED_WASM_SHA256 }}
- run: echo "verified=${{ steps.wasm.outputs.verified }} sha256=${{ steps.wasm.outputs.sha256 }}"
```

| Input | Required | Default | Description |
|---|---|---|---|
| `wasm-file` | yes | | Path to the compiled `.wasm` file. |
| `expected-sha256` | yes | | Expected 64-character hex SHA-256 digest. |
| `node-version` | no | `20` | Node.js version used to run the CLI. |

| Output | Description |
|---|---|
| `sha256` | Computed SHA-256 digest of the WASM file. |
| `verified` | `true` if the digest matches `expected-sha256`, otherwise `false` (the step also fails). |

---

## Modules

| Module | Label | Owned Paths | Docs |
|---|---|---|---|
| **1 — Timelock Contract** | `module:timelock-contract` | `contracts/timelock/**`, `Cargo.toml` | [docs/modules/timelock-contract.md](docs/modules/timelock-contract.md) |
| **2 — Multisig Auth Logic** | `module:multisig-auth` | `src/auth/quorum.ts`, `src/auth/quorum.test.ts` | [docs/modules/multisig-auth.md](docs/modules/multisig-auth.md) |
| **3 — TypeScript SDK** | `module:ts-sdk` | `src/sdk/wasm.ts`, `src/sdk/wasm.test.ts`, `src/index.ts` | [docs/modules/ts-sdk.md](docs/modules/ts-sdk.md) |
| **4 — Verification CLI** | `module:cli` | `src/cli/index.ts` | [docs/modules/cli.md](docs/modules/cli.md) |
| **5 — Docs & DX** | `module:docs-dx` | `docs/**`, `scripts/**`, `.github/**`, `.devcontainer/**` | [docs/modules/docs-dx.md](docs/modules/docs-dx.md) |

---

## Configuration

| Parameter / Option | Range / Default | Description |
|---|---|---|
| `owners` (`init`) | Non-empty `Vec<Address>` | Unique multisig owner accounts |
| `threshold` (`init`) | `1 <= threshold <= owners.len()` | Required approvals before execution |
| `min_delay` (`init`) | `0..=2_592_000` (30 days) | Minimum delay (seconds) between `propose` and `eta` |
| `TTL_THRESHOLD` / `TTL_EXTEND_TO` | 15 / 30 days (ledgers) | Persistent & instance storage TTL renewal |
| `wasm_hash` (`propose`) | Optional `BytesN<32>` | SHA-256 digest of upgrade WASM |

See [docs/configuration.md](docs/configuration.md) for full details.

---

## Documentation & Community

- [Documentation Index](docs/README.md) — [Install](docs/install.md) · [Configuration](docs/configuration.md) · [Architecture](docs/architecture.md) · [Troubleshooting](docs/troubleshooting.md)
- [ISSUES.md](ISSUES.md) — Scoped backlog mirrored 1:1 to GitHub issues
- [CONTRIBUTING.md](CONTRIBUTING.md) · [SECURITY.md](SECURITY.md) · [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) · [CHANGELOG.md](CHANGELOG.md) · [LICENSE](LICENSE) (Apache-2.0)
