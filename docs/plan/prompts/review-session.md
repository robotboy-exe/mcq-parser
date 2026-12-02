# Review Session — Independent Evidence Check

Argument: `$ARGUMENTS`

Review completed work independently. Do not fix findings, edit product files,
update package status, or commit. The only file this session may write is its
review record under `docs/plan/reviews/`.

For the VM workflow, the review record remains uncommitted at session end. A
later explicit owner request may publish only that record to the reviewed
package or cycle scratch branch; the review command never commits or pushes.

Apply the coordinator's externalize-first and response contracts. Every review
or early-stop response must end with the exact terminal `NEXT COMMAND:` line,
with nothing after it.

## Scope

- Resolve `review phase N`, `re-review phase N`, a package ID, or an explicitly
  approved phase range through the active map. Use the cycle-wide mode below
  for `review cycle`, `re-review cycle`, or a handoff that asks to review all
  mapped phases on the integrated scratch line.
- Review a clean dedicated worktree checked out at the exact pushed candidate
  commit named by the handoff or resolved below (whether detached or on a
  sandbox-provisioned branch from that commit). Do not create, switch, merge,
  pull, or move branches in a review session. Never review an unpushed VM
  working tree by description.
- Read the intent, coordinator, package(s), handoff(s), implementation, tests,
  prior review records, and recorded owner dispositions.
- Stop if a required package is not done, the checkout does not match the
  verified pushed commit, or the target record already exists without an
  explicit re-review request. Name the exact missing prerequisite in the
  terminal routing.
- **Standing UI/UX owner browser gate:** whenever a phase or cycle adds or
  changes any UI or UX behavior, do not issue a final passing verdict (`PASS`
  or `PASS WITH ACCEPTED FINDINGS`) or mark the phase/cycle ready for `done` /
  `cycle-close.md` until the owner has checked and confirmed the UI/UX changes
  themselves in a real browser (agent or headless Chromium runs do not satisfy
  this gate). If unconfirmed, keep the gate open (or fail/hold as a missing
  owner UI/UX browser check) and require the owner's browser verification before
  the phase passes.

## Cycle-wide review

Entry point: `@docs/plan/prompts/review-session.md review cycle`.

1. Resolve the active cycle ID, approved packages, base, and scratch integration
   branch from the [active map](phase-map.md) and [coordinator](../README.md).
2. For `review cycle`, verify the published integration tip. For
   `live-fixes-2026-12`, verify `scratch/live-fixes-cycle` with
   `git ls-remote --exit-code origin refs/heads/scratch/live-fixes-cycle` once
   LF01–LF03 are review-settled and integrated. For `re-review cycle`, verify
   the pushed fix ref named in the handoff and require the original integrated
   target and published review records in its history. Record the full target
   commit and match it to `git rev-parse HEAD` in the clean dedicated checkout.
3. Verify each approved package's reviewed product commit and published review
   history are reachable from the target (`git merge-base --is-ancestor`).
   Compare the integration diff with the reviewed handoffs: inspect for
   merge-added or otherwise unreviewed production changes. If the integrated
   history is incomplete or unpushed, stop and route to the pending package
   review, integration, or publication step.
4. Run the baseline, package acceptance, and relevant settled regression checks
   on this build. Verify release evidence against the actual integrated files:
   [deployment manifest](../../DEPLOYMENT.md) and asset tokens, generated
   artifact, production-file caps and approvals, and applicable
   migration/rollback evidence. A re-review also verifies the frozen findings
   and affected cross-phase workflows on the pushed fix candidate.
5. Exercise real workflows across phase boundaries. Start with the highest-risk
   combinations and explain why; follow evidence farther where needed. For this
   cycle, examples include loading an OCR passage or governed stimulus with its
   answer key, navigating the queue and checking actual fields and previews;
   then use Math Tool on a loaded option, save on disposable staging, and check
   the stored values and CBT render. Cover the deployed helper and built
   bookmarklet wherever the interaction matters. Record commands, observations,
   and material unverified paths. Separate phase passes do not verify these
   combinations.

## Review modes and frozen closure

- An original review is exploratory across the complete package acceptance and
  production boundary.
- Every `BLOCK` and `FIX` must have an immutable ID and a finite closure
  contract: exact defect and reproduction, supported operating preconditions,
  closure criteria, required evidence, and explicit non-goals or deferred checks.
  Broad requirement prose alone is not a finite closure criterion.
- A re-review is closure-focused. Resolve the named findings and extract their
  frozen closure contracts from the accepted review and fix Gate 1/handoff.
  Stop for owner clarification if any contract is missing or ambiguous. The
  finite checklist controls that finding's verdict. Follow evidence beyond the
  checklist without broadening or repurposing its ID.
