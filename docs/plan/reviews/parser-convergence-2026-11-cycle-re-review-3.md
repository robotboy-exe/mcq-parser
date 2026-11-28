# Parser Convergence 2026-11 — Cycle Re-review 3

**2026-11-28 · Verdict: `BLOCK` · Review complete; not merge-ready.**
`BLOCK-42` and `BLOCK-43` close. In `BLOCK-44`, the wrong upload and explanation
no longer reach Q2, but the frozen status check still fails: the stale tab says
Q1 even while its next valid Save is posting Q2. `FIX-7` records an out-of-date
deployment manifest. The Node/PHP baseline passes.

## Exact target and authority

- Independent review of the pushed `scratch/cycle-review-fixes` tip
  `dd3c39ae43ebe01bd0bdeefa26161d7a53a4b849`, tree
  `f8cf874013535a84bbbaa3d3e0ccf32bcca41c39`. `git ls-remote` agreed at start
  and after testing. Fetched the object by SHA and used a clean detached
  worktree. `4b31c76` adds the fixes; `4b31c76..dd3c39a` changes only
  `docs/DECISIONS.md` (D-114 numbering). The prior product/test tree at
  `7f9c4a535a516cd37b00dff29835ebe3d557154d` matches the fix commit's parent
  `ac5f525` under `src/`, `ocr_helper.js`, `deployed/`, `tests/`, `fixtures/`,
  and `tools/`. `ac5f525` adds the prior review record.
- Independent `git merge-base` checks give `3adf0fec8e53640eb107daa57b8d6634b95dcfdb`
  (unchanged pushed `scratch/parser-convergence-cycle`), PC07 base `9afe4f8`,
  and cycle base `793cb8f`. The active map has PC01–PC03 and PC07 done; this is
  the cycle-fix closure review, not a reopening of those package reviews.
