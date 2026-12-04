# D-118 — Independent field-contract review

**2026-12-04 · Termux · Verdict: BLOCK.** The two named D-118 fixtures pass on both products. Adversarial Loads reproduce wrong stems and options, a dropped keyed answer, and lost passage metadata. `BLOCK-1`–`BLOCK-7` and test-harness `FIX-1` are open in their first review round. The candidate is not integration-ready.

## Scope and exact target

- `git ls-remote --exit-code origin refs/heads/scratch/field-contract-paren-options` returned **`876ea8d8960ae8edf0748b4cbad3c8b9a4607151`**. `git rev-parse HEAD HEAD^ origin/scratch/field-contract-paren-options dfd6432` in the dedicated `ocr-parser-field-contract` worktree resolved HEAD and the remote-tracking ref to that commit and independently resolved its sole parent and the named base to **`dfd6432843817e0f19d60ad73c5bb4606fcc21e9`**. `git status --porcelain=v1 --untracked-files=all` was empty on entry. The primary `owner-tool-integration` worktree is at the base with unrelated owner changes to planning/release files; those changes were excluded.
- Direct owner-authorized [D-118](../../DECISIONS.md#L2103-L2130), against [SPEC §3.5](../../SPEC.md#L240-L268), [INTENT](../../../INTENT.md#L88-L120) and the [coordinator](../README.md#L629-L687). The [map](../prompts/phase-map.md) says `Current cycle: none.` The pushed diff and decision are the handoff for this direct fix; there is no separate mapped package or Gate 1. The archived November [RM01 review](math-editor-2026-11-main-release-re-review-5.md) supplies the D-91 selected-repeat regressions; D-118 explicitly supersedes the old EC-97/EC-98 expectations only. The [LF02 ownership handoff](../live-fixes/lf02-shared-ownership.md) and [cycle re-review](live-fixes-2026-12-cycle-re-review.md) supply prior body-ownership evidence. [D-117](../../DECISIONS.md#L2076-L2101) still applies: the shared cases below are a single context with its own question, a no-question refusal control, or a standalone question followed by a governed block and its own questions. The rejected stacked layouts and deferred prose openers are not reopened.

## Findings and frozen closure contracts

Browser reproductions below use an authenticated disposable Add form, fresh or replaced OCR queues, the named pasted text, and the actual Load/Skip buttons. Each form comparison is of native `FormData`. For criteria requiring both surfaces, use the deployed manual helper and the exact newly built stimulus bookmarklet, in addition to Node core. All field and key assertions concern Load, not Save.

### BLOCK-1 — An incidental `(a)` still displaces a genuine, complete A–D set

**Contract:** [SPEC §1.1](../../SPEC.md#L73-L78) says that with a complete non-lowercase-parenthesized option set, “an incidental lowercase `(a)` in the stem remains stem text.” [D-91](../../DECISIONS.md#L1474-L1483) accepts bare dotted/closing-paren labels case-insensitively.

```text
1. What is (a) in the diagram? a. Alpha b. Bravo c. Charlie d. Delta
```

The base gives the exact stem and `Alpha / Bravo / Charlie / Delta`. The candidate gives stem `What is`, A=`in the diagram? a. Alpha`, and the same B–D on both real Loads, without a missing-option flag. Inline `a .` and `a )` variants regress the same way. Replacing the four printed labels with uppercase `(A)`–`(D)` also fails, on the base and candidate, even with each real label on its own line (`A = in the diagram? (A) Alpha`). Uppercase `A.` and line-leading lowercase `a.` controls pass. In the Node probe, eleven styles (`A.`, `A .`, `A)`, `A )`, `a.`, `a .`, `a )`, `(A)`, `( A ) .`, `A/`, and `(A) / B ) / (C) / D .` where slashes here separate the four spellings) were each run inline and with one label per line. The only failures were the seven cells named above: the three inline lowercase bare forms and both layouts of the two uppercase parenthesized forms. The base failed only the four uppercase-parenthesized cells.

**Cause:** The lower-token shield [runs before](../../../src/parser/core.js#L1727-L1764) the fallback that [finds inline lowercase bare labels](../../../src/parser/core.js#L1686-L1694) and [combines them with the main scan](../../../src/parser/core.js#L1790-L1804). It decides from incomplete evidence. In the uppercase-parenthesized case the earlier mixed-case first-occurrence branch has already selected the incidental `(a)` and removed the true A before the upper-set shield can decide. These are two precedence paths in the same boundary selection, not failures in form fill.

**Closure:** The seven failing cells must preserve the full stem `What is (a) in the diagram?`, exact A–D `Alpha / Bravo / Charlie / Delta` and no flags; keep the fifteen passing cells and the settled D-91 case/spacing and selected-repeat controls. Show core evidence for the matrix and real Load of the inline `a.` and vertical `(A)` reproductions plus the `A.` control on both surfaces. No new rule for incidental `(a)` when no alternative complete set exists.

### BLOCK-2 — The region splitter invents a new question from remaining options

**Contract:** [SPEC §4 stage 2](../../SPEC.md#L337-L350) says “Options bind to the nearest preceding stem” and reserves orphan chunks for leftover option blocks; [INV-27](../../INVARIANTS.md#L66-L67) requires a keyed E/F answer to collapse to D. The D-91 label grammar still includes parenthesized-plus-dot, and [SPEC §2](../../SPEC.md#L129-L135) allows option text on the line after its label.

Normalize line endings in [Q33](../../../fixtures/inputs/qwen1-sample3-five-options.txt), put the original A–C lines on the numbered line separated by spaces, break C between `from` and `capturing`, and append `=== ANSWER KEY ===\n33.E` after the original E line. This changes layout only, plus the [documented keyed-E control](../../../fixtures/expected/qwen1-sample3-five-options.json#L36-L39). Base queue `[33]`, C=`to keep Chedor-laomer from capturing Sodom and Gomorrah`, original D/E kept in the item; both Loads put `because Lot demanded his independence as he was now of age` in form D and tick radio `3`. Candidate queue `[33,null]`: Q33 C ends at `from`; D/E move to the false orphan whose stem is `capturing Sodom and Gomorrah`. Both forms leave D blank and no radio checked on Q33. Rejoining `from capturing`, or removing E and using key `33.D`, keeps one correct Q33 in core (the rejoined E case also passed both real Loads).

Related label-layout reproduction: `1. First question?\n(a) one\n(b).\ntwo\n(c) three\n(d) four` gives `[1,null]` on both builds. The candidate leaves Q1 B blank and puts `two` in the false orphan's Question field. The same input with naked `(b)` gives one correct item in candidate core. A plain bare `B.` with text on the next line also passes on both candidate Load surfaces.

**Cause:** [The candidate's new A–C signal](../../../src/parser/core.js#L294-L301) sets `sawOption` before the current option block has closed. [The orphan decision](../../../src/parser/core.js#L351-L365) treats any two later line-start options as evidence of another question; D/E are the current question's remaining choices. For `(b).`, [line classification](../../../src/parser/core.js#L182-L197) sees the extra dot as content, while the [bare-label grammar](../../../src/parser/core.js#L826-L828) does not recognize it. This reaches the same premature orphan decision with C/D as the two later labels.

**Closure:** Both exact wraps produce one item and the exact source Question and choices. On both Loads, Q33 C is complete, E is placed in native D and radio `3` is selected; core keeps original D and E separately. The `(b).` vector fills `one / two / three / four` without a phantom item. Keep the unwrapped, no-E, naked `(b)` and bare `B.` controls and the existing [true midstream orphan](../../../fixtures/inputs/region-midstream-orphan.txt) behavior. No changes to numbering guard, radio contract or E/F save policy.

### BLOCK-3 — A normal OCR stem wrap leaves a rubric in the last option

**Contract:** [SPEC §3.5](../../SPEC.md#L254-L263) says an instruction line “is never `question_text` and never `option_*` text.” The `According to Matthew` rubric is the documented [EC-23](../../EDGE_CASES.md#L42) boundary. Adapt the candidate's passing inline-partial case by putting the option chain on the continuing part of the stem:

```text
1. In which order did the events
in the passage occur? (a) One (b) Two (c) Three
According to Matthew, choose the correct answer.
2. Next question?
A. 1 B. 2 C. 3 D. 4
```

Base leaves the partial set and rubric in Question. Candidate moves the text to Q1 C=`Three According to Matthew, choose the correct answer.` and only adds an advisory flag; both real Loads do this. `sectionInstruction` is absent on Q2. In core, adding ` (d) Four` after `Three` makes the rubric leak into D; it also leaks there on the base. Putting the stem and labels back on line 1, or using the submitted standalone bare-label vector, works. The early [`sawOption` calculation](../../../src/parser/core.js#L294-L301) only reads `stemBody` of the initial numbered line. An inline chain in a continuation is not a line-start `option`, so the subsequent [rubric ownership branch](../../../src/parser/core.js#L341-L365) never applies.

**Closure:** For the exact A–C paste and the stated added-D variant, core and both real Loads keep the full folded stem, `One / Two / Three / ''` (or `Four`), and flags `['option D missing']` (or `[]`). The rubric goes only to Q2 internal metadata; Q2 fields remain clean on Skip. Retain the same-line partial and complete and the bare-label controls. A flag without field cleanup is not closure. Governing table bodies are tracked under `BLOCK-7`.

### BLOCK-4 — Comprehension binding replaces correctly parsed options a second time

**Contract:** [SPEC §3.5](../../SPEC.md#L246-L252) limits an option to “That option's own text only.” [D-118](../../DECISIONS.md#L2109-L2121) links a single genuine stem to the body while retaining incidental stem tokens when a real complete set is already present. This D-118 decision probe uses ordinary attached letter notation in a single stem; there is only one shared context:

```text
PASSAGE IV
Water vapour cools and forms droplets in clouds, which later fall as rain.
6. Which of the labels Stage(a) evaporation, Stage(b) condensation, Stage(c) precipitation and Stage(d) collection describes cloud formation?
A. Evaporation
B. Condensation
C. Precipitation
D. Collection
=== ANSWER KEY ===
6.B
```

Base Load, and candidate `parsePaste` of the identical Q6 without the passage, preserve the full stem and four printed options. Candidate with the passage correctly links that body but renders `Which of the labels Stage` and `evaporation, Stage / condensation, Stage / precipitation and Stage / collection describes cloud formation?`. Both products tick B=`1` against the wrong choices, with `flags: []`. Manual reload and bookmarklet adoption of that same manual batch both preserve the wrong values. A new bookmarklet Load with valid metadata and the same key displays the wrong Option B in the preview and reports `COMPLETE — all 1 would save as ACTIVE.` with Start enabled. No save ran.

**Cause:** [The main option matcher](../../../src/parser/core.js#L128-L133) does not treat an attached `Stage(a)` as a boundary. The newly reachable one-question [binder](../../../src/parser/core.js#L2713-L2748) independently runs [its own unanchored parenthesized split](../../../src/parser/core.js#L2265-L2286) on the already-resolved stem, then overwrites all four choices. The field corruption is downstream of canonical option selection (`BLOCK-1` would occur even without binding).

**Closure:** Exact Q6 keeps the full printed stem and `Evaporation / Condensation / Precipitation / Collection`, only the body in Constant Text, one linked context, radio B, no missing-option warning or flags. Prove in core and both real Loads, including Option B preview, native reload/adoption and keyed dry run with valid metadata. Keep the no-passage control and the EC-97 missing-D warning. No change to autosave gating or to the way a correct canonically parsed key is applied.

### BLOCK-5 — A passage with zero linked questions still claims a context

**Contract:** [D-118](../../DECISIONS.md#L2109-L2115) explicitly says “Zero linked questions still warn and create no context.” [SPEC stage 2](../../SPEC.md#L323-L328) says a real numbered stem does not begin with an option label.

```text
PASSAGE IV
This note has a heading but only one following question.

6. (a) one (b) two (c) three (d) four
```

This is the D-118 fixture with the stem lost and its surviving labels on the numbered line, an OCR refusal case. Base produces no context. Candidate removes the heading/body and returns `targets: [6], linkedCount: 0`, with only `question 6 for PASSAGE IV was not parsed`; neither Load has a numbered Q6, and both load the orphan with literal `6.` as Question. The same falsified link occurs in core when removing only the Q11 stem from the supplied PASSAGE III crop. A second negative control, `PASSAGE IV\nThe committee published the following recommendations:\n1) Reopen village libraries.`, returns no items but a context with target `1`, linked count zero. The plain no-number/no-question paste correctly gives no context and a no-linked-questions warning.

**Cause:** [The comprehension scanner](../../../src/parser/core.js#L2216-L2219) treats `[.)]` plus any nonblank body as a potential question. It [adds and projects the context before](../../../src/parser/core.js#L2345-L2408) the actual [stem classifier rejects](../../../src/parser/core.js#L182-L193) a no-stem row or `N)` list entry. The later [binder](../../../src/parser/core.js#L2713-L2726) warns but leaves the empty context and cannot undo the source claim.

**Closure:** The exact lost-stem inputs and numbered-list control produce no comprehension context, warn that no questions linked, and do not project the heading, body or a bare printed number into Question or options. An orphan, if retained, has `num: null` and no Constant Text. Check core scanner/orchestration and real Load for the exact Q6 case; keep the plain zero-target and valid single-stem controls. Do not infer a lost stem/number, support `N)` as a question marker, or change D-117 scope.

### BLOCK-6 — A recognized single-question title loses the printed exam year

**Contract:** [SPEC §2 and §3.3](../../SPEC.md#L116-L120) and [INV-42](../../INVARIANTS.md#L93) say the first year in the first three header lines is inferred and written to `exam_year` on the bookmarklet's metadata path. D-118 removes recognized header text from question splitting; it does not withdraw that metadata behavior.

```text
COMPREHENSION IV — ENGLISH 1994
The narrator walks to school in the rain.
6. What is the weather like? (a) Sunny (b) Rainy (c) Foggy (d) Windy
```

Preselect `2025`, then Load the paste. Base core returns `header.year='1994'` and the base bookmarklet sets `exam_year=1994`. Candidate core returns a null year and both candidate bookmarklet widths leave `exam_year=2025` in native `FormData` despite otherwise correct fields and linked body. The native helper deliberately uses manually selected metadata on both builds; its year remains `2025`. Replacing the title with `COMPREHENSION 1994` and omitting the prose passes the D-118 empty-header control. A first-line `PASSAGE III — ENGLISH 1994` title on the supplied single-Q11 crop also loses the year in candidate core.

**Cause:** [Context detection blanks claimed source lines](../../../src/parser/core.js#L2795-L2805) before [`parseBody` looks at the header](../../../src/parser/core.js#L2785-L2794). The [bookmarklet](../../../src/ui/ui.js#L1044-L1047) also infers from projected `parts.questions`, not the consumed title or original header when questions remain. This is metadata loss separate from option parsing and from an intentionally empty wrapper.

**Closure:** `parsePaste.header.year` and bookmarklet `FormData`/stored `ocrMeta.exam_year` are `1994` on the exact nonempty title and Q11 adaptation even with preselected `2025`. Constant Text and all question/option fields exclude the title. Preserve the empty-header control and a no-year paste retaining `2025`; the native helper still respects the owner's manual selection. No new year inference grammar.

### BLOCK-7 — A ruled information block enters Option C after a partial item

**Contract:** [SPEC §3.5](../../SPEC.md#L246-L261) requires options to contain their own text only and prohibits reassigning out-of-scope source text; [D-116](../../DECISIONS.md#L2036-L2052) requires body-only Constant Text on the linked question. Take [the supplied Q19–Q21 Commerce slice](../../../fixtures/inputs/new-edge-inter-question-text.txt). Replace its lines 1–5 with this single line; keep the rest (including blank lines, `Use the information below ...`, the three stock lines and the key) exactly:

```text
19. An error on an invoice may be rectified by issuing (a) an advice note (b) a consignment note (c) a credit note
```

Candidate Q19 C becomes `a credit note Use the information below to answer questions 20 and 21. Opening stock 4,000 Closing stock 12,000 Purchases 17,000`; Constant Text remains empty on Q20 and Q21. Both real Loads and two Skips show this, while the key still ticks C/C/B. The base left the block in Q19's stem on this partial variant. With ` (d) a delivery note` restored on line 1, both builds keep the values separate and route the exact three stock lines to Constant Text. Candidate core also leaks with line-leading partial `(a)`–`(c)`; this is independent of the one-line detector in `BLOCK-3`.

**Cause:** The directive and body are present, but the [ranged claim in `splitRegions`](../../../src/parser/core.js#L323-L339) and [anchored tail extraction](../../../src/parser/core.js#L1413-L1434) require a complete A–D set in the preceding chunk. The final option splitter now consumes the partial set without winning ownership of the later governed lines. The information block never reaches the single Constant Text projection.

**Closure:** In the exact inline and equivalent line-leading partial variants, core and both real Load/Skip paths keep `[19,20,21]`. Q19's printed stem, A–C and blank D are exact with only `option D missing`; its Constant Text is empty. Q20 and Q21 receive `Opening stock 4,000\nClosing stock 12,000\nPurchases 17,000` and no intro, with exact original options, unchanged C/C/B ticks and no image requirement. Keep the original four-option fixture and the restored-inline-D control. No new rules for ungoverned prose, stacked contexts or missing images.

### FIX-1 — The generic runner check lets a fixture with no authored assertion pass

**Contract and severity:** The [runner contract](../../AGENTS.md#L325-L329) says it “compares only the fields present in `expected`,” and [docs/AGENTS.md](../../AGENTS.md#L380-L386) says it rejects a confirmed fixture with no assertions. This is a test-harness regression; the checked-in fixtures retain authored assertions, and it is not itself a wrong value in either product.

**Repro:** In Node, run the actual [validation and scoring functions](../../../tests/runner.js#L85-L109) with a schema-v1 `CONFIRMED`/`questions`/`synthetic` spec, `expected: {}`, and input `1. What is the weather like today?`. Compiling each runner's blob in memory with its final `run()` replaced by exports of `validateExpected` and `runFixture` returned `null` from validation on both. Base scores `[]` and triggers the [no-asserted-fields error](../../../tests/runner.js#L877-L887). Candidate scores one successful `[0] ... clean` check from [`checkFieldContract`](../../../tests/runner.js#L650-L666), bypassing the guard. The heuristic also skips an item as soon as `a` or `b` exists, so its green result provides no evidence against the rubric and table leaks. No claim of general §3.5 coverage follows from it.

**Closure:** The exact CONFIRMED empty spec exits nonzero through the real runner (no asserted fields or earlier validation refusal). The same input with `expected: {"queue_count":1}` and both D-118 confirmed fixtures still pass with their authored assertions. Show failing-first and passing-after runner evidence. No fixture regeneration or new parsing policy.

### NOTE-1 — Fixture provenance still describes the superseded result

The [fixture record](../../../fixtures/expected/sample-comprehension-ambiguous.json#L5-L9) says recognition “must fall back and warn,” while [D-118](../../DECISIONS.md#L2109-L2115) requires linking this one genuine question. Update that stale provenance sentence when reconciling the fix. The unchanged input, actual authored expected values and explicit owner decision still establish provenance, so this wording alone does not block review.

## Acceptance, commands and evidence limits

| Check | Independent result |
|---|---|
| `node tests/runner.js`; `node tests/unit.js`; `node tests/ocr-helper.js` | Node v26.13.0: **87/87** fixtures, zero fail/pending/orphan; **264** unit and **78** helper checks. Unit calls `parseQuestion`, `parsePaste` and real `comprehensionEngine.detect`; the added helper vector loads the production `ocr_helper.js` in a DOM harness and fires its Load handler. The Node adapter exports call the real core. |
| `node tests/underline-toolbar.js`; `node tests/question-preview.js`; `node tests/math-tool.js`; `node tests/render-markup.js`; `node tests/single-source.js` | **10 / 9 / 37 / 70 / 10** PASS. The changed Math Tool test verifies PHP asset wiring; it is not parser evidence. Single-source tests execute the generated artifact and verify it matches core. |
| `node tools/extract-bank.js --check`; `node src/build/build.js --check`; `wc -l src/bookmarklet.js`; stripped `javascript:` piped to `node --check` | Seven bank hashes match. Build current, one line, syntax-valid, no `%HH`. `git diff --check dfd6432 HEAD` clean. |
| `php tests/php-render.php`; `php tests/admin-question-store.php`; `php tests/cbt-question-order.php`; `php -l` for each `deployed/*.php` | **33 / 8 / 14**, **7/7** lint on both PHP 8.5.12 and `$HOME/tmp/php83-review/php` 8.3.32. After initializing disposable SQLite with `GET /cbt.php`, `EL01_STAGING_DB=<candidate SQLite path> EL01_STAGING_URL=http://127.0.0.1:18118 "$HOME/tmp/php83-review/php" tests/cbt-staging.php`: **7/7** real CBT route checks. |
| Fixture provenance, failing-first behavior | Only `sample-comprehension-ambiguous.json` and `sample-comprehension-incomplete.json` expected files changed; inputs are byte-identical to base. Both are OT08 synthetic fixtures explicitly superseded by D-118. Independently read `ambiguous` lines 1–2 and 4–8 (title, body, Q6/choices) and `incomplete` lines 1–2, 4–7, 9–13 (title, body, Q7 A–C and Q8 A–D). The base failed those new option projections; candidate links Q6, while Q7 has only `option D missing` and the same `question 7 has no complete (a)-(d) option set` warning. |
| Corpus comparison | Loaded `git show dfd6432:src/parser/core.js` in Node memory; looped over the **87** `fixtures/expected/*.json` input paths using their real mode (`parsePaste`, `parseQuestion` + `applyStimulusFlags`, or `parseKey`). Compared item number, Question, A–F, flags, Constant Text, section instruction; for paste mode also header, context, regions, key, warnings and split mode. Only `sample-comprehension-ambiguous` and `sample-comprehension-incomplete` differed on those outputs. Existing tests do not exercise the adversarial layouts above. |
| Single-target positives beyond the submitted fixtures | Supplied [PASSAGE III](../../../fixtures/inputs/sample-comprehension-passage3.txt) lines 1–10 only, Q11 with its actual four options and full 1,801-character body. On candidate core and exported helper: original and one wrap before `approach (a)`, each with `PASSAGE III`, `COMPREHENSION PASSAGE III`, and `EXTRACT III` headings (six precise vectors). One linked Q11 and no warnings on each. The exact `COMPREHENSION 1994` no-body control retains year inference. |

**Production browser evidence.** Started candidate staging with `OCR_PHONE_STAGING_PORT=18118 OCR_PHONE_STAGING_TMP=$PREFIX/tmp/opencode/d118-876ea8d bash tools/start-phone-staging.sh`. Exported the base `deployed/`, `src/`, `ocr_helper.js` and staging tooling using `git archive dfd6432` into a temporary directory and started it on port `18119`, with a separate disposable SQLite path. Ran `chromium-cdp start opencode1` and Playwright/CDP with staging CSRF authentication. Candidate page requested core `2.5.28` then helper `2.4.31` (HTTP 200); both JS bodies and the base/candidate HTTP bookmarklets matched Git SHA-256. The bookmarklet evidence executes the served file with only `javascript:` stripped. Headless Chrome 157, candidate `1280×800` and `390×844`; base `1280×800`. After login browser tests counted zero POSTs. Only local staging login and the separate CBT check used HTTP POST. Stopped both PHP servers with `tools/stop-phone-staging.sh` and stopped CDP with `chromium-cdp stop opencode1`.

| Interaction | Executed or inspected |
|---|---|
| Candidate positive Load/Skip on both products and widths | Ran the exact Q6 single-passage fixture; exact Q7–8 incomplete fixture and Skip; Q6 followed by `SECTION 2:` and a standalone Q7 with combined key; key-only `6.B / 7.D` on that active list (same queue and pointer, B tick); Skip (D tick and empty Constant Text); inline partial rubric; bare-label rubric; bare mid-question `B.`; inline slash rubric; empty 1994 exam heading. Empty-candidate/no-question warning checked in core; a native no-question Load displayed `No questions found in that text.` in Chromium. |
| Adversarial matrix on both builds and products | Inline lowercase shield, vertical uppercase-parenthesized and uppercase-dot control; Q33 wrap/key, Skip of the false orphan, rejoined control; `(b).` wrap; wrapped partial rubric and Q2 Skip; one-passage re-split/key; no-stem Q6 and returned context; preselected-year title; Q19–21 partial information block and restored-D control. Node-only extensions to these cases are identified in the findings. |
| Persistence and repeat actions | On candidate, real native Load → reload → activate the built bookmarklet from the manual batch → new bookmarklet Load for `BLOCK-4`: same wrong choices through the first three states, new batch ID on replacement, same wrong choices and green dry run. Fresh queues in other test cells exclude stale-queue mediation. Parsing and fill are synchronous; replacement mid-parser is unreachable. Mid-save, network failure and concurrent save recovery were inspected as unchanged paths, not executed. |

The highest-risk interaction is a false boundary surviving parse, context binding, persisted queue, form/preview and the dry check while still carrying a valid key (`BLOCK-4`). There are separate causes for owner selection before normalization (`BLOCK-1`), region continuation and rubric tracking (`BLOCK-2`/`BLOCK-3`), ranged stimulus gating (`BLOCK-7`), unverified comprehension targets (`BLOCK-5`), and header inference after projection (`BLOCK-6`). A fix should reconcile those decisions before any consumer writes form values; duplicating the grammar in either adapter would leave the family unresolved. No admin Save, actual image upload, bookmark-manager installation, deployed-cache test or live test was run. The owner has not confirmed the changed Load behavior on a real device; this staging evidence does not satisfy the standing browser gate for a later passing review.

## Externalize-first and deployment audit

`git diff --name-status dfd6432 HEAD` and `git diff --numstat dfd6432 HEAD` give the production changes below, one generated file, four tests (`tests/{math-tool,ocr-helper,runner,unit}.js`), the two expected JSON updates, and `docs/{AGENTS,DECISIONS,DEPLOYMENT,EDGE_CASES,INVARIANTS,SPEC}.md`. Counted lines, bytes and SHA-256 from the Git base blobs and the exact checkout. No new production module or cap exception was needed; the direct owner decision covers the EC-97/EC-98 behavior and dependent assertions. The helper and PHP diffs contain version wiring only. Storage keys/shapes, PHP required options, CSRF, PRG, and success text have no change.

| Production path | Base → candidate (LF lines / bytes) | Add / del | Candidate SHA-256 | Responsibility, deployment and evidence |
|---|---|---:|---|---|
| `src/parser/core.js` | 2939 / 116200 → 2938 / 116493 | +25/−26 | `91f223bd071435dbbb228814cead137364533e0b197b73cef94cc1a15350b965` | Canonical pure parser, site-root `src/parser/core.js`, also inlined into the generated bookmarklet. Node suites and both real Loads execute it. |
| `ocr_helper.js` | 294 / 10733 → 294 / 10733 | +1/−1 | `a6b6369559b4b5531dfe38d18e20c36876037cfdfc9a3a41d09ab62c2e8a1e32` | Root manual adapter, core pin `2.5.28`; real exported adapter/Load/Skip plus missing/mismatched version harness checks. Exempt under D-116. |
| `deployed/admin_questions.php` | 1057 / 62993 → 1057 / 62993 | +2/−2 | `0a2438f32e1b2f8d16d1184afcf9846448d14c54ffe60ff8f3df5252611b14ad` | Site-root PHP form; only the core/helper query tokens changed. Both PHP lints and authenticated HTTP verified wiring. |

`git diff --numstat --no-index` versus the frozen archived copies: `admin_questions-2026-10-31.php` +99/−88 (**+11 net ≤ +20**), `cbt-2026-10-31.php` +79/−38 (**+41 ≤ +60**), `answer_details-2026-11-02.php` +21/−3 (**+18 ≤ +30**), and `ocr_helper-2026-11-01.js` +217/−46 (exempt). CBT and details are byte-identical to base.

Recomputed **20/20** LF counts/bytes/SHA-256 in the [manifest](../../DEPLOYMENT.md#L57-L84): the three changed rows above; `deployed/{admin_question_store,cbt,cbt_question_order,subject_display,answer_details,render}.php`; `src/underline-toolbar.js`, `src/question-preview.{js,css}`, `src/math-tool.{js,css}`, `src/owner-tool/render.js`; and ops `01-constant-text.sql`, `02-constant-text-rollback.sql`, `03-english-lexis-structure.sql`, `04-english-lexis-structure-rollback.sql`, `README.md` under `deployed/sql/`. No SQL change or new migration evidence claimed.

**Excluded artifacts:** `src/bookmarklet.js` is generated (`+1/−1`, 1 line / 200721 → 200831 bytes including LF, SHA-256 `d013249ffbfcff93cca90ba6979fb15619b6e8ff31e68fca555184695ac1c9a6`). Its inputs are core, `src/bookmarklets/stimulus/{autosave,image-plan,save-flight}.js`, and `src/ui/ui.js`; only core changed. `src/bookmarklet.min.js` was not used. Supplied root `admin_questions.php`, `cbt.php`, `answer_details.php`, and `cbt_practice.php`, archived migration/live sources and schema snapshots, `release-workspace/` and staging tools have no commit diff. Test inputs, expected JSON and tests are evidence, not deployment files. Test server databases and logs are outside both review and primary worktrees.

## Handoff

**Review complete; BLOCK, not integration-ready. Commit deferred.** Only this uncommitted review record is written. With separate owner authorization, publish only this record to `scratch/field-contract-paren-options`. Run the first fix round on the owner's scratch checkout containing the reviewed commit and the published record. Treat the IDs below as direct D-118 findings, with no active cycle map. This review authorizes no integration or release action.

NEXT COMMAND: @docs/plan/prompts/fix-session.md fix D-118 against 876ea8d8960ae8edf0748b4cbad3c8b9a4607151 from docs/plan/reviews/d118-field-contract-review.md BLOCK-1 BLOCK-2 BLOCK-3 BLOCK-4 BLOCK-5 BLOCK-6 BLOCK-7 FIX-1
