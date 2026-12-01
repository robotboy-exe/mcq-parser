# Plan Session Protocols

The active cycle, if any, is defined in [`phase-map.md`](phase-map.md);
archived maps live under [`cycles/`](cycles/README.md). Package state,
external gates, review checkpoints, and the next action are maintained in
[`../README.md`](../README.md).

## Build session

Use [`phase-session.md`](phase-session.md) with `phase N` or a package ID. The
first response is read-only, includes `WAITING FOR GO`, and ends with
`NEXT COMMAND: go` when the gate passes. After an explicit `go`, execute only
that package and stop after its handoff.

## Review session

Use [`review-session.md`](review-session.md) with `review phase N`, a package ID,
or an approved range. A review changes only its review record and never fixes or
commits product work. Re-reviews verify frozen checklists and follow evidence of
related regressions. The same review record names related finding IDs and what
to investigate. A different confirmed defect gets its own ID and checklist.

## Fix session

Use the review's `NEXT COMMAND:` to open [`fix-session.md`](fix-session.md).
Repeated or cross-component regressions get a root-cause investigation before
one ordinary Gate 1. Approve the behavior to restore and the evidence needed;
one `go` can cover the related fixes together. The implementer makes the
technical choices. No design review, `READY` gate, or draft relay is required.
The pushed result gets an independent re-review in a separate session.

## Finding disposition

Use [`finding-disposition.md`](finding-disposition.md) with a phase/package and
exact finding IDs. It records an explicit owner decision without editing review
evidence or product files.

The owner explicitly chooses `fix`, `reject` with rationale, `accept risk`,
`defer` to a named package, or `change requirement`. A finding escalates to
owner disposition only after three review rounds without resolution: it was
recorded in round 1, remained open (or needed another fix) in round 2 after fix
round 1, and is still open (or needs another fix) in round 3 after fix round 2.
A finding in its first or second review round routes directly to a fix session
instead. The one exception is a finding the fix session reports as
`NOT REPRODUCED`: it goes straight to owner disposition. This does not force a
pass or hide unresolved risk.

## Cycle-wide review and close

Once all mapped packages are review-settled and integrated on the **pushed**
scratch cycle branch, open a separate clean checkout of that exact commit and send:

```text
@docs/plan/prompts/review-session.md review cycle
```

For `live-fixes-2026-12`, that branch is `scratch/live-fixes-cycle` with LF01–LF03
integrated. The review tests workflows that use changes from more than one
phase. Follow its `NEXT COMMAND:` for any findings. Use
`@docs/plan/prompts/cycle-close.md` only after the cycle-wide review settles and
any reviewed fixes are integrated. Cycle close does not archive automatically.

## Response terminator

Every gate, early stop, handoff, review, fix, and cycle-close response must end
with exactly one final line:

```text
NEXT COMMAND: <exact copy-paste command>
```

Write nothing after it. Supply an exact command, not a description or
placeholder. Use `NEXT COMMAND: NONE - <reason>` only when no safe command
exists. This output rule does not authorize the command or bypass its gate.

## Commit rule

No protocol authorizes a commit by itself. A commit occurs only after the user
explicitly requests it. Never amend, rebase, force-push, or bundle unrelated
worktree changes.
