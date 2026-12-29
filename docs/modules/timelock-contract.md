# Module 1: Timelock Contract (`module:timelock-contract`)

Files: `contracts/timelock/Cargo.toml`, `contracts/timelock/src/lib.rs`, `Cargo.toml`.
Methods: `init`, `propose`, `approve`, `cancel`, `execute`, `get_proposal`, `get_config`.

## Errors

Every fallible method returns `Result<_, Error>`. The codes are defined in `contracts/timelock/src/lib.rs`:

| Code | Variant | Meaning |
|---|---|---|
| 1 | `AlreadyInitialized` | `init` was called on a timelock that already has a configuration |
| 2 | `NotInitialized` | The timelock has no configuration yet; call `init` first |
| 3 | `InvalidThreshold` | `threshold` is 0, there are no owners, or `threshold` is larger than the number of owners |
| 4 | `InvalidDelay` | `min_delay` is over 30 days, or a proposal's `eta` is earlier than now plus `min_delay` |
| 5 | `NotOwner` | The caller is not one of the configured owners |
