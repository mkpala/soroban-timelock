import assert from "node:assert/strict";
import test from "node:test";
import { Keypair, scValToNative } from "@stellar/stellar-sdk";
import { buildTimelockProposalArgs, computeWasmHash, isValidWasmBinary, verifyWasmHash } from "./wasm.js";

test("computeWasmHash and verifyWasmHash match SHA-256 digests", () => {
  const sample = new Uint8Array([0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00]);
  const hash = computeWasmHash(sample);
  assert.equal(hash.length, 64);
  assert.equal(verifyWasmHash(sample, hash).match, true);
  assert.equal(verifyWasmHash(sample, "0".repeat(64)).match, false);
});

test("buildTimelockProposalArgs encodes typed ScVal args", () => {
  const proposer = Keypair.random().publicKey();
  const target = "CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC";
  const args = buildTimelockProposalArgs({
    proposer,
    target,
    functionName: "upgrade",
    eta: 3600,
    wasmHashHex: "ab".repeat(32),
  });
  assert.equal(args.length, 5);
  assert.equal(args[3]?.switch().name, "scvU64");
  assert.equal(args[4]?.switch().name, "scvBytes");
});

const PROPOSER = Keypair.random().publicKey();
const TARGET = "CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC";

test("buildTimelockProposalArgs encodes an omitted wasmHashHex as scvVoid", () => {
  const args = buildTimelockProposalArgs({
    proposer: PROPOSER,
    target: TARGET,
    functionName: "set_admin",
    eta: 3600,
  });
  assert.equal(args.length, 5);
  assert.equal(args[4]?.switch().name, "scvVoid");

  // Passing undefined explicitly is the same as leaving it out.
  const explicit = buildTimelockProposalArgs({
    proposer: PROPOSER,
    target: TARGET,
    functionName: "set_admin",
    eta: 3600,
    wasmHashHex: undefined,
  });
  assert.equal(explicit[4]?.switch().name, "scvVoid");
});

test("buildTimelockProposalArgs rejects blank or overly long functionName", () => {
  const proposer = Keypair.random().publicKey();
  const target = "CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC";

  for (const functionName of ["", "   ", "a".repeat(33)]) {
    assert.throws(
      () => buildTimelockProposalArgs({ proposer, target, functionName, eta: 3600 }),
      /functionName must be a non-empty string of at most 32 characters\./,
    );
  }

  const maxLenArgs = buildTimelockProposalArgs({
    proposer,
    target,
    functionName: "a".repeat(32),
    eta: 3600,
  });
  assert.equal(maxLenArgs.length, 5);
  assert.equal(maxLenArgs[2]?.switch().name, "scvSymbol");
});

test("isValidWasmBinary detects \0asm magic header", () => {
  assert.equal(isValidWasmBinary(new Uint8Array([0x00, 0x61, 0x73, 0x6d, 0x01])), true);
  assert.equal(isValidWasmBinary(new Uint8Array([0x74, 0x65, 0x78, 0x74])), false);
});

test("buildTimelockProposalArgs keeps the first four args when wasmHashHex is omitted", () => {
  const args = buildTimelockProposalArgs({ proposer: PROPOSER, target: TARGET, functionName: "set_admin", eta: 3600 });
  assert.deepEqual(
    args.map((a) => a.switch().name),
    ["scvAddress", "scvAddress", "scvSymbol", "scvU64", "scvVoid"],
  );
});

test("buildTimelockProposalArgs omitted wasmHashHex decodes to null, matching Option::None", () => {
  const args = buildTimelockProposalArgs({ proposer: PROPOSER, target: TARGET, functionName: "set_admin", eta: 3600 });
  assert.equal(scValToNative(args[4]!), null);
  assert.equal(scValToNative(args[3]!), 3600n);
  assert.equal(scValToNative(args[2]!), "set_admin");
});

test("buildTimelockProposalArgs normalizes an uppercase or padded wasmHashHex", () => {
  const args = buildTimelockProposalArgs({
    proposer: PROPOSER,
    target: TARGET,
    functionName: "upgrade",
    eta: 3600,
    wasmHashHex: `  ${"AB".repeat(32)}\n`,
  });
  assert.equal(args[4]?.switch().name, "scvBytes");
  assert.equal(Buffer.from(args[4]!.bytes()).toString("hex"), "ab".repeat(32));
});

test("buildTimelockProposalArgs rejects a wasmHashHex that is not a SHA-256 digest", () => {
  // A whitespace-only hash is set but empty, so it is rejected rather than
  // silently treated as omitted.
  for (const wasmHashHex of ["ab".repeat(31), "zz".repeat(32), "   "]) {
    assert.throws(
      () => buildTimelockProposalArgs({ proposer: PROPOSER, target: TARGET, functionName: "upgrade", eta: 3600, wasmHashHex }),
      /wasmHashHex must be a 64-character hex SHA-256 digest\./,
    );
  }
});

test("buildTimelockProposalArgs passes a computed WASM hash through unchanged", () => {
  const wasm = new Uint8Array([0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00]);
  const hash = computeWasmHash(wasm);
  const args = buildTimelockProposalArgs({ proposer: PROPOSER, target: TARGET, functionName: "upgrade", eta: 3600, wasmHashHex: hash });
  assert.equal(Buffer.from(scValToNative(args[4]!) as Uint8Array).toString("hex"), hash);
  assert.equal(verifyWasmHash(wasm, hash).match, true);
});
