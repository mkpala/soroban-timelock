# Module 1: Timelock Contract (`module:timelock-contract`)

Files: `contracts/timelock/Cargo.toml`, `contracts/timelock/src/lib.rs`, `Cargo.toml`.
Methods: `init`, `propose`, `approve`, `cancel`, `execute`, `get_proposal`, `get_config`.

## Errors

Every fallible method returns `Result<_, Error>`. The codes are defined in `contracts/timelock/src/lib.rs`:

| Code | Variant | Returned by | Meaning |
|---|---|---|---|
| 1 | `AlreadyInitialized` | `init` | `init` was called on a timelock that already has a configuration |
| 2 | `NotInitialized` | `propose`, `approve`, `cancel`, `execute`, `get_config` | The timelock has no configuration yet; call `init` first |
| 3 | `InvalidThreshold` | `init` | `threshold` is 0, there are no owners, or `threshold` is larger than the number of owners |
| 4 | `InvalidDelay` | `init`, `propose` | `min_delay` is over 30 days, or a proposal's `eta` is earlier than now plus `min_delay` |
| 5 | `NotOwner` | `propose`, `approve`, `cancel` | The caller is not one of the configured owners |
| 6 | `ProposalNotFound` | `approve`, `cancel`, `execute`, `get_proposal` | No proposal has that id |
| 7 | `AlreadyApproved` | `approve` | This owner has already approved the proposal (the proposer's approval is recorded by `propose`) |
| 8 | `InvalidStatus` | `approve`, `cancel`, `execute` | The proposal is no longer `Pending`: it was executed or cancelled |
| 9 | `QuorumNotMet` | `execute` | The proposal has fewer than `threshold` approvals |
| 10 | `DelayNotElapsed` | `execute` | The ledger time is still before the proposal's `eta` |

A failed call surfaces the code, not the name:

- In a simulation or transaction result: `HostError: Error(Contract, #5)` means `NotOwner`.
- In Rust tests, the generated client's `try_` methods return `Err(Ok(Error::NotOwner))`.
- From the TypeScript side, match on the `#N` in the error string and look it up in the table above.

Codes are part of the contract's interface: never renumber a variant. Add new ones at the end.
