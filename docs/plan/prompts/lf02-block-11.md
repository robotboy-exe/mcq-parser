# LF02 BLOCK-11 — Gate 1 design handoff

Argument: `$ARGUMENTS` (`gate-1`, `design-review`, or `resume`).

Use this one-off prompt for Phase 2 on `scratch/lf02-constant-text-and-helper`.
The product under review is `d5a72b2`; `f5ece40` adds the published
[re-review 4](../reviews/live-fixes-2026-12-phase-2-re-review-4.md#L26-L56).
Keep that review's frozen `BLOCK-11` contract and use
[fix-session.md](fix-session.md) for the ordinary Gate 1 checks and the work
after `go`. This prompt adds a design check before Gate 1 can offer `go`.

| Run in | Message | File produced or used |
|---|---|---|
| Implementation chat | `@docs/plan/prompts/lf02-block-11.md gate-1` | Writes `docs/plan/live-fixes/lf02-block-11-gate-1.md` |
| Separate review chat | `@docs/plan/prompts/lf02-block-11.md design-review` | Reads the plan; writes `docs/plan/reviews/lf02-block-11-design-review.md` |
| Implementation chat | `@docs/plan/prompts/lf02-block-11.md resume` | Reads both files and responds to the feedback before offering `go` |

If the other chat uses a different machine, publish only the handoff file named
by the current step when the owner separately requests it. Sync the receiving
checkout before opening that step. The recipient reads the file at the path
above; the owner does not need to paste its contents. Publishing a Markdown
file is a separate action from authorizing implementation.

Before each step, verify that the checkout includes `f5ece40`, that the tracked
diff from `d5a72b2` contains only the published re-review, this prompt, and the
plan/feedback files, and that the working tree has no unrelated changes. A
sandbox branch at the same history or a detached design-review checkout is fine.
Use a separate session for the design review. Only an approval reply after
`resume` clears Gate 1 is a `go` for this work. Until then, write only the
Markdown file allowed by the current mode. Do not stage, commit, or push as
part of a mode. Use the coordinator's terminal `NEXT COMMAND:` format if a
prerequisite is missing.

## `gate-1` — implementer

Run [the fix-session Gate 1 checks](fix-session.md#gate-1) for `BLOCK-11` and put
the findings, exact checkout commit, and any proposed owner decisions in
`docs/plan/live-fixes/lf02-block-11-gate-1.md`. This is a proposal, not approval
to change code, tests, or package status. Include:

1. Trace how `stripPassageIntro` decides where the prose starts. Compare a
   minimal fix with a focused redesign of that boundary; recommend one and
   name the evidence it would use to distinguish headings from prose.
2. Put the exact cases side by side: [BLOCK-10](../reviews/live-fixes-2026-12-phase-2-re-review-3.md#L25-L48)
   must retain the wrapped `Section A English classes were moved` sentence;
   [BLOCK-11](../reviews/live-fixes-2026-12-phase-2-re-review-4.md#L26-L56)
   must drop `SECTION A Comprehension` after the rubric and retain the lowercase
   body. Show the expected output on each. A lowercase next line is present
   in both cases, so explain what other evidence distinguishes them.
3. Map the exact `BLOCK-11` closure and its named controls to the real parser
   and both products' Load/Skip paths. Retain the earlier heading/prose controls
   and the existing cloze and stimulus baseline. Flag any behavior change
   needing owner approval; the earlier `go` for `BLOCK-10` does not carry over.

Tell the owner which file to publish, if needed, and to run the next line in
the review chat. End with:

```text
WAITING FOR DESIGN REVIEW. Gate 1 plan saved.
NEXT COMMAND: @docs/plan/prompts/lf02-block-11.md design-review
```

## `design-review` — reviewer

Read the plan file, the two frozen examples, and the real parser path. Check
whether the proposed rule distinguishes both exact pastes and whether the
planned tests would catch a heading leak or loss of body text. Try a nearby
counterexample at the same boundary or explain which variation would disprove
the plan. Identify scope or test gaps separately from optional suggestions.

Write only `docs/plan/reviews/lf02-block-11-design-review.md`. Name the product
commit, the SHA-256 of the exact plan file you read, and its publication commit
if available. Give one line: `Design recommendation: READY` or
`Design recommendation: REVISE`, followed by the evidence and feedback. This
is feedback on the plan; the independent candidate re-review follows implementation.
Tell the owner which file to publish, if needed, and to run the next line back
in the implementation chat. End with:

```text
NEXT COMMAND: @docs/plan/prompts/lf02-block-11.md resume
```

## `resume` — implementer

Read both artifacts and verify that the feedback names `d5a72b2` and matches
the plan's SHA-256. In the Gate 1 response, state how each substantive point was
addressed, show the resulting scope and checks, and list any numbered owner
decisions. Missing or stale feedback is a stop. For `REVISE` or a material
change to the approach, update the plan file and send it back through
`design-review` before offering `go`.

Once the matching design feedback is `READY`, material concerns are addressed,
and the normal Gate 1 checks pass, end with the exact approval command from
[fix-session.md](fix-session.md#owner-decisions): `NEXT COMMAND: go` or the
exact `go, approve …` command for the listed decisions. Wait for the owner's
reply before implementing. Carry the design feedback reference and its
resolution into the normal fix handoff for the independent re-review.