- Changes to the underlying requirement need a recorded owner decision and
  leave the original evidence and checklist intact.
- For records created before this rule, freeze the concrete reproduced defect,
  named vectors, requested fix, and required evidence in the accepted review and
  fix Gate 1. Do not infer additional dimensions from a broad finding title.

## Evidence

1. Treat the handoff as an untrusted claim.
2. Run the baseline and every package acceptance probe.
3. Inspect implementation paths, not only test names.
4. Confirm fixture provenance and manually transcribed expectations.
5. Check documentation, package guardrails, storage/server contracts, and
   deployment claims for consistency.
6. For an original review, add at least one adversarial probe near a package
   boundary not already asserted. For a re-review, add at least one adversarial
   probe derived from the frozen closure criteria and aimed at the claimed fix.
   This is a starting point; extend the probes when the evidence warrants it.
7. Identify unrelated worktree changes rather than attributing them to scope.
8. Establish the package base independently. Reproduce `git diff --numstat`
   additions/deletions for every production file and verify baseline/final
   lines and bytes. Check new-module readable line counts and compare every
   exception with the exact Gate 1 owner approval.
9. Verify that each module has one responsibility, its deployment path includes
   it, and entry points contain only allowed narrow wiring and unavoidable local
   transaction hooks.
10. Execute or inspect the direct production-path tests. Copied SQL, control
    flow, or reimplemented behavior does not prove the production path. Identify
    excluded supplied snapshots, archives, and generated artifacts separately.
