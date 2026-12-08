---
title: Writing invariants for protocol tests
summary: Turn protocol assumptions into testable properties.
category: Protocol testing
date: 2026-12-03
intro: An invariant is a property expected to hold across relevant states and actions. Start with the property, then design the test.
cover: portunus
readTime: 3
takeaway: Define the property. Model the actions. Investigate the counterexample.
references:
  - title: "Foundry: invariant testing"
    url: https://getfoundry.sh/forge/invariant-testing
  - title: "Ethereum: testing and security"
    url: https://ethereum.org/developers/docs/smart-contracts/security/
---

## Choose a precise property

Replace “accounting is correct” with a relationship between recorded balances, liabilities, and assets. State the conditions under which it should hold.

## Identify the actions

List deposits, withdrawals, transfers, upgrades, and parameter changes that can affect the property. Include permissions and relevant ordering.

## Exercise sequences

Stateful invariant testing explores sequences of calls. Model the relevant actors and constrain inputs deliberately so the test reaches meaningful states.

## Inspect the failures

A failing assertion may reveal a bug in the protocol, the property, or the test model. Reduce the sequence and preserve a reproducible case.

## Review the assumptions

Passing tests cover the explored model and inputs. Revisit properties as the design, dependencies, and operating conditions change.
