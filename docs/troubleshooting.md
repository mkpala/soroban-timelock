# Troubleshooting

- **`Error(Contract, #N)`**: the contract returned error code `N`. Look it up in the [Error table](modules/timelock-contract.md#errors).
- **`QuorumNotMet` (#9)**: Ensure at least `threshold` distinct owners have approved the proposal.
- **`DelayNotElapsed` (#10)**: Wait until `ledger.timestamp() >= proposal.eta`.
- **`NotOwner` (#5)**: The signing address is not in `get_config().owners`. Only owners can propose, approve, or cancel.
- **Windows `linker 'link.exe' not found`**: Install Visual Studio Build Tools with *Desktop development with C++*.
