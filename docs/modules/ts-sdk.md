# Module 3: TypeScript SDK (`module:ts-sdk`)

Files: `src/sdk/wasm.ts`, `src/sdk/wasm.test.ts`, `src/index.ts`.
Exports: `computeWasmHash`, `verifyWasmHash`, `buildTimelockProposalArgs`.

## `buildTimelockProposalArgs`

Returns the five arguments of `TimelockContract::propose`, in order:

| # | Input | ScVal |
|---|---|---|
| 1 | `proposer` (G… or C… address) | `scvAddress` |
| 2 | `target` | `scvAddress` |
| 3 | `functionName` (1 to 32 characters, trimmed) | `scvSymbol` |
| 4 | `eta` (seconds) | `scvU64` |
| 5 | `wasmHashHex` (optional) | `scvBytes` of the 32-byte digest, or `scvVoid` (`None`) when omitted |

A `wasmHashHex` that is set but not 64 hex characters, including a whitespace-only string, throws instead of being treated as omitted. Owners should not approve an upgrade proposal whose fifth argument is `scvVoid` (see the [threat model](../THREAT_MODEL.md)).
