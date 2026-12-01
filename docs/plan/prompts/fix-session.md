# Fix Session — Review Findings and Regression Families

Argument: `$ARGUMENTS`

Resolve the review record for the named phase/package or finding IDs, or use the
explicitly named record. For cycle findings, use
`fix cycle <cycle-id> against <commit> from <review-record> <finding IDs>` and
resolve the affected packages and handoff from that record and the active map.
Start a cycle fix from the exact reviewed cycle candidate plus its published
record on a separate scratch fix branch (or its sandbox equivalent). The first
response is read-only and waits for `go`.

Apply the coordinator's externalize-first and response contracts. Every Gate 1,
early-stop, and fix-handoff response must end with the exact terminal
`NEXT COMMAND:` line, with nothing after it.

## Frozen closure contract

Each accepted `BLOCK` or `FIX` has an immutable closure contract: exact defect,
reproduction, supported operating preconditions, finite closure criteria,
required evidence, and explicit non-goals or deferred checks. The contract
controls closure for that ID. One fix can satisfy several frozen contracts; a
different confirmed defect needs a separate review ID, reproduction, and
checklist. Bring that evidence to independent review and keep the prior
checklist intact.

For findings written before this rule, use only the concrete reproduced defect,
named vectors, requested fix, and required evidence in the accepted review and
fix request. Stop for owner clarification rather than inferring more from a broad
title.

## Investigate the regression family

Follow the coordinator's [regression-family rule](../README.md#regression-families)
before proposing another symptom fix. Investigate the whole family when a
material regression recurs around a shared behavior, the evidence already
implicates several components, or the owner asks for root cause. A different ID
does not restart the inquiry or make it wait for a third review round.

- Follow credible leads across code, modules, products, workflows, prior phases,
  settled findings, fixtures, and Git history without a preset scope limit.
  The reproduction, planned probes, and approved implementation scope start the
  inquiry. You may inspect and reproduce elsewhere without further approval,
  within the worktree and [live-site rules](../../LIVE-SAFETY.md). Use real
  production paths and disposable staging as needed without editing tracked
  files before `go`.
- Trace the input through decisions, ownership or state changes, and affected
  consumers. Reproduce material symptoms, compare known-good and failing refs
  where available, and use controls to test competing explanations. Prove which
  failures share a cause and which do not. Follow evidence until the explanation
  accounts for the reproduced family, and report unexplained symptoms and the
  actual evidence gap. One passing example or a green baseline does not prove
  the cause is resolved.
- Use the normal review record and one Gate 1. There is no separate design
  review, `READY` gate, draft relay, or mandatory design handoff. A model
  normally used for review can implement when assigned to fix; a separate
  independent session still reviews the completed, pushed candidate.

## Gate 1

1. Read the review record, package, handoff, intent, coordinator, and active map.
   Confirm the fix checkout is on a scratch branch (or sandbox equivalent),
   separate from the shared scratch integration and protected real branches.
   Verify the exact reviewed candidate history and published record at `HEAD`,
   with no intervening product changes.
2. Require stable finding IDs and extract each frozen closure contract. Stop if
   an ID, criterion, precondition, or deferred boundary is ambiguous.
3. Confirm the fix authority: the accepted review or re-review record's
   recommended fix for a finding in its first or second review round, or a
   recorded `fix` disposition for an escalated or `NOT REPRODUCED` finding.
   Neither authorizes broadening the frozen closure contract.
4. Investigate related regressions as described above, then present one
   plain-language scope: the behavior to restore, confirmed related failures,
   what must keep working, and the evidence that will prove it. One `go` can
   cover a coherent correction across all implicated components. Restate the
   closure matrix for each finding ID: exact criteria, production path,
   required evidence, and non-goals.
5. Retain each affected package's original base and cumulative line counters.
   For transparency and externalize-first, report every planned production file
   with baseline lines/bytes, current and expected additions, extraction
   boundary, responsibility, deployment path, and direct production-path test.
   Identify excluded artifacts separately.
6. If the cumulative fix would exceed a limit without prior approval, do not
   offer ordinary `go`; request explicit owner approval naming the exact file,
   measured excess, and justification.
7. Include failing-first interaction probes and earlier regressions in the
   planned evidence. State which real paths will be exercised in the fix and
   independent re-review.
8. Verify the evidence environment. List every tool, runtime, and service the
   required evidence needs (test runtimes, language interpreters, browsers,
   staging servers) and actually check each one now, by running a version
   command or a short start-and-stop probe, and report the output. A tool
   missing at session start is normal: provision it during Gate 1. Never assume
   a tool is unavailable or cannot be provisioned, and never predict that
   provisioning might fail. Report a tool as unavailable only after an actual
   provisioning attempt has failed, quoting the exact commands and errors; Gate
   1 has then not passed, so stop. Never plan to record required evidence as
   "not run".
