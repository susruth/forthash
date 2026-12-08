---
# DUMMY POST: uses every supported element so the layout can be reviewed. Delete this folder before publishing.
title: Reviewing upgradeable contracts
summary: What changes when the code behind an address can change.
category: Upgrade safety
date: 2026-12-08
author: FortHash Research
intro: An upgradeable contract separates the address users trust from the code that runs behind it. A review has to cover both, and the path between them.
cover: pantheon
takeaway: Trace who can upgrade. Compare storage slot by slot. Test the upgrade as it will run.
references:
  - title: "OpenZeppelin: proxy upgrade pattern"
    url: https://docs.openzeppelin.com/upgrades-plugins/proxies
  - title: "OpenZeppelin: writing upgradeable contracts"
    url: https://docs.openzeppelin.com/upgrades-plugins/writing-upgradeable
  - title: "EIP-1967: proxy storage slots"
    url: https://eips.ethereum.org/EIPS/eip-1967
---

Most production protocols ship behind a proxy. That gives the team a way to fix mistakes, and it gives
whoever holds the upgrade key a way to change *everything*. This post walks through what we look at when a
system is upgradeable, from the keys down to the storage slots.

If you are preparing for a review in general, start with
[how to prepare for a security audit](/research/prepare-for-a-security-review/).

## Find who can upgrade

Start with authority, not code. Identify every account that can change the implementation, the admin, or
the initialization data, and trace how each one is controlled.

- **Who signs.** A single key, a multisig, or a governance vote.
- **What executes.** A `ProxyAdmin`, a timelock, or the implementation itself.
- **What delay applies**, and who can cancel during it.
  - Can the delay be shortened by the same party it constrains?
  - Is the cancel role held by someone independent?

> An upgrade is a release. Review it like one.

### The three common patterns

| Pattern | Where the upgrade logic lives | What to check first |
| --- | --- | --- |
| Transparent | In the proxy, called through a `ProxyAdmin` | Who owns the `ProxyAdmin` |
| UUPS | In the implementation (`upgradeToAndCall`) | That `_authorizeUpgrade` is restricted in every version |
| Beacon | In a beacon shared by many proxies | That one beacon owner can upgrade every proxy at once |

## Compare storage layouts

A proxy keeps its state while the implementation changes underneath it, so every new version must read the
storage the old one wrote.

![Diagram of a proxy delegating to its implementation](proxy-layout.svg "The proxy keeps the storage. An upgrade only moves the implementation pointer, so VaultV2 must read the slots VaultV1 wrote.")

Here is a change that looks harmless in review and silently breaks accounting:

```diff VaultV2.sol
 contract VaultV2 is Initializable, UUPSUpgradeable, OwnableUpgradeable {
-    uint256 public totalAssets;
-    mapping(address => uint256) public shares;
+    address public feeRecipient;
+    uint256 public totalAssets;
+    mapping(address => uint256) public shares;
```

Inserting `feeRecipient` first shifts every later variable by one slot. After the upgrade, `feeRecipient`
reads what used to be `totalAssets`, and the old balances are no longer where the code looks for them.
New variables belong at the **end** of the layout.

Compare the deployed and proposed layouts slot by slot rather than reading the diff:

```bash
forge inspect VaultV1 storageLayout > v1.json
forge inspect VaultV2 storageLayout > v2.json
diff v1.json v2.json
```

> [!NOTE]
> Reserved storage gaps and [ERC-7201 namespaced storage](https://eips.ethereum.org/EIPS/eip-7201) both
> make layouts safer to extend, but only if every version respects them.

## Initialize everything once

Constructors do not run in the context of a proxy, so upgradeable contracts move setup into initializer
functions. Each one must be callable exactly once, by the intended party.

```solidity VaultV1.sol
contract VaultV1 is Initializable, UUPSUpgradeable, OwnableUpgradeable {
    uint256 public totalAssets;
    mapping(address => uint256) public shares;

    /// @custom:oz-upgrades-unsafe-allow constructor
    constructor() {
        _disableInitializers();
    }

    function initialize(address owner) external initializer {
        __Ownable_init(owner);
        __UUPSUpgradeable_init();
    }

    function _authorizeUpgrade(address) internal override onlyOwner {}
}
```

> [!WARNING]
> Check the implementation contract as well as the proxy. An implementation left uninitialized can
> sometimes be claimed by anyone, and depending on the pattern that can affect every proxy pointing at it.

## Test the path between versions

Unit tests for the new version rarely cover the transition. Before an upgrade ships:

1. Fork the current deployment.
2. Perform the upgrade exactly as it will happen in production, including any `upgradeToAndCall` data.
3. Run the existing tests and invariants against the upgraded state.
4. Keep the test in the repository so the next upgrade starts from a working harness.

A short checklist for the release itself:

- [x] Deployed bytecode matches the reviewed source
- [x] Migration calls cannot be replayed
- [ ] The system cannot be left half-configured if the transaction fails

---

Upgradeability trades the ability to fix problems against the trust users place in whoever holds the key.
Whatever the plan, describe it publicly so users can judge the risk they are taking.
