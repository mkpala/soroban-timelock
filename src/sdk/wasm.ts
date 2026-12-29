/** Checks whether bytes start with the 4-byte WebAssembly magic header (\0asm). */
export function isValidWasmBinary(bytes: Uint8Array): boolean {
  return bytes.length >= 4 && bytes[0] === 0x00 && bytes[1] === 0x61 && bytes[2] === 0x73 && bytes[3] === 0x6d;
}

import crypto from "node:crypto";
import { Address, nativeToScVal, xdr } from "@stellar/stellar-sdk";

export interface ProposalScValInput {
  proposer: string;
  target: string;
  functionName: string;
  eta: bigint | number;
  wasmHashHex?: string;
}

/**
 * Computes the lowercase hex SHA-256 hash of a compiled Soroban WASM binary.
 */
export function computeWasmHash(wasmBytes: Uint8Array): string {
  return crypto.createHash("sha256").update(wasmBytes).digest("hex");
}

/**
 * Verifies a compiled WASM binary against an expected 64-character hex SHA-256 hash.
 */
export function verifyWasmHash(
  wasmBytes: Uint8Array,
  expectedHex: string,
): { match: boolean; actual: string; expected: string } {
  const expected = expectedHex.trim().toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(expected)) {
    throw new Error("Expected WASM hash must be a 64-character hex SHA-256 digest.");
  }
  const actual = computeWasmHash(wasmBytes);
  return { match: actual === expected, actual, expected };
}

/**
 * Builds typed Soroban ScVal arguments matching TimelockContract::propose:
 * `[proposer, target, function_name, eta, wasm_hash]`.
 *
 * `wasmHashHex` is optional. When it is left out (or `undefined`) the fifth
 * argument is `scvVoid`, which the contract reads as `Option::None`; when it is
 * set it must be a 64-character hex digest (trimmed, any case) and is encoded
 * as `scvBytes`.
 */
export function buildTimelockProposalArgs(input: ProposalScValInput): xdr.ScVal[] {
  const functionName = input.functionName.trim();
  if (functionName.length === 0 || input.functionName.length > 32) {
    throw new Error("functionName must be a non-empty string of at most 32 characters.");
  }

  const args: xdr.ScVal[] = [
    new Address(input.proposer).toScVal(),
    new Address(input.target).toScVal(),
    xdr.ScVal.scvSymbol(functionName),
    nativeToScVal(BigInt(input.eta), { type: "u64" }),
  ];

  if (input.wasmHashHex) {
    const clean = input.wasmHashHex.trim().toLowerCase();
    if (!/^[0-9a-f]{64}$/.test(clean)) {
      throw new Error("wasmHashHex must be a 64-character hex SHA-256 digest.");
    }
    args.push(xdr.ScVal.scvBytes(Buffer.from(clean, "hex")));
  } else {
    args.push(xdr.ScVal.scvVoid());
  }

  return args;
}