9. List every planned change to an existing test, assertion, fixture, or
   expected output, with the acceptance row or rule it touches and why the
   proposed fix requires it. Each one needs explicit owner approval.
10. List any change needed to the approved behavior or requirement, such as a
    changed storage shape, public interface, or user-visible behavior. Each
    needs explicit owner approval; a change to the underlying requirement uses
    the recorded owner disposition. If closure requires one, say so.
11. Do not edit or commit.

## Owner decisions

Collect every item from steps 6, 9, and 10 into a numbered `Owner decisions`
section at the end of Gate 1, as `D1`, `D2`, and so on. Write each decision for
a non-technical owner: one or two plain sentences on what will change, what
happens if approved, and what happens if declined. Give your recommendation.
The implementer owns the technical choices. Do not ask the owner to choose a
regex, pick a patch size, or approve each technical step.

End a passed Gate 1 with no owner decisions with exactly:

```text
WAITING FOR GO. No files changed.
NEXT COMMAND: go
```

End a passed Gate 1 with owner decisions with exactly (listing every decision):

```text
WAITING FOR GO AND OWNER DECISIONS. No files changed.
NEXT COMMAND: go, approve D1 D2
```

The owner may instead reply `go, approve D1, decline D2`. A declined item is not
implemented; if a finding cannot close without it, stop after Gate 1 and report
that the finding needs owner disposition.

## After `go`

1. Correct the approved behavior across the implicated components and preserve
   each frozen closure contract. Change the design when evidence warrants it
   and record the final files, measurements, and evidence. Seek further approval
   only for a real change to the approved behavior or an existing approval
   requirement (such as Gate 1 steps 6, 9, or 10); use the same numbered,
   plain-language decision format. Record evidence of a distinct defect for
   independent review without broadening an accepted finding.
2. Reproduce before fixing. Turn the probes into failing-first regression
   evidence on the unfixed code. Follow the review record's exact reproduction
   and named vectors, and record the failing output per ID in the fix handoff.
   Keep source-backed earlier checks. For a family, test each behavior alone and
   combine them in the same input or workflow. Use lookalikes that require
   different results and vary meaningful order or state where the evidence
   points there. For example, drop a genuine heading and keep a wrapped body in
   the same OCR paste, with heading-before, heading-after, and heading-absent
   controls. If a finding's evidence still cannot be made to fail on the
   unfixed code, do not fix that finding: stop work on it, report it as
   `NOT REPRODUCED` and continue only with the reproduced findings. For each
   `NOT REPRODUCED` finding, the handoff records the review's reproduction
   steps, the exact commands and vectors attempted, the observed output, and
   any difference in environment or preconditions from the review. The fix
   session never closes or rejects such a finding itself; it goes to owner
   disposition.
3. Keep cohesive behavior in focused production modules/includes and stay
   within the approved cumulative file limits.
4. Rerun the family probes, relevant settled regressions, package acceptance,
   and the current baseline on the corrected candidate. Use the real parser for
   OCR family probes, and prove material cases through the deployed helper and
   built bookmarklet when both are affected. Executable evidence must run the
   real production paths, not copied SQL, control flow, or reimplemented
   behavior. Record actual coverage and gaps; never dilute expectations to get a
   pass.
5. Update the package header, coordinator, current status, active map, and
   continuation checklist with the accepted finding and its status. Append a fix
   note to the package handoff and keep `Commit: deferred`. Map every frozen
   closure criterion to the exact implementation and evidence, and report per
   production file additions/deletions from the original package base, final
   lines/bytes, responsibility, deployment inclusion, and direct
   production-path test evidence; list excluded artifacts separately.
   For cycle findings, use the named package handoff(s) and coordinator to
   report cycle readiness without reopening settled phase findings.
6. Do not edit the review record, start another package, or commit.
7. Require independent re-review of the exact pushed fix candidate. It verifies
   the frozen matrix and regressions, including the family interactions. A
   rejected, risk-accepted, or deferred finding follows its recorded owner
   disposition instead.
8. End the fix handoff with the exact re-review command, or the exact safe next
   command dictated by the review record, as the terminal `NEXT COMMAND:` line.
   For a cycle fix, name the scratch fix branch. Once the exact candidate is
   pushed, route to `@docs/plan/prompts/review-session.md re-review cycle` and
   state the commit in the handoff. If publication is still needed, give that
   exact action first and keep the pending re-review command in the handoff.
   If any finding is `NOT REPRODUCED`, the terminal line is instead
   `finding-disposition.md` with the phase/package and every `NOT REPRODUCED`
   ID. For a cycle finding include its cycle review record. State the pending
   re-review command for the fixed findings in the handoff body.
9. A fix commit/push requires a separate explicit owner request and targets only
   the package branch or the separate cycle fix branch. Never merge it into the
   scratch cycle line before re-review settles.
