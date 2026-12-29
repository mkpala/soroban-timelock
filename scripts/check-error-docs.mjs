// Fails when the Error table in docs/modules/timelock-contract.md no longer
// matches `pub enum Error` in contracts/timelock/src/lib.rs.
import fs from "node:fs";

const source = fs.readFileSync("contracts/timelock/src/lib.rs", "utf-8");
const docs = fs.readFileSync("docs/modules/timelock-contract.md", "utf-8");

const body = source.match(/pub enum Error\s*\{([^}]*)\}/)?.[1];
if (!body) {
  console.error("No `pub enum Error` found in contracts/timelock/src/lib.rs.");
  process.exit(1);
}
const inSource = new Map(
  [...body.matchAll(/^\s*(\w+)\s*=\s*(\d+)\s*,?/gm)].map((m) => [Number(m[2]), m[1]]),
);
const inDocs = new Map(
  [...docs.matchAll(/^\|\s*(\d+)\s*\|\s*`(\w+)`\s*\|/gm)].map((m) => [Number(m[1]), m[2]]),
);

const errors = [];
for (const [code, name] of inSource) {
  if (!inDocs.has(code)) errors.push(`Error #${code} (${name}) is not documented.`);
  else if (inDocs.get(code) !== name) errors.push(`Error #${code} is ${name} in lib.rs but ${inDocs.get(code)} in the docs.`);
}
for (const [code, name] of inDocs) {
  if (!inSource.has(code)) errors.push(`The docs list Error #${code} (${name}), which lib.rs does not define.`);
}

if (errors.length > 0) {
  for (const e of errors) console.error(e);
  process.exit(1);
}
console.log(`Error table matches lib.rs (${inSource.size} variants).`);
