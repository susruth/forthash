---
# DUMMY POST: uses only some elements (paragraphs, bullet lists, one quote) to show that the rest are optional. Delete this folder before publishing.
title: How to read an audit report
summary: What to look at first, and what each part of a report is telling you.
category: Audit readiness
date: 2026-12-01
takeaway: Read the scope first, the findings second, and the status of each fix last.
---

An audit report is easiest to use when you read it in the right order. Start with what was reviewed, then
what was found, then what has changed since.

## Start with the scope

Every finding in a report is bounded by its scope. Before reading any finding, confirm:

- the commit or release that was reviewed
- the contracts and components that were in scope, and those that were not
- the assumptions the reviewers were asked to make about external dependencies

Code outside that list was not examined, even if it sits in the same repository.

## Read severity as a judgement

Severity combines how likely an issue is to be exploited with how much damage it could do. Two findings
with the same label can still deserve different priority in your system, so read the impact and the
conditions for each one rather than sorting by the label alone.

> A low-severity finding in the code that moves funds can matter more than a medium one in a view function.

## Check the status of each finding

A report usually records what happened after the review. Look for whether each finding was fixed,
acknowledged, or left open, and whether the fix itself was verified.

- **Fixed** means the team changed the code and the reviewers checked the change.
- **Acknowledged** means the team accepted the risk, ideally with a reason.
- **Open** means nothing has changed yet.

## Plan the follow-up

Turn open and acknowledged findings into tracked work. If the code has changed significantly since the
reviewed commit, the report describes an earlier system, and the changes need their own review.
