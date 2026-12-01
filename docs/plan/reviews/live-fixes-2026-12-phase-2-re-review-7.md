# LF02 — Phase 2 independent re-review 7

**2026-12-01 · independent Termux review · BLOCK.** `BLOCK-14` closes on its frozen checklist. Two distinct faults in the owner-authorized shared-text redesign reach both real forms: overlapping ranges absorb a second directive into body text (`BLOCK-15`), and a governed diagram before the first stem is not resolved independently of the passage (`BLOCK-16`). Review complete; LF02 is not ready to integrate.

- **Candidate:** `558ef9ec99dd4e2babd594dc309e41cdd60e096f`, advertised by `git ls-remote --exit-code origin refs/heads/scratch/lf02-passage-boundary`. `git worktree add --detach` at `$PREFIX/tmp/opencode/lf02-re-review-7-558ef9e` and `git rev-parse HEAD` matched the pushed ref. The initial `git status --porcelain=v1 --untracked-files=all` was empty. The [ownership handoff](../live-fixes/lf02-shared-ownership.md) identifies this branch and the completed redesign; its publication wording predates the verified push. Tracker `in progress` refers to review settlement.
- **Package base:** `521a22b9997dac17835038c4ead58d0a352f0a36`. The remote `scratch/live-fixes-cycle` tip, `git rev-parse 249062b^` and `git merge-base 521a22b HEAD` independently agree; settled LF01 `f4613b0` is its ancestor. Round base `005c898d2bb8bfc66f505dbe296f5c268470931f` is the candidate's parent. `git diff --numstat 5cdfcba 005c898` shows only the published, 141-line re-review 6, so `5cdfcba` is the exact before product. The intervening `2.5.24` is a core blob, used for Node comparisons only.
- **Authority:** [active map](../prompts/phase-map.md#L9-L13), [coordinator](../README.md#L501-L599), [intent](../../../INTENT.md#L87-L114), [D-116 and owner-authorized correction](../../DECISIONS.md#L2034-L2074), [acceptance](../live-fixes/lf-02-constant-text-and-helper.md#L55-L66), [frozen `BLOCK-14` contract](live-fixes-2026-12-phase-2-re-review-6.md#L33-L66) and [fix handoff](../live-fixes/lf-02-constant-text-and-helper.md#L732-L829). The owner explicitly expanded this follow-up to shared-text ownership, so the composed checks below verify the new change without changing the `BLOCK-14` criteria.
- **Prior dispositions:** `BLOCK-1`–`BLOCK-6` remain closed by [re-review 1](live-fixes-2026-12-phase-2-re-review.md); `BLOCK-7`/`BLOCK-8` by [2](live-fixes-2026-12-phase-2-re-review-2.md); `BLOCK-9` by [3](live-fixes-2026-12-phase-2-re-review-3.md); `BLOCK-10` by [4](live-fixes-2026-12-phase-2-re-review-4.md); `BLOCK-11` by [5](live-fixes-2026-12-phase-2-re-review-5.md); `BLOCK-12`/`BLOCK-13` by [6](live-fixes-2026-12-phase-2-re-review-6.md). No finding is `NOT REPRODUCED`.

## BLOCK-14 — Closed

Compiled the [additive core tests](../../../tests/unit.js#L1269-L1287) in memory with `Module._compile`, filtering registration to `LF02 BLOCK-14:` and resolving the actual core from each worktree. Exact A and B failed on `5cdfcba`; B-unwrapped passed. All three pass on `558ef9e`. The equivalent [helper handler evidence](../../../tests/ocr-helper.js#L1411-L1434) failed on the prefix in A before and passes on the candidate. Independently constructed inputs from the accepted review, compared `core.parsePaste` with exported `helper.parseBatch`, then replayed A, B and B-unwrapped on the two exact served builds at 1280px and 390px (12 before walks / 24 displays). A was `part I Reading Skills\nthe body starts lowercase.` before; B was `to the other halls after the storm.` before. The before and after runs used the actual Load and Skip handlers and compared the queue, the displayed fields and native `FormData`.

Each candidate vector below produced one comprehension context for `[11,12]`, with the indicated body in the context, both queue records, both textareas and both `FormData.get('constant_text')` values, no rubric/title, the exact stems `First linked question?` and `Second linked question?`, `One / Two / Three / Four` on each, the shared context reference and positions `'1'`/`'2'`, and empty flags and warnings. `\n` in tables is a literal line break. All 11 passed on both products at both widths (44 walks).

| Exact paste or preservation control | Exact body on Q11/Q12 |
|---|---|
| A: `SECTION A Comprehension` then `part I Reading Skills` after rubric | `the body starts lowercase.` |
| B: sentence-case wrap after the rubric and genuine section title | `Section A English classes were moved\nto the other halls after the storm.` |
| B-unwrapped after the title | `Section A English classes were moved to the other halls after the storm.` |
| `BLOCK-12` exact: lowercase wrap after consumed title | `section A English classes were moved\nto the other halls after the storm.` |
| `BLOCK-12` no title | Same lowercase wrap |
| `BLOCK-11` exact | `the body starts lowercase.` |
| `BLOCK-11` with `PART I Reading Skills` | `the body starts lowercase.` |
| `BLOCK-12` with `PART I Reading Skills` | Same lowercase wrap as `BLOCK-12` exact |
| `BLOCK-10` exact, title above rubric | Same sentence-case wrap as B |
| `BLOCK-10` unwrapped, title above rubric | Same one-line body as B-unwrapped |
| Independent adversary: A's lowercase heading next to B's sentence-case body, followed by a blank-line paragraph | B's two lines plus `\n\nThe old rooms stayed closed.` |

## Owner-authorized shared-text matrix

The eight [literal synthetic pastes](../../../tests/fixtures/shared-ownership.json) were checked against their source rubrics, paragraphs, markers and written A–D sets. Ran the real local `2.5.24` core via `git cat-file blob b5347d8e4b4ad76c8f621777843c56f40f19aa68` and `Module._compile`: each case failed at least one named metric. The candidate passes its literal expectations in Node, actual helper handlers, and visible Load/Skip on both products and widths. `M` = `The market opened before dawn.`, `R` = `The railway closed after the storm.`, `C` = `A coastal town had one ferry.`, `T` = `A mountain town had one train.`. A dash represents empty Constant Text or an empty list, as appropriate.

| Fixture in source order | Candidate bodies (queue order); contexts / stimulus ranges / image questions | Failing `2.5.24` metrics |
|---|---|---|
| Undotted rubric | `the market opened before dawn.` on Q1/Q2; `[1,2]` / — / — | body, context |
| Comprehension then diagram after Q2 | `M, M, —, —`; `[1,2]` / `[3,4]` / `3,4` | body, context |
| Comprehension then ranged text after Q2 | `M, M, R, R`; `[1,2]` / `[3,4]` / — | body, context |
| Diagram under `PASSAGE I` | `—, —`; — / `[1,2]` / `1,2` | body, context, stimuli, images |
| Two disjoint inter-question text blocks | `—, C, T`; — / `[2]`, `[3]` / — | body, stimuli |
| Quoted, directive-shaped line within one paragraph | Q1/Q2 both `The editor read the printed message aloud:\nUse the following list to answer questions 1 and 2, she said.`; — / `[1,2]` / — | body |
| `Answers` prose | `Answers were hard to come by.` on Q1/Q2; `[1,2]` / — / — | body, context |
| Numbered diagram marker after passage rubric | `—, —`; — / `[1,2]` / `1,2` | stimuli, images |

Also walked the six combinations of prefix (leading or after Q1) and blocks (diagram then text; text then diagram; marker-first `above` diagram then text). Ranges followed source order, only Q2 had the coastal body, and only Q3 needed the image. The full civic wrap, cropped wrap, and cropped wrap with restored two-line heading all kept the wrapped `II. LAW\nAND ORDER` inside Q8–11's list; the restored heading stayed in section metadata. The heading-shaped Option D wrap stayed D text, with no heading region in the direct core test. The linked comprehension plus ranged-text overlap kept the linked body's exact bytes on Q2 and flagged only Q2 as `conflicting shared text`; Q3 got the railway body and Q4 stayed blank. These 11 controls and a separate disjoint leading-text control passed via both forms at both widths. The failures below are outside the named passing registrations, but directly exercise the approved range/field contracts.

## BLOCK-15 — An overlapping target prevents a separately introduced text span from being recognized

**Rule and severity.** [LF02 lines 37–38](../live-fixes/lf-02-constant-text-and-helper.md#L36-L38) require “only the text body” of shared write-ups and that “Lead-in/intro lines ... never enter `#constant_text`.” [SPEC lines 461–466](../../SPEC.md#L461-L466) give a later independently anchored paragraph its own range. Here both numbered directives and their real bodies are separately printed, and every target has a complete ordinary question. The fix newly exposes the second directive as body and drops the later target's body altogether. This violates the body-only contract on both forms.

**Reproduction.** Use an authenticated Add page with no save in flight. For both findings, `Q(N)` is exactly `N. Which answer best fits question N? (a) One (b) Two (c) Three (d) Four`, with `N` replaced by the book number. Load either paste and Skip through the queue. In L the first two blocks lead the paste; in I a complete Q1 precedes them. There is no key.

```text
Use the information below to answer questions 1 and 2.
The market opened before dawn.

Use the information below to answer questions 2 and 3.
The railway closed after the storm.

Q(1)
Q(2)
Q(3)
```

For I, insert `Q(1)` followed by a blank line at the very start; change the first directive to `questions 2 and 3.` and the second to `questions 3 and 4.`; the final consecutive lines are `Q(2)`, `Q(3)`, `Q(4)`. On `558ef9e`, L returns only stimulus `[1,2]`; Q1/Q2 each get `M\n\nUse the information below to answer questions 2 and 3.\nR`, and Q3 has no body. I returns only `[2,3]` and the same failure shifted by one book number; Q1 is untouched. `5cdfcba` incorrectly unioned the ranges to `[1,2,3]` / `[2,3,4]` and fed `M\n\nR` to every covered question, but did not leak the second directive or remove the last target's body. Core, actual helper export and real form results agreed at both widths, including `FormData`; all stems, options, flags and warnings were intact (the latter two were empty).

**Cause.** [`nextStimulusAnchor`](../../../src/parser/core.js#L1289-L1294) rejects a new positive anchor if *any* of its numbers are already in the first range. [`readRangedStimulus`](../../../src/parser/core.js#L1336-L1351) runs this at the blank-line boundary, then treats the rejected line and its prose as part of the first `OWNED_BODY`. [`collectStimulusBodies`](../../../src/parser/core.js#L1617-L1629) only sees the first declared range. The disjoint leading control passed. A second control, separating the same two overlapping scopes with Q1 (instead of putting all stems below both), gives `[1,2]`, `[2,3]` and `M`, `M\n\nR`, `R` in both real cores and the candidate bookmarklet: existing projection already preserves both separately resolved ranged texts on their common item.

**Finite closure contract.** For exact L and I, resolve the two stimulus spans in printed order with their separate declared ranges and no image flags. L must display `M`, `M\n\nR`, `R`; I must display blank, `M`, `M\n\nR`, `R`. Neither directive may enter Constant Text, stems or choices. Keep exact numbers and A–D, empty flags/warnings, and no comprehension context. Require failing-first assertions against `558ef9e` on the real core and passing real core, native helper and regenerated bookmarklet Load/Skip including native `FormData` at 1280px and 390px, with zero question POSTs. Keep the disjoint leading control, the Q1-separated overlap control and the same-paragraph quoted fixture above. Non-goals: arbitrary paragraph or quotation inference, changing the already resolved linked-context versus ranged-stimulus conflict policy, image-plan/key/save changes, or production actions.

## BLOCK-16 — Passage and diagram cannot both keep their evidence before the first question

**Rule and severity.** [LF02 acceptance lines 60–63](../live-fixes/lf-02-constant-text-and-helper.md#L59-L63) require that both products “fill `#constant_text` with that exact body,” specify “no unintended `needsImage` regression,” and say “Lead-in/intro lines, passage titles, `sectionInstruction`, dividers, and `[diagram]` markers never enter any form field.” [SPEC lines 505–510](../../SPEC.md#L505-L510) say a verified following governed block keeps its own evidence and “a positively governed image preamble remains visual even under a printed `PASSAGE` label.” The intro-plus-marker and the ranged marker below are both positive evidence with a distinct explicit target set. In one layout an uncovered diagram silently passes the dry run; in the other the fix removes previously available passage text. Both are supported paste paths.

**Reproduction.** Same authenticated/add-and-skip preconditions and `Q(N)` notation as `BLOCK-15`. In V1, put the diagram directive+marker from the passing “Comprehension then diagram after Q2” fixture *before* all four stems without changing its range:

```text
PASSAGE I
Read the passage below and answer questions 1 and 2.
The market opened before dawn.

Use the diagram below to answer questions 3 and 4.
[diagram]

Q(1)
Q(2)
Q(3)
Q(4)
```

For V2, remove the two diagram-block lines and instead put `[diagram: 3-4]` immediately under the Q1/Q2 rubric, followed by a blank line, `The market opened before dawn.`, a blank line and Q1–4. Both pastes should retain one comprehension context for Q1/Q2 with `M` only and a separate image for Q3/Q4. Observed on both products at both widths:

| Paste | `5cdfcba` | `558ef9e` |
|---|---|---|
| V1: diagram below passage prose, before stems | Context `[1,2,3,4]`; all four get `M\n\nUse the diagram below to answer questions 3 and 4.`; no image | Context `[1,2]` but both get `M\n\nUse the diagram below to answer questions 3 and 4.`; Q3/Q4 blank, no stimulus and no `needsImage` |
| V2: explicit marker above the prose | Context `[1,2,3,4]`; all four get `M`; no image | No context; all four blank, only Q3/Q4 flagged `needsImage`; prose is in the `[3,4]` marker's metadata rather than its linked fields |

Stems, A–D, queue order and per-item form values were checked; both bad routes had empty flags/warnings. With valid staging subject/category/year and the footer `=== ANSWER KEY ===\n1. A\n2. B\n3. C\n4. D`, the actual candidate bookmarklet reports `PAUSED — would pause at #3 for an image; 2 of 4 checked.` for the passing diagram-after-Q2 control but `COMPLETE — all 4 would save as ACTIVE.` for V1. Live stayed `IDLE`; no Start attempt was needed on V1 and no question POST occurred.

**Cause.** [`passageImagePreamble`](../../../src/parser/core.js#L2128-L2153) stops scanning at the first real prose line, so V1's later diagram is unseen there. [`readPassageBody`](../../../src/parser/core.js#L2082-L2095) drops the marker but leaves the late directive as body; the [comprehension claim](../../../src/parser/core.js#L2324-L2341) covers everything before the first stem and [masks](../../../src/parser/core.js#L2729-L2737) the image evidence from region/stimulus parsing. Conversely, V2's early positive marker triggers the [visual-only branch](../../../src/parser/core.js#L2272-L2282), abandoning the otherwise valid context. The remaining range is projected as image; the legitimate prose is not assigned to Q1/Q2.

**Finite closure contract.** In exact V1 and V2, require one comprehension context targeting `[1,2]` with body exactly `M`, both context references/positions `'1'`/`'2'` and textareas/`FormData` matching; Q3/Q4 must have no context or body and one visual stimulus must target exactly `[3,4]` with both marked `needsImage`. Keep all four numbers, stems and A–D, no unexpected flags/warnings, and no rubric, heading or marker in form fields. Require failing-first real-core tests on `558ef9e`, passing actual helper and regenerated-bookmarklet Load/Skip at 1280px and 390px with zero question POSTs, and a real bookmarklet dry pause at Q3 for keyed V1. Preserve the diagram-after-Q2, pure passage and pure diagram-under-`PASSAGE` controls. Non-goals: ungoverned/malformed markers, introducing new marker syntax, changing key or save policy, installing the bookmarklet on hardware, or live checks.

## Production trace and scenario matrix

The paste in the visible textarea is the source of truth. [`detectContexts`](../../../src/parser/core.js#L2729-L2737) runs both scanners on common source lines, holds the cloze intervals in an occupancy mask, and projects the remaining question text. [`splitRegions`](../../../src/parser/core.js#L244-L430) stores leading/inter-question claims with source order; parsed question objects receive stimulus information via [`collectStimulusBodies`](../../../src/parser/core.js#L1590-L1655). [`parsePaste`](../../../src/parser/core.js#L2765-L2810) then binds contexts, projects `constantText` once and renumbers the references. A bad claim can erase information before either consumer sees it. The [helper](../../../ocr_helper.js#L214-L253) and [bookmarklet](../../../src/ui/ui.js#L997-L1077) persist the items, `i` and `batchId` under `ocrQueue`; metadata and key bindings are separate. [Manual fill](../../../ocr_helper.js#L116-L147) and [bookmarklet fill](../../../src/ui/ui.js#L121-L161) read the stored item and write `q.constantText || ''` to [the native field](../../../deployed/admin_questions.php#L803-L808). The bookmarklet's [dry/live checks](../../../src/ui/ui.js#L860-L971) also depend on the parsed image metadata, which explains the V1 dry-run result.

| Action | Idle or repeat | Pending | Rejected or inherited state |
|---|---|---|---|
| Full Load / Skip | **Executed:** visible Load replaces the batch; Skip keeps identity and advances once per click. Verified pointers, queue vs parser and native `FormData` in fresh and repeated walks. | **Parse pending unreachable:** parse → store → fill is synchronous. **Executed:** after bookmarklet dry status reached `RUNNING`, Skip advanced to Q22 and marked dry `STALE`; a new image Load during another dry check replaced the batch and scheduled a new dry pause. Live stayed `IDLE`. | **Executed:** empty Load alerted and kept the active form and queue; fresh corrected Load replaced it. |
| Native reload / bookmarklet reactivation | **Executed:** re-entered with Q4 active and mounted one panel; retained the exact selected item. | **Inspected only:** attachment to a still-pending save belongs to the existing save-flight path and is outside this re-review. | **Executed:** fed each candidate surface a real persisted Q12 queue plus metadata from the matching `5cdfcba` Load. Re-entry showed the old truncated body and pointer; explicit fresh Load corrected it. |
| Key-only Load / Clear saved key | **Executed:** combined rice then key-only on Q22 using Show paste box, same queue/meta/batch, new binding and radio. Clear preserved form edits; helper unticked, bookmarklet retained current selection. E and F each replaced D and ticked D; fresh keyless Load removed prior keys. | **Inspected only:** no asynchronous key parse; bookmarklet invalidates the previous dry result. | **Executed:** clear and a new unkeyed full Load removed otherwise still well-formed earlier key state. Cross-tab corrections relied on the unchanged handler paths, candidate harness and prior independent evidence; no new real two-tab replay. |
| Dry / Start (bookmarklet) | **Executed:** keyed rice completes dry 2/2; real Start refused a changed field and a 60,088-byte cloze body, and paused on an uncovered image at Q1. Also compared keyed V1 versus its diagram-after-Q2 control above. | **Executed:** Skip and Load while dry yielded, as above. Successful or overlapping question saves **not exercised** on this ref. | **Executed:** after a blocked state, a fresh Load returned live to `IDLE`. Native helper had no dry, live, image plan or saved-log controls. |

Highest-risk interactions examined were (a) two valid scopes competing for lines or a target, (b) ownership decisions before either browser form can see the original source, and (c) the loss of a visual requirement reaching the real dry-run gate. Physical Android Brave installation, production caching/MySQL and real save overlap are unverified in this round. The [earlier independent persistence replay](live-fixes-2026-12-phase-2-re-review-2.md#L63-L66) covers the unchanged PHP save/PRG contract and native/automatic submissions, and the current actual-helper test covers the legacy submit marker.

## Baseline, provenance and staging

| Check / LF02 acceptance | Independent result |
|---|---|
| `node tests/runner.js`; `node tests/unit.js`; `node tests/ocr-helper.js` | Node v26.13.0: 87 PASS, zero FAIL/PENDING/orphan; 255 unit and 75 helper checks. The tests call the real core, adapter/export and helper handlers, and execute the generated artifact; Chromium separately exercises real DOM visibility and `FormData`. |
| `node tests/underline-toolbar.js`; `node tests/question-preview.js`; `node tests/math-tool.js`; `node tests/render-markup.js`; `node tests/single-source.js` | 10 / 7 / 26 / 69 / 10 PASS. |
| `node tools/extract-bank.js --check`; `node src/build/build.js --check`; `wc -lc src/bookmarklet.js`; `node --check` | Source, anchors, counts and seven bank hashes match. Current one-line artifact, `javascript:` prefix, no `%HH`; stripped body, core and helper passed syntax. |
| `php tests/php-render.php`; `php tests/admin-question-store.php`; `php tests/cbt-question-order.php`; individual `php -l` | PHP 8.5.12 and `$HOME/tmp/php83-review/php` 8.3.32: 33 render vectors, 8 store, 14 ordering, and 7/7 lint on each. Linted `admin_question_store.php`, `admin_questions.php`, `answer_details.php`, `cbt.php`, `cbt_question_order.php`, `render.php`, `subject_display.php`. |
| Failing first (line 59) | On `521a22b`, core returned undefined body on rice Q21/22 and mixed Q11/12/81/82. Exact base bookmarklet showed all six with blank Constant Text; native base showed Q21/22 and only Q11/12 from the mixed paste, all blank. Base tested on both products and widths: eight walks, 20 displays. `BLOCK-14` failing-first is above. |
| Body routing, drops, and staging (lines 60, 63–64) | Exact rice Q21/22, mixed Q11/12/81/82, Section 6 Q71–80 and civic Q1–11 matched independent body, stem, option, linkage, image and radio expectations: 27 displays per product/width. Civic Q3 and Q8–11 get the source bodies; all others clear, with `needsImage` only on Q5/6. These fixture controls pass; the composed acceptance failures are `BLOCK-15`/`BLOCK-16`. |
| Autosave (line 61) | Called real `formMatchesQuestion` and `autosaveBlockers` on parsed rice Q21 and cloze Q81. Matching body passed, changed body returned `form-edited`, 60,000 UTF-8 bytes passed and 60,001 returned `constant-long`. Real dry/Start evidence in the matrix; `BLOCK-16` shows the missing image pause in V1. |
| Key/manual boundary (lines 62–64) | Rice B/C and civic A/C/C/A/B/B/D/D/C/D/A ticked on both products. Key-only `21. D` / `22. A` reticked Q22/A and left items, `i`, batch, meta unchanged; clear removed all three key keys. E→D and F→D and manual-only controls passed. Manual `ocrSubmitted` handler and server contract inspected and covered by the existing handler suite/prior PRG evidence. |
| Baseline, cap, deployment, safety (lines 65–66) | `git diff --check 521a22b HEAD` and `git diff --check 005c898 HEAD` passed; caps and every deployed row checked below. All browser evidence is disposable loopback staging. |

**Fixture provenance and comparison coverage.** `git diff --exit-code 521a22b HEAD -- fixtures` is empty. The only `tests/fixtures` additions are [`lf02-passage-boundary.json`](../../../tests/fixtures/lf02-passage-boundary.json) (A, B and one-line control from the frozen checklist) and [`shared-ownership.json`](../../../tests/fixtures/shared-ownership.json) (eight source-derived cases mapped above). The [rice](../../../fixtures/expected/sample-comprehension-key.json) and [mixed](../../../fixtures/expected/sample-cloze-mixed.json) synthetic transcriptions and [supplied Section 6](../../../fixtures/expected/sample-cloze-section6.json) cells/gaps were checked against the corresponding input text. `cmp tests/fixtures/regressed-bug-civic.txt "$HOME/tmp/regressedBug.txt"` matched SHA-256 `e5596565801341951aa7865cf66e39b3ee79467aec10e77fb1bd6daca2c561bf`; Q3 comes from line 17, Q5/6 from lines 31–32, Q8–11 from lines 53–59 and the answer map from line 86. Both new finding inputs are synthetic rearrangements of documented fixtures with literal expected text, not snapshots of parser output.

The full comparison input enumerator was `git ls-files -z -- 'fixtures/inputs/*.txt' 'tests/fixtures/*.txt'`. Mapping: each emitted path was run once through both the `2.5.24` Git blob and candidate, dropping only the version before comparing serialized parse structures. 93 tracked paths, 92 distinct contents (`tests/fixtures/ocr-helper-spaced-initialism.txt` duplicates `fixtures/inputs/spaced-initialism-cif-stem.txt`); 91/93 structurally equal. Two named exceptions and all their value differences: `bank-2023.txt` `/items/13/flags/0` drops the `option C contains section heading or instruction` false advisory for `not taking part in politics`; `sample-cloze-mixed.txt` `/contexts/0/evidence/questionEndLine` and `/sectionEvidence/contexts/0/questionEndLine` change `26 → 17`. `leading-passage-spaced-initials.txt` is among the 91 structurally equal, with a JSON property-order-only difference. No other structural comparison difference in that enumerated set.

**Staging commands and scope.** In clean detached checkouts, ran `OCR_PHONE_STAGING_HOST=127.0.0.1 OCR_PHONE_STAGING_TMP="$HOME/tmp/lf02-r7-stage-<ref>" OCR_PHONE_STAGING_PORT=<port> bash tools/start-phone-staging.sh` with `558ef9e`/18491, `5cdfcba`/18492, `521a22b`/18493. `chromium-cdp start opencode1` supplied Chromium 157.0.8103.38. The inline Node CDP probes used isolated browser contexts, real staging CSRF GET/POST login, visibility-checked clicks and actual `FormData`. Each served core, helper and bookmarklet body was compared to the corresponding checkout bytes; only the `javascript:` prefix was removed at activation. The candidate requested `2.5.25` core then `2.4.27` helper, both 200, no retired URL. Candidate matrix: 144 passing walks / 460 displays (including correction after inherited state), plus 16 failure replays / 60 displays across the four exact new vectors. On `5cdfcba`, 12 before `BLOCK-14` walks / 24 displays plus the same 16 new-finding contrasts / 60 displays. Key/dry action probes were separate. Network recorded zero question POSTs, server logs had only login redirects, and read-only SQLite queries returned only seed ID `101` on each stage. Stopped each with its exact `OCR_PHONE_STAGING_TMP` and `tools/stop-phone-staging.sh`, then `chromium-cdp stop opencode1`.

## Externalize-first, manifest and exclusions

Ran `git diff --numstat 521a22b HEAD` and `git diff --numstat 005c898 HEAD`. Lines, bytes and hashes were computed directly from `git show <ref>:<path>`; round and package numbers are separate.

| Production file | Base → round base → candidate (LF / bytes); package, round +/− | Responsibility, deploy path and real-path check |
|---|---|---|
| `src/parser/core.js` | 2,637 / 102,091 → 2,729 / 106,800 → 2,870 / 112,869; **+453/−220**, +408/−267 | Canonical pure OCR/ownership parser. Deploy as `src/parser/core.js` under site root; same code inlined into the bookmarklet. Executed the direct core, helper export and actual Loads. |
| `ocr_helper.js` | 131 / 5,221 → 287 / 10,419 → 287 / 10,419; +170/−14, +1/−1 | Manual queue/key and native fill; no parsing implementation. Deploy root `ocr_helper.js`; this round only rotates its core pin. Real adapter tests and authenticated helper Load/Skip. |
| `deployed/admin_questions.php` | 1,057 / 62,985 at all three refs; +2/−2, +2/−2 | Native Add/POST entry point; deploy root `admin_questions.php`. Diff is precisely the two script tokens at [lines 1050–1051](../../../deployed/admin_questions.php#L1050-L1051); authenticated load, requested URLs and both target lints executed. |

**Caps and approvals.** `git diff --numstat HEAD:<archived-path> HEAD:<working-path>` gives `archive/live-sources/admin_questions-2026-10-31.php` → `deployed/admin_questions.php` +99/−88 = **+11** (cap +20), `cbt-2026-10-31.php` → `deployed/cbt.php` +78/−37 = **+41** (cap +60), `answer_details-2026-11-02.php` → `deployed/answer_details.php` +21/−3 = **+18** (cap +30), and `ocr_helper-2026-11-01.js` → `ocr_helper.js` +211/−47 (exempt by D-116). The [owner-authorized scratch redesign](../live-fixes/lf-02-constant-text-and-helper.md#L732-L738) and [family extension](../live-fixes/lf02-shared-ownership.md#L3-L7) apply to the core. Earlier Gate 1 D1 approvals were feature/token approvals as recorded in the prior reviews, not cap exceptions. No added production module/include or limit exception. No round diff in PHP validation, field names, CSRF, success flash, PRG, storage-key definitions or the bookmarklet save policy.

**Manifest enumeration.** Parsed the 20 unique rows in [`docs/DEPLOYMENT.md:63–82`](../../DEPLOYMENT.md#L63-L82), including `(ops)`, with Python and recomputed `.count(b'\n')`, length and `hashlib.sha256` from each Git blob after CRLF normalization. Both `5cdfcba` and the candidate match their own manifests at 20/20. Candidate output below; upload entries, cache steps, smoke and stop checks agree with the core API and helper pin.

```text
deployed/admin_questions.php                     1057  62985  03213f5073e521e9ef4b4f5a6db41a8b17a52e96fbc55b9da4d7af46f25e0e62
deployed/admin_question_store.php                 113   4918  ff93f0c924159662f843ec83ed9e78c3815dc1549805a8c79a631f702577dc1b
deployed/cbt.php                                 1085  47093  29d734ba18e0737d19a4326e9c0fa2f63b047291935b0a8426f9aff55bde0c96
deployed/cbt_question_order.php                    56   1444  5c0a9b8c125b4a1d72737b3e9a532d6e386c50b7455ba8e1f1df39c122547fb7
deployed/subject_display.php                       12    386  3f8ce0e86787a66d90b8d87fcd0295ac3c7629f899202443068dfd019b044537
deployed/answer_details.php                       268  13672  f8b812f278c2f1982b04a18d150ea50a2fd779d8be818338641d4e67f075e6ea
deployed/render.php                               311  10208  3deed214787b76038158e29d0c97ad1dfd406da4e7b4f22cc8658697c64e8e82
ocr_helper.js                                     287  10419  bd1e801070f63a94c831025ece04243373a16d9602ff5bce36b964eec6020626
src/parser/core.js                               2870 112869  1862f7c3b1d678bcd88a20bda13aa4256600ad9c27c9c28c4168edcc87b89ce7
src/underline-toolbar.js                          136   4288  55f3d7f4953e44aac7d911e902b6deb413897e56b35d8669d607e6bab4a47315
src/question-preview.js                          104   3759  472c69fedda6353f5ee1f527b8f5b0591774cd7fd8c837bad1c910268020bec9
src/question-preview.css                         117   2070  dbc136ea6bd26be1363b9ca7f5374e2ae75b68639a1a6bb02107ee672c155ee5
src/math-tool.js                                  660  21427  1cd92542ee44c9736ea06773478032faf3ab0df50f8263e366869dee1ff24719
src/math-tool.css                                 255   4118  fb87dbd9b0654140c3673c338b035a7ea8470274a6485374de8267f54129780f
src/owner-tool/render.js                          449  15377  d930aab35a4f6b3e14e4329af280a1f46ef487f44d40bd2f475f65ecc386fb51
deployed/sql/01-constant-text.sql                  49   1719  7c3666af857f976f444013055e94b2599b85fabf1e050ae08ebda153c5d0cba4
deployed/sql/02-constant-text-rollback.sql         38   1169  09b4293d88f8a4436839ccef740d70e00bbc085c8f49ec60fcc184bfca861d45
deployed/sql/03-english-lexis-structure.sql        82   2728  b7653537170f6e631c8d5715cf9db18052483ea2515d4386bf86c5dd56ce981f
deployed/sql/04-english-lexis-structure-rollback.sql 69  2204  519021bc96c886c39e39a54e6a2db214c2949fc5bb1e0891ead931f1a2740a07
deployed/sql/README.md                            125   5103  1f731a668bbd1f17435949d8e5888c15f06b4bc51bd35f8c73383be356871b5c
```

**Excluded artifacts and other diffs.** Generated `src/bookmarklet.js`: 1 LF line at all refs; 186,445 → 190,317 → 197,771 bytes; +1/−1 package and round; candidate SHA-256 `5fb93711a7a400c78c030fda8df3b7bf0280063e83550a2192eff01915cdc6e4`. This is the installation artifact outside the 20-row server manifest. Build inlines the core plus the unchanged `src/ui/ui.js` and stimulus `autosave.js`, `image-plan.js`, `save-flight.js`; ignored `src/bookmarklet.min.js` was not used. The four archived cap snapshots above and the supplied root `admin_questions.php`, `cbt.php`, `answer_details.php`, `cbt_practice.php` snapshots are outside the product diff. No changes under `archive/`, `fixtures/`, `tools/`, `deployed/sql/`, or `release-workspace/`. No staging DB or log is tracked. The remaining round diff is tests (`tests/unit.js` +128/−0, `tests/ocr-helper.js` +41/−0, `tests/fixtures/lf02-passage-boundary.json` +17, `tests/fixtures/shared-ownership.json` +66) and docs (`docs/AGENTS.md`, `DECISIONS.md`, `DEPLOYMENT.md`, `SPEC.md`, `STATUS.md`, coordinator, LF02 package handoff, family handoff, and phase map). Earlier immutable records are unchanged this round and the review checkout had no unrelated changes.

**Carried `NOTE-1`.** The [historical package summary](../live-fixes/lf-02-constant-text-and-helper.md#L88-L90) still says “lost the four cloze gaps”; the original implementation evidence and this direct replay show two missing items out of four total. The [handoff rule](../README.md#L536-L540) requires direct evidence; the actual results remain documented and the typo invalidates no acceptance evidence.

**`NOTE-2` — One handoff table and artifact delta disagree with Git.** [Coordinator lines 536–538](../README.md#L536-L538) require the handoff to report “additions/deletions from the package base, final lines/bytes.” The [package handoff](../live-fixes/lf-02-constant-text-and-helper.md#L802-L818) prints core `+434/−220` instead of independently verified `+453/−220`, and says the artifact grew 7,954 B since `005c898`, rather than `197,771 − 190,317 = 7,454 B`. The newer family handoff has the correct core counters, final bytes/hashes agree and no limit is missed; these are documentation discrepancies, not a guardrail breach or a release-manifest mismatch.

## Handoff

**Verdict: BLOCK; review complete; commit readiness: not ready to integrate.** `BLOCK-14` is closed in its second review round; `BLOCK-15` and `BLOCK-16` are each open in their first. This record is the only review-checkout change and remains uncommitted. After separate owner authorization, publish only this record onto `scratch/lf02-passage-boundary` at `558ef9e` and run the fix session on the two frozen contracts. Independently re-review the next exact pushed candidate before integration.

NEXT COMMAND: @docs/plan/prompts/fix-session.md phase 2 BLOCK-15 BLOCK-16