11. Any claim of completeness ("all ported", "none dropped", "every vector
    covered", "no other consumer") must include its enumeration in the record:
    the list or command output and the item-by-item mapping it rests on. A
    completeness claim without its enumeration is reported as unverified, not
    as PASS. This applies to the reviewer's own claims as well as the
    handoff's.

## Independent Adversarial Investigation

Investigate the whole [regression family](../README.md#regression-families)
before recommending another symptom fix when a material regression recurs
around a shared behavior, evidence points to several components, or the owner
asks for root cause. A new ID or first review round does not delay that inquiry.
Follow the evidence without a preset scope limit across code, modules, products,
workflows, prior phases, settled findings, fixtures, and Git history. No additional
owner approval is needed to inspect or reproduce elsewhere, subject to worktree
and [live-site rules](../../LIVE-SAFETY.md). The exact reproduction, approved
implementation scope, and planned probes are starting points for inquiry.

1. Trace inputs through decisions, ownership or state changes, and every
   affected consumer. Identify sources of truth, initialization, mutations, and
   persistence across modules, browser state, asynchronous operations, and
   server interactions.
2. Identify operations that can overlap, repeat, fail, be interrupted, or run
   against stale state. Prioritize interactions where individually valid
   behaviors produce an invalid result together.
3. Record a scenario matrix starting with the supported user actions, including
   repeated or re-entered activation, while idle, mid-operation, after failure,
   and with state left by another component, product, or session. In a re-review
   start with the frozen checklist and the changes made; extend the matrix along
   credible leads. Exercise each reachable combination, including well-formed
   state from another context, such as an earlier batch. Mark each cell
   executed, inspected only, or unverified, with reasons where a combination
   is unreachable or evidence is missing.
4. Reproduce material symptoms on real production paths, using disposable
   staging for browser and save behavior. Observe actual state, DOM changes,
   network requests, and server effects. Compare known-good and failing refs
   where available and use controls to distinguish a hypothesized shared cause
   from competing explanations. Separate failures with different causes.
5. Compare observations with the approved behavior. Follow credible leads until
   the explanation accounts for the reproduced family. Before issuing PASS,
   name the highest-risk interactions examined, what actually ran, and material
   unexplained symptoms or evidence gaps. An exact passing example or green
   baseline alone does not establish closure for the family.

Put the related finding IDs, reproduced evidence, and recommended investigation
in the normal review record. Qualify prior-phase IDs with their package. Use no
separate design review, `READY` gate, draft relay, or mandatory design handoff.
Distinguish confirmed defects from plausible risks or unverified evidence.

## Findings

- `BLOCK-N`: unmet acceptance, material regression, guardrail breach, or unsafe
  behavior on a supported path under documented operating preconditions. An
  unapproved line-limit breach, monolithic production addition, or copied-path
  test claim is always a `BLOCK`. A scenario requiring violation of a mandatory
  precondition is normally a `FIX` or `NOTE` unless protection after violation
  is promised or the precondition cannot realistically be enforced. Verdict
  `BLOCK`; not commit-ready.
- `FIX-N`: real defect or missing evidence with core behavior present. Verdict
  `PASS WITH ACCEPTED FINDINGS`; it routes to a fix session in its first and
  second review rounds and escalates to owner disposition only under the
  three-round rule below.
- `NOTE-N`: documentation issue or residual risk that does not invalidate the
  package.

Severity justification: every `FIX` and `NOTE` must quote the exact package,
intent, or guardrail text it touches (file and line) and state in one or two
sentences why it does not meet the `BLOCK` definition above. A finding that
contradicts an explicit acceptance row, scope requirement, or guardrail on a
supported path is a `BLOCK`; if the reviewer cannot point to the precondition
or exception that lowers it, it stays a `BLOCK`. Every `BLOCK` quotes the text
it violates in the same way.

Write `docs/plan/reviews/<cycle-id>-phase-N.md` for phase reviews and
`docs/plan/reviews/<cycle-id>-cycle-review.md` for a cycle-wide review, using
the active cycle ID from `phase-map.md`. Use `-phase-N-re-review.md` or
`-cycle-re-review.md` for the first re-review, and append `-2`, `-3`, and so on
before `.md` for later rounds. A re-review explicitly disposes every requested
prior finding and never overwrites an earlier record.

The record must include date, scope, commands, acceptance coverage, numbered
findings with file/line evidence, verdict, commit readiness, review status, and
the exact recommended next action. It must also include the independently
verified per-file measurements, responsibilities, deployment inclusion,
production-path test evidence, approvals, and excluded-artifact list.

## Re-review disposition

- Close a named finding when every frozen closure criterion passes, even if the
  re-review separately discovers a different issue.
- A different defect receives the next unused finding ID in its severity
  namespace across the package records (the cycle's review records for a
  cycle-wide finding), with its own reproduction and finite closure contract.
  Never keep a prior ID open by substituting a new vector.
- During re-review, a new `BLOCK` is permitted only for a directly unmet package
  acceptance requirement, a material regression introduced by the fix, or a
  reproducible security/data-loss defect on a supported path. Other new concerns
  are `FIX`, `NOTE`, or explicitly deferred evidence.
- A finding reaches owner disposition only after **three review rounds**
  without resolution: the review that recorded it left it open (round 1), the
  re-review after fix round 1 still left it open or recommended another fix
  (round 2), and the re-review after fix round 2 still leaves it open or
  recommends another fix (round 3). The exact next action is then owner
  disposition: `fix`, `reject`, `accept risk`, `defer` to a named package, or
  `change requirement`. Hand off to `finding-disposition.md` with the exact
  phase/package and finding IDs.
- A first- or second-round finding never escalates (unless reported
  `NOT REPRODUCED`). Whether the original review or a re-review recorded it, in
  its first or second review round the exact next action is `fix-session.md`
  with its exact ID and frozen closure contract.
- Exception: a finding the fix session reported as `NOT REPRODUCED` goes to
  owner disposition immediately without waiting for three review rounds. A
  re-review does not treat it as fixed or open; it follows the recorded owner
  disposition. If no disposition is recorded yet, the re-review stops and names
  `finding-disposition.md` with the exact `NOT REPRODUCED` IDs.
- Owner disposition never edits immutable review evidence. It is recorded in
  the package and coordinator before dependent work or commit readiness changes.
- These rules do not force a pass. A genuinely unresolved blocker remains
  visible until it is fixed and settled by re-review, or the owner records a
  disposition after three review rounds.

The final review response must use that recommended action as an exact
copy-paste `NEXT COMMAND:`. A `BLOCK` or `FIX` in its first or second review
round names `fix-session.md` with every exact finding ID; only a finding that
has survived three review rounds (two fix rounds and their re-reviews, or was
reported `NOT REPRODUCED`) names the disposition-session prompt. Never offer a
dependent package while an unresolved blocker remains.

For cycle findings, name the package handoff where each fix or disposition is
tracked and the other affected packages. Route a disposition with the owning
package, finding IDs, and exact cycle review record. For a fix round, use the
terminal form below with the actual cycle ID, exact reviewed commit, review
record path, and all finding IDs routed to the fix. State any required
publication or scratch checkout in the response body.

```text
NEXT COMMAND: @docs/plan/prompts/fix-session.md fix cycle <cycle-id> against <commit> from <review-record> <finding IDs>
```

For a settled cycle review, once the record is available to the close session
and any reviewed fixes are integrated, use exactly:

```text
NEXT COMMAND: @docs/plan/prompts/cycle-close.md
```

If the record still needs publication or reviewed fixes need integration, route
to that exact owner action first. Merge, deployment, and live actions remain
separate from review.
