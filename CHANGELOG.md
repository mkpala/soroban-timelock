# Changelog

All notable changes to `soroban-timelock` are documented in this file.
Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) · Versioning: [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- Initial `TimelockContract` (`init`, `propose`, `approve`, `cancel`, `execute`, `get_proposal`, `get_config`) with Rust unit tests.
- TypeScript SDK (`validateOwners`, `computeApprovalQuorum`, `checkDelayWindow`, `computeWasmHash`, `verifyWasmHash`, `buildTimelockProposalArgs`) and verification CLI.
- Five-module structure, `docs/`, governance templates, CI, docs check, security/CodeQL, Dependabot, malware guard, and auto-labeler workflows.
- Tagged release workflow (`.github/workflows/release.yml`) building `soroban_timelock.wasm`, verified npm tarball, `SHA256SUMS.txt`, and a draft GitHub Release on `v*.*.*` tags.
- Error codes #1 to #10 documented in `docs/modules/timelock-contract.md`, with the methods that return each. `npm run docs:check` fails if the table drifts from `contracts/timelock/src/lib.rs`.

## [0.1.0] - 2026-12-26

### Added
- Initial public release scaffold.
