---
title: How to prepare for a security audit
summary: Five things to prepare before a review starts.
category: Audit readiness
date: 2026-12-03
intro: Prepare these five items before the review begins.
cover: colosseum
readTime: 3
takeaway: A scoped code snapshot + a system map + explicit security properties.
references:
  - title: "Ethereum: smart contract security"
    url: https://ethereum.org/developers/docs/smart-contracts/security/
  - title: "OpenZeppelin: access control"
    url: https://docs.openzeppelin.com/contracts/5.x/access-control
---

## Pin the code

Choose the commit and components to review. Include build instructions, compiler settings, and dependency versions. Track later changes separately.

## Map the system

Show contracts, privileged roles, integrations, and asset flows. Explain what the system assumes about each dependency.

## Write the properties

State what must always hold: who can change parameters, how assets are accounted for, and which operations must fail.

## Make tests reproducible

Provide a working test command, fixtures, and known failures. Explain what your tests cover and which assumptions they make.

## Leave room for fixes

Plan a remediation window and an agreed verification pass. Share existing concerns so the review starts with the full context.