- Used [cycle re-review 2](parser-convergence-2026-11-cycle-re-review-2.md#new-blockers--first-round)
  (`:51–151`) and the [PC07 fix handoff](../parser-convergence/pc-07-stimulus-first.md)
  (`:570–607,678–689`). Gate 1 records `go, approve D1 D2 D3` and no
  `NOT REPRODUCED`. The prior review's closed IDs retain their dispositions.
- Production-path checks: Chromium 157.0.8103.38 via Playwright CDP;
  `tools/start-phone-staging.sh` and PHP 8.5.12 on loopback `:18149` (candidate
  Load and terminal replays), `:18150` (previous revision), and `:18151`
  (candidate held Draft replays in a separate database from a preliminary
  Active pilot). Logged in by HTTP in each isolated browser context, ran the
  actual page scripts and both tracked bookmarklet bodies, and clicked the real
  controls. Playwright held each indicated original multipart request before
  PHP and then continued it. Python's `sqlite3` read the databases with `mode=ro`;
  for uploads, loopback HTTP bytes matched the staged file and selected PNG.
  Row IDs are local to each port.

## Frozen dispositions

### `BLOCK-42` — Closed (round 2)

On the literal Q19, canonical `parseQuestion`, whole-paste `parsePaste`,
exported `ocr_helper.js` `parseAll`, and the real three Loads return
`What was agreed in A. D.` / `Ninety` / `Eighty` / `Seventy (see D. note)` /
`Sixty`, with `flags: []`. The raw standalone `parseQuestion` argument retains
its supplied `19. ` prefix; the whole-paste and native fields exclude it.
The literal invoice/port Q20–21 tail gives exactly `[19,20,21]` and one
stimulus `[20,21]`, with one Q19. On `7f9c4a5`, direct core/helper and all
three Loads instead returned C=`Seventy (see` and D=`note) D. Sixty`, while
the same range and empty flags survived.

**Controls:** 24 candidate Loads (manual, stimulus, comparator × literal in C,
original `BLOCK-36` in A, no mention, mention after physical D, true physical
A/D/B/C order, exact `BLOCK-40` `D)` then `D )`, exact D-91 `A )` repeat, and
mentions in both A and C). Each Load asserted all five fields and the empty
Q19 flag list; the six ranged cases each kept one `[20,21]`. The two-mention
case is an independent adversarial combination of the two known geometries.
All eight also passed direct core/helper checks with the invoice/port tail.
The 24 candidate and 3 prior Loads sent zero POSTs. `src/parser/core.js:593–630`
distinguishes the bracketed body mention from the inline boundary; no broader
inline/bracket grammar or accepted PC03 residual is part of this disposition.

### `BLOCK-43` — Closed (round 2)

- The literal `RR2B-FinalGo`, Accounting / JAMB / 2089, Q1/A: one real native
  Save and one HTTP 302, row `:18149 #3004`, log `[[1,3004]]`, `i=1`. Real
  **Go to** dialog → `1` displayed Q1 again. Save gave zero new POSTs,
  `Saved as question #3004.`, blank stem/options and no checked answer on this
  saved-log path. The next native click still gave zero POSTs, reported
  `Every question in this list is done. Load a new paste or Reset Queue to add another.`,
  and left Save enabled, `All 1 questions done.`, one log and no marker.
  The previous revision kept Q1 filled at that point; another click sent a
  second identical multipart Q1/A/active (302, `:18150 #102` and `#103`,
  log `[[1,102],[null,103]]`). Verified exact row counts, metadata, and options
  by read-only SQL. `src/ui/ui.js:98–125,826–834,1293–1308` and
  `src/bookmarklets/stimulus/save-flight.js:135–172` cover the clear, click
  response, and transport gates.
- Adversarial transport control: reactivated the generated artifact at the end,
  entered valid hand-authored fields, then used `requestSubmit()` to reach
  the real form submit listener without the click hook. It refused with the
  same message, zero POSTs, one log, no marker, and an enabled button. Real
  Reset Queue followed by new hand entry saved only the new B/active row
  `:18149 #3005`; a fresh list-free page saved B/active `#3008` normally.
- Two-item `BLOCK-39` control: `:18149 #3006` Q1/A, Go to 1 then Save sent
  zero additional POSTs and displayed Q2/C at `i=1`, book number 2, with Save
  released. The next native click saved Q2/C as `#3007` (302) without reload,
  log `[1,2]` and `i=2`. No server idempotency change is needed.

### `BLOCK-44` — Still open (round 2): visible item status

**Frozen criterion:** [cycle re-review 2](parser-convergence-2026-11-cycle-re-review-2.md#block-44--a-stale-tab-attaches-q1s-native-media-and-explanation-to-q2)
`:141–150`: “On the next valid action Q2's stem/status must describe the
pending item.” This is the original remaining criterion, not a new vector.
PC01 `pc-01-product-separation.md:36–38` requires each product to “refuse or
safely reset stale incompatible state”; `docs/SPEC.md:792–795` requires
clearing the prior media/explanation and ticking the next answer.

**Literal replay and passing checks.** `RR2B-Media`, Accounting / JAMB / 2088,
Q1/A and Q2/C. With B visibly on Q1, selected `rr2-q1-only.png` (valid red
2×2 PNG) and `Only Q1 uses this explanation.` in the native fields. A started
Draft, then Stop while its Q1 request was held. While held, B's Save gave the
unconfirmed warning, zero POSTs, and left Q1 and its own fields in place.
Released A's original POST: 302, only Q1/A inactive at `:18151 #102`, one
draft log, `i=1`, marker and lock cleared. B was still displaying Q1. Its
first post-settlement Save gave “The list moved on” with zero POSTs, filled
Q2/C, cleared the native chooser and explanation, and left Q2 pending. Its
next valid native click sent one Q2/C active multipart (302): `:18151 #103`
has SQL `NULL` for image, video, and explanation, with the exact Q2 fields.
The log is `[[1,102],[2,103]]`, `i=2`, no marker or lock. The previous revision
(`:18150 #104–#105`) instead persisted Q1's explanation and selected 93-byte
PNG on Q2; the parent PNG was served at HTTP 200 (SHA-256
`234506950cd0fc1c7329553a511b9fc1aa8f4cc6ae2a37a380e035504ca465b5`).

**Failing check.** After the stale refusal, B's native stem visibly said
`RR2B-Media Second question about audit procedure?`, checked C, and shared
`i=1`. But `#ocr_status` still said `Question 1 of 2 (book number 1)` and
`#ans_msg` still said `Question 1: ticked Option A from the answer key. Check
it before saving.` Both labels remained on Q1 while the **next valid** Q2 POST was held, with
`#ans_res` showing `Saving...` and `ocrSaving.num=2`. Only Q2 settlement
replaced the heading with `All 2 questions done.` This is the same supported
native Save path as the frozen replay; it does not require a lock race, a
storage edit, or a rejected upload.

**Cause and remaining closure.** `src/ui/ui.js:269–292` sets `queue` and `last`
and calls only `fillForm`; the new `itemChanged`/transient clear at `:98–125`
corrects DOM fields, not the labels. `renderOCR` owns the heading (`:812–825`)
and `tick` owns the answer message (`:1211–1246`). The stale refusal
(`save-flight.js:115–134`) and `onFormSubmit` completion (`ui.js:1283–1290`)
do not refresh those labels, and the pointer poll only ticks on a changed
`last` (`:1309–1315`). Keep the accepted zero-POST refusal, media clearing, and
row/log outcomes. Require B's Q2 stem and `#ocr_status` to agree at the next
valid Save in the same real two-tab replay (the held request makes the state
observable), plus a generated-artifact assertion. The current
built test at `tests/unit.js:3983–3994` asserts the form and payload but never
the heading or answer message. The VM handoff at `pc-07-stimulus-first.md:663–669`
records an active Q1 and no pending item status assertion; this review used the
literal held Draft precondition.

**Controls.** The media-free `BLOCK-38` replay still refused the stale click
before POST, showed the Q2 stem, and saved only A/inactive Q1 and C/active Q2
(`:18151 #104–#105`). A fresh tab opened before Q2 saved displayed the correct
book number 2, even though the stale tab heading had not refreshed. In the
fresh-attachment control, B explicitly chose `rr3-q2-only.png` and
`Only Q2 uses this explanation.` after its stale Q1 fields cleared. Only Q2
`#107` carried that exact explanation and the 94-byte blue PNG (HTTP 200,
byte-for-byte SHA-256 `2e106cf1c397d9e7b8e7075fb84ee7ca6b639296d38ea135e2c456b635bf9382`);
Q1 `#106` had neither, and native fields cleared on settlement. This also
checks current-item upload precedence. The three transient fields are DOM-only;
plan attachment rows are unaffected by that method. Cross-process locking and
physical device file lifetimes remain outside the frozen case.

## New finding — first round

### `FIX-7` — The deployment manifest still verifies the previous release bytes

**Rule and severity.** `docs/plan/prompts/cycle-close.md:18–19` says “Verify the
handoff, baseline, deployment manifest, migration/rollback evidence, local PHP
results, and required browser/staging checks.” The current-facing manifest's
byte and token checks fail on the candidate. This is a release-evidence defect:
Chromium and HTTP verified the correct current include order, pins, and actual
assets. Deployment requires separate authorization (`docs/DEPLOYMENT.md:10–11`),
so this does not break a save or violate the runtime deployment-path guardrail.

**Reproduce and finite closure.** `docs/DEPLOYMENT.md:61,68–69` still records
the previous SHA-256 for `deployed/admin_questions.php`, `ocr_helper.js`, and
`src/parser/core.js`, and the previous core count (2432/91574). The included
token checks at `:99–100,189,245` still name core `2.5.10` / helper `2.4.13`.
Reconcile those three rows and the corresponding token checks against the
reviewed, candidate-matching staged bytes, including updating the stale-token
ranges. Require independent LF count/byte/SHA-256 parity for the 20 manifest
rows and the actual served admin include order with the reviewed current tokens.
At this target those are `2.5.11` and `2.4.14`. Non-goals: changing application
files to match the stale table, an actual deployment, or changes to SQL ops.

## Focused state/action matrix

**E** real Chromium/PHP; **H** executed production code in the Node harness;
**I** inspected; **U** unverified. The shared `ocrQueue.i`, batch/key, log,
`ocrSaving`, and lock live in `localStorage`. The displayed item, checked
answer, attachment/explanation and OCR labels live in each tab. `owner.inFlight`
owns local transport settlement. The server stores the posted form, then client
settlement conditionally advances the shared queue. The highest-risk boundaries
here were closing a logged terminal item and adopting Q2 while old native media
was still in B's form.

| Action | Idle/current | Request pending | After refusal / stale / settled |
|---|---|---|---|
| Load wrapped item | E/H: literal and seven controls through the three surfaces; prior literal red | I: parsing is synchronous; the stimulus Load has a busy-save guard | E/H: repeat/combined mentions and same range; previously misparsed C/D no longer propagated |
| Go to saved item → Save again | E/H: one-item and two-item, real prompt/select/submit | I: Go to refuses while an actual save is running | E/H: logged revisit by real click; no terminal duplicate, no stuck state. E: reinjection, valid submit routing without click, list-free and post-Reset saves |
| Draft Start, Stop, stale B Save | E: A keyed Q1, B keyed Q1 with and without native fields | E: A Stop before request release; B warning with 0 POST and unchanged Q1 | E/H: B stale refusal and Q2 adoption. E: B's next genuine Q2 request left the two Q1 labels visible until settlement; new tab heading correct |
| Keep or replace native media for Q2 | E: B chooses red PNG on Q1; same-item values kept while Q1 pending | E: paused original Q2 request; candidate clear or explicitly selected blue file visible; row payload verified after release | E: no old file/explanation on Q2, new Q2-only upload persisted and byte-verified. H/I: plan rows stay Ready across covered saves and clearing native fields does not mutate the plan |

U/deferred: physical desktop bookmark-manager and owner Brave/Android install,
physical tab hiding/file lifetime, simultaneous arbitration in separate
processes, production database behavior, and the separate key-only retirement diff. A fresh
PHP rejection during the 44 replay was not staged; existing rejection controls
run in the baseline. Headless B was actually stale after bring-to-front in the
literal checks; no synthetic storage or visibility event was used.

## Baseline and evidence integrity

| Command / path | Independent result |
|---|---|
| `node tests/runner.js`, `node tests/unit.js`, `node tests/ocr-helper.js`, `node tests/key-bookmarklet.js`, `node tests/single-source.js` | Node **26.13.0**, **86** fixtures (0 FAIL/PENDING/orphan), **212 / 46 / 46 / 15**. `tests/unit.js:3843–3909` calls actual core/helper; `:3913–3995` sets `built: true` on both UI cases; `tests/ocr-helper.js:813–827` calls the real exported `parseAll` (the test label says Load); `tests/key-bookmarklet.js:1142–1153` runs the real key artifact. The actual browser Load and HTTP writes above are separate from the harness doubles. |
| In-memory failing-first evidence (`git diff --unified=0`, `Module._compile`) | Replayed exactly the new test insertions at the previous worktree's test paths, supplying only the new raw fixture for the helper and comparator reads. Prior unit **209 PASS / 3 FAIL** (C/D displaced, terminal form not cleared, Q1 PNG retained); candidate **212 / 0**. Prior helper and key assertions both fail on C=`Seventy (see`; candidate both pass. |
| `node tests/underline-toolbar.js`, `node tests/question-preview.js`, `node tests/math-tool.js`, `node tests/render-markup.js`, `node tools/extract-bank.js --check` | **10 / 7 / 26 / 69**, and all **7** bank hashes (2021–2026 and pre-2026). |
| `php tests/php-render.php`, `php tests/admin-question-store.php`, `php tests/cbt-question-order.php`, `php -l deployed/*.php` | **33 / 8 / 14**, **7/7** lint on PHP **8.5.12** and target-series **8.3.32**. Only the admin page's two token lines differ in `deployed/`. |
| GET local `cbt.php`, then `EL01_STAGING_DB=<:18149 SQLite database> EL01_STAGING_URL=http://127.0.0.1:18149 "$HOME/tmp/php83-review/php" tests/cbt-staging.php` | **7/7** against the real route. Neither the CBT module nor this test changed in the fix round. |
| Both `build.js --check`, `wc -l`, stripped-body `node --check`, CR/`%HH` scan | Both outputs byte-current, one LF line apiece, syntax-valid, no CR or `%HH`. GET of core/helper and both artifacts on `:18149` and `:18150` matches the respective Git bytes; served HTML orders the core before the helper. |
| `git ls-remote`, `git merge-base`, `git rev-parse`, `git diff --check`, `git diff --numstat --no-renames`, `git diff --no-index --numstat` | Pinned target and base, no whitespace errors or unrelated worktree changes. See measurements below. No PHP field/CSRF/PRG/flash/schema change, and no storage key or persisted queue/log shape change in this round. |

**Provenance and approvals.** D1 covers the new `wrapped-option-c-mention`
input/spec pair and only appended tests (`unit` +156, helper +16, comparator
+13); `git diff 7f9c4a5..HEAD -- tests fixtures` shows no earlier fixture or
assertion rewritten. The fixture is `CONFIRMED`, `input_origin: doc`, with the
six Q19 lines, fields and flags transcribed from the prior review and D-111.
D2 covers core/helper/comparator pins, page tokens, and both rebuilds. D3
covers the explicit exhausted-list Save behavior (recorded in D-114); the
actual Reset and fresh manual controls pass. No live-origin exception was
requested or needed.

## Externalize-first and deployment measurements

LF lines/bytes from the Git objects; `+/−` from `--numstat --no-renames`.
`793cb8f` is the cycle base, `9afe4f8` the PC07 package base, `7f9c4a5` the
unfixed replay control. Generated artifacts are accounted for separately.

| Production path | Cycle base LF/B | PC07 base LF/B | Previous LF/B | Candidate LF/B | Round / PC07 / cycle +/− | Responsibility, inclusion, direct evidence |
|---|---:|---:|---:|---:|---|---|
| `deployed/admin_questions.php` | 1057/62877 | 1057/62877 | 1057/62879 | 1057/62879 | 2/2 · 2/2 · 2/2 | Native admin/PRG, site root; `:1050–1051` tokens only; lint, actual Load and POST. |
| `ocr_helper.js` | 427/17473 | 127/4917 | 131/5221 | 131/5221 | 1/1 · 6/2 · 22/318 | Site-root manual adapter; version pin only this round; direct `parseAll` and actual Load. |
| `src/parser/core.js` | 1733/60722 | 1855/65965 | 2432/91574 | 2451/92511 | 23/4 · 661/65 · 783/65 | Pure grammar and metadata; site asset and both builds; fixture, core API, three real Loads. |
| `src/ui/ui.js` | 1431/61701 | 1431/61701 | 1323/56002 | 1368/58092 | 46/1 · 431/494 · 431/494 | Stimulus DOM/queue wiring; included in stimulus build; actual Go to/Save and two-tab replay. |
| `src/bookmarklets/stimulus/save-flight.js` | — | — | 416/18647 | 424/19200 | 8/0 · 424/0 · 424/0 | Single-flight transport and settlement; stimulus build; built tests and actual multipart/PRG. |
| `src/bookmarklets/key/entry.js` | — | 596/24700 | 613/25500 | 613/25500 | 1/1 · 18/1 · 613/0 | Retained comparator UI/transport; pin only; key build and actual Load. |
| `src/parser/parser.js` | 1337/50419 | 7/363 | 7/363 | 7/363 | 0/0 · 0/0 · 6/1336 | Node facade and API identity checks; not inlined. |
| `src/build/build.js` | 258/7232 | 272/8028 | 276/8377 | 276/8377 | 0/0 · 5/1 · 25/7 | Stimulus builder; assembly test and `--check`; not a served app asset. |
| `src/bookmarklets/stimulus/autosave.js` | — | 592/24853 | 603/25760 | 603/25760 | 0/0 · 23/12 · 603/0 | Pure save/blocker policy; stimulus build and Node facade; unit and actual Draft start. |
| `src/bookmarklets/stimulus/image-plan.js` | — | — | 394/14990 | 394/14990 | 0/0 · 394/0 · 394/0 | RAM selection/attach and image policy, stimulus build; direct Ready/attach harness. |
| `src/bookmarklets/key/boot.js` | — | 12/589 | 12/589 | 12/589 | 0/0 · 0/0 · 12/0 | Comparator panel handover; key build and actual activation. |
| `src/bookmarklets/key/build.js` | — | 54/1790 | 54/1790 | 54/1790 | 0/0 · 0/0 · 54/0 | Comparator assembly, not a served app asset; `--check` and identity suite. |
| `experiments/key-bookmarklet/boot.js`; `experiments/key-bookmarklet/build.js` | 12/599; 44/1372 | — | — | — | 0/0 · 0/0 · 0/12 and 0/44 | Removed by PC02, no deploy path. |

Live-origin `+/−` against `archive/live-sources/`: `admin_questions-2026-10-31.php`
→ deployed admin **96/85**; `cbt-2026-10-31.php` → deployed CBT **78/37**;
`answer_details-2026-11-02.php` → deployed detail **21/3**; `ocr_helper.js` →
root helper **55/45** (alternate `ocr_helper-2026-11-01.js` **55/47**,
`ocr_helper_deployed.js` **55/45**). All are under the 100-addition cap. The
handoff's `22/318` and `2/2` (`:628–629`) are cycle-base, not live-origin
counts. This round adds no new module. The stimulus build inlines core →
autosave → image-plan → save-flight → UI; the comparator uses core → boot →
entry. Both helper and comparator pin core `2.5.11`.

**Manifest enumeration.** Independently hashed all 20 rows. The three mismatches
are the `FIX-7` paths: admin `1057/62879`
`ce42ee6262dcd53f066506d64c85d2e8c98f4765d535dd54d75dcbe5308c745b`;
helper `131/5221` `e5ba62b432d01b72dac3011e9b4616e692f27dd8ba3b28ff12a31f480bee9f5a`;
core `2451/92511` `97cf35f5b663c88d7da0402fe8d0ddc90ea31aaa153935449175ffe38825268b`.
The matching rows are `deployed/{admin_question_store,cbt,cbt_question_order,subject_display,answer_details,render}.php`,
`src/underline-toolbar.js`, `src/question-preview.{js,css}`, `src/math-tool.{js,css}`,
`src/owner-tool/render.js`, and
`deployed/sql/{01-constant-text.sql,02-constant-text-rollback.sql,03-english-lexis-structure.sql,04-english-lexis-structure-rollback.sql,README.md}`.

**Excluded generated artifacts and snapshots:**

- `src/bookmarklet.js`: +1/−1, 179171 → 181567 LF bytes, SHA-256
  `a70238f62d0ec3e2968d04c86484fb1005895775122337d82498c813e3413547`;
  the 181566-byte URL hashes to `a2fe8a5fd774a4077c04326ac28a3abc64a1a3e7f414cf21fbd37f8ff31011e5`.
- `src/bookmarklets/key/bookmarklet.js`: +1/−1, 97403 → 97964 LF bytes, SHA-256
  `669607bfc0b011c096d9b07207572e5e9f14764f184a48476b3427c0194caf36`;
  the 97963-byte URL hashes to `0d3004e69be8fcfbfcedce0c56d7b94a7818baa32acf8c3759a8a53a4c0a9bf0`.
- Historical generated evidence: `793cb8f:experiments/key-bookmarklet/bookmarklet.js`
  (67469 B, removed), `ed96b11:src/bookmarklet.js` (119555 B, donor), and
  `9afe4f8:src/bookmarklets/key/bookmarklet.js` (75102 B, pinned rollback).
  There is no tracked `src/bookmarklet.min.js`.
- No cycle diff under `archive/`, `deployed/sql/`, or `tools/`. The dated
  snapshots named above and the raw root `admin_questions.php`, `cbt.php`,
  `cbt_practice.php`, and `answer_details.php` are evidence, not deploy files.

## Handoff

**Review status:** complete. **Commit readiness:** blocked by `BLOCK-44`
(round 2); `FIX-7` is in round 1. **Commit:** deferred. Only this review record
is uncommitted. It may be published to the fix branch on a separate explicit
owner request before VM fix Gate 1. Keep the `BLOCK-44` scope to the remaining
pending-item status check and its passing controls. Desktop/owner Brave checks
and a separately reviewed key-only retirement remain deferred gates. All
three staging servers and the Chromium profile were stopped.

NEXT COMMAND: @docs/plan/prompts/fix-session.md fix cycle parser-convergence-2026-11 against dd3c39a on scratch/cycle-review-fixes from docs/plan/reviews/parser-convergence-2026-11-cycle-re-review-3.md BLOCK-44 FIX-7
