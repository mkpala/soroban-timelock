#!/usr/bin/env bash
# Used by the root action.yml. Reads WASM_FILE / EXPECTED_SHA256 from the environment
# (never interpolated into the shell), writes `sha256` and `verified` to $GITHUB_OUTPUT.
set -uo pipefail

cli="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)/dist/cli/index.js"
out="${GITHUB_OUTPUT:-/dev/null}"

if [ -z "${WASM_FILE:-}" ] || [ ! -f "$WASM_FILE" ]; then
  echo "::error::wasm-file '${WASM_FILE:-}' does not exist."
  exit 2
fi

sha="$(node "$cli" hash "$WASM_FILE")" || exit 1
echo "sha256=$sha" >> "$out"
echo "WASM SHA-256: $sha"

if [ -z "${EXPECTED_SHA256:-}" ]; then
  echo "verified=false" >> "$out"
  echo "::error::expected-sha256 is required."
  exit 2
fi

if node "$cli" verify "$WASM_FILE" "$EXPECTED_SHA256"; then
  echo "verified=true" >> "$out"
else
  echo "verified=false" >> "$out"
  echo "::error::WASM hash mismatch: expected $EXPECTED_SHA256, got $sha"
  exit 1
fi
