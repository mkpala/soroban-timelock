# Module 5: Docs & DX (`module:docs-dx`)

Files: `docs/`, `scripts/`, `.github/`, `.devcontainer/`.
Checks: `npm run lint`, `npm run docs:check`, `npm run contract:format`.

## Tagged Releases

`.github/workflows/release.yml` runs on `v*.*.*` tags, runs CI checks, builds `soroban_timelock.wasm`, packs and smoke-tests the npm tarball (`.tgz`), writes `SHA256SUMS.txt`, and creates a draft GitHub Release with all three artifacts attached.
