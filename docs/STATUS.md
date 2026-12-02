# Current Status

Last updated: 2026-12-02.

## Active cycle

- Cycle: none active. `live-fixes-2026-12` (`LF01`–`LF04`, started 2026-11-29
  from `owner-tool-integration` `5e39d69`) was archived on 2026-12-02 after
  cycle close (`0e99670`) settled on `scratch/live-fixes-cycle`; its immutable
  map is preserved at
  [`plan/prompts/cycles/live-fixes-2026-12.md`](plan/prompts/cycles/live-fixes-2026-12.md).
- Active map: none. [`plan/prompts/phase-map.md`](plan/prompts/phase-map.md)
  declares no cycle until the owner confirms a new scope. (`LF01`
  `done`, integrated at `f4613b0` after [re-review 4](plan/reviews/live-fixes-2026-12-phase-1-re-review-4.md)
  returned `PASS WITH ACCEPTED FINDINGS`; `LF02` `done`, integrated at `fe23734`
  after [re-review 8](plan/reviews/live-fixes-2026-12-phase-2-re-review-8.md)
  returned `PASS`; `LF03` `done`, integrated at `8b94c76` after
  [phase-3 re-review](plan/reviews/live-fixes-2026-12-phase-3-re-review.md)
  returned `PASS WITH ACCEPTED FINDINGS`; `LF04` `done`, integrated at `b3f5458`
  and `8dddf34` after [phase-4 re-review](plan/reviews/live-fixes-2026-12-phase-4-re-review.md)
  of `bcf4417` closed `BLOCK-1`/`BLOCK-3`/`BLOCK-4`, passed `BLOCK-2`
  geometry/assets, and the owner confirmed the Brave/Android phone check
  (`?v=1.1.6`/`?v=1.1.4`); [cycle-wide re-review 2](plan/reviews/live-fixes-2026-12-cycle-re-review-2.md)
  of `8dddf34` returned `PASS WITH ACCEPTED FINDINGS` and was committed with
  cycle close at `0e99670`).
- The [cycle-wide review](plan/reviews/live-fixes-2026-12-cycle-review.md) is
  complete at `000a638` (`144e296` published the record and D-117 scope).
  [D-117](DECISIONS.md#d-117--shared-context-paste-order-and-synthetic-cases)
  rejects the synthetic stacked layouts (`BLOCK-17` and the combined case)
  with zero fix rounds. The single owner-authorized `BLOCK-18` fix attempt
  (`f7e605f`; `src/parser/core.js` `2.5.27`, `ocr_helper.js` pin `2.5.27`,
  `deployed/admin_questions.php` `?v=2.5.27`/`?v=2.4.30`) was published with
  its [independent cycle re-review](plan/reviews/live-fixes-2026-12-cycle-re-review.md)
  at `1009533`, which returned `PASS WITH ACCEPTED FINDINGS` and closed
  `BLOCK-18` with no new `BLOCK` or `FIX`. The fix and record are integrated
  on `scratch/live-fixes-cycle` at `1009533`. Non-blocking cycle `NOTE-6` and
  LF03 `NOTE-1` remain carried; neither gates close.
- Cycle close (2026-12-02): prior local close commit `902f3c3` (not pushed, cycle
  not archived) was superseded by adding and settling `LF04` (`b3f5458`,
  integrated at `8dddf34` with owner Brave/Android confirmation).
  [Cycle-wide re-review 2](plan/reviews/live-fixes-2026-12-cycle-re-review-2.md)
  of `8dddf34` returned `PASS WITH ACCEPTED FINDINGS` (zero new `BLOCK`/`FIX`;
  `BLOCK-17` rejected under `D-117`; `BLOCK-18` closed; non-blocking
  `Cycle NOTE-6` and `LF03 NOTE-1` carried). Cycle Close Gate 1 and Gate 2 (`go`)
  passed against `8dddf34` (`87` Node fixtures, `262` unit, `77` helper, `10`
  underline, `9` preview, `37` math-tool, `70` render-markup, `10` single-source,
  `extract-bank`, `build --check`; PHP `8.5.12`/`8.3.32` `33/8/14` and `7/7`
  lint; `cbt-staging` `7/7`; `20/20` manifest; Chromium staging + owner
  Brave/Android confirmation; unchanged SQL from `5e39d69`). Updates only
  [`live-fixes-2026-12-cycle-re-review-2.md`](plan/reviews/live-fixes-2026-12-cycle-re-review-2.md)
  and cycle close docs were committed at `0e99670` on `scratch/live-fixes-cycle`,
  and the cycle map was archived on 2026-12-02 to
  [`plan/prompts/cycles/live-fixes-2026-12.md`](plan/prompts/cycles/live-fixes-2026-12.md).
  No push, real-branch merge, package, deploy, or live action was performed.
- Scope:
  1. `LF01` (`done`) — Parser robustness (`regressedBug.txt` Q8–11 `I. HIV/AIDS` routing & PC03 `(see C.)` parenthetical option references).
  2. `LF02` (`done`, `BLOCK-1`–`BLOCK-18` closed; phase settlement `2.5.26`/`2.4.28` at `fe23734`, cycle `BLOCK-18` fix `2.5.27`/`2.4.30` at `1009533`) — Passage & cloze `constant_text` convergence (passage body only) across bookmarklet and deployed `ocr_helper.js`, plus manual helper Answer Key support.
  3. `LF03` (`done`, `BLOCK-1`/`BLOCK-2`/`FIX-1` closed; non-blocking `NOTE-1` carried; `math-tool.js?v=1.1.4`, integrated at `8b94c76`) — Option Math Tool targeting (`question_text` and `option_a`–`option_d` only), empty-hidden previews across all fields, and `deployed/cbt.php` option CSS fix.
  4. `LF04` (`done`, `BLOCK-1`–`BLOCK-4` closed; `bcf4417`, `math-tool.js?v=1.1.6` / `math-tool.css?v=1.1.4`, owner Brave/Android phone check confirmed 2026-12-02, integrated at `b3f5458`) — Focus-only target stability (removing `touchstart`/`mousedown`), `preventScroll: true` insertion/pill focus, preserved `selectionDirection` on pill switches, `≥38px` mobile target pills, interactive `Question | A | B | C | D` target pills (`math-tool.js?v=1.1.6` / `math-tool.css?v=1.1.4`), reconciled `docs/DEPLOYMENT.md`, and complete `tests/math-tool.js` regressions (`37` vectors).
- `LF01` implementation (2026-11-29, branch `scratch/lf01-parser-robustness`, package
  base `e7fe12b`, owner `go` at Gate 2): the two items the previous cycle
  deferred are fixed at their root causes. A governed enumerator list (`I.
  HIV/AIDS` … `VII. Fundamental human right`) stays with its stimulus intro and
  reaches `constantText` instead of `sectionInstruction`, and a label inside a
  same-line reference parenthesis (`(see A.)`–`(see D.)`) is no longer that
  letter's boundary when a real label exists. Files: `src/parser/core.js`
  (2,486 L / 94,394 B, `06cc113b…`, version `2.5.12`), `ocr_helper.js`
  (131 L / 5,221 B, `8985410c…`, pin `2.5.12`), `deployed/admin_questions.php`
  (1,057 L / 62,985 B, `8dbe7551…`, `?v=2.5.12`, cumulative live-origin
  `+99/−88` against the archived snapshot), rebuilt `src/bookmarklet.js`
  (1 L / 182,707 B, `93c7dc37…`), plus `tests/unit.js` (216), `tests/ocr-helper.js`
  (48 real Load vectors), and the new `fixtures/expected/regressed-bug-civic.json`
  transcribed from the owner's `regressedBug.txt` copy at
  `tests/fixtures/regressed-bug-civic.txt`. Both defects were reproduced
  failing-first (runner 86/1, unit 214/2). Full Node baseline green: 87 runner,
  216 unit, 48 helper, 10 underline, 7 preview, 26 math-tool, 69 render-markup,
  10 single-source, 7 bank hashes, `build.js --check`, rebuilt body `node --check`.
  The four owner-superseded `(see …)` expectations were updated under
  [`live-fixes/lf-01-gate1-unblock.md`](plan/live-fixes/lf-01-gate1-unblock.md).
  PHP suites and `php -l` were not run in this sandbox (owner-approved Node-only
  evidence); rigorous review of the pushed ref is required before any merge; no
  deploy, live write, or real-branch edit.
- `LF01` phase-1 fix session (2026-11-29, Gate 1 `go, approve D1`, review
  [`live-fixes-2026-12-phase-1.md`](plan/reviews/live-fixes-2026-12-phase-1.md)):
  `BLOCK-1`–`BLOCK-5` and `FIX-1` were reproduced failing-first on candidate
  `2407dfb` and are fixed. `src/parser/core.js` (2,552 L / 97,682 B,
  `9bf1434a…`, version `2.5.13`) drops a compact answer-key footer from the
  manual chunk, keeps `(see X.)` through inline and folded layouts, prefers the
  real A–D line chain over a mid-line mention, and owns a governed list through
  a caption, blank line, or leading paste. `ocr_helper.js` (131 L / 5,221 B,
  `325c114e…`, pin `2.5.13`) and `deployed/admin_questions.php` (1,057 L /
  62,985 B, `1d91be68…`, `?v=2.5.13` / `?v=2.4.15`, live-origin `+99/−88`)
  rotate both tokens; the rebuilt `src/bookmarklet.js` is 1 L / 184,375 B
  (`bcae1d7a…`), and `docs/DEPLOYMENT.md` is reconciled 20/20. `D1` corrected
  the two existing `tests/unit.js` assertions that froze the `BLOCK-2` values.
  Baseline: 87 runner, 219 unit, 51 helper, 10 underline, 7 preview, 26
  math-tool, 69 render-markup, 10 single-source, 7 bank hashes, build check;
  PHP 8.3.32 33 renderer, 8 store, 14 ordering, 7/7 lint. Disposable SQLite
  staging plus a real Chromium Load passed every frozen manual and generated-
  artifact vector, and the stale helper URL was never requested. Independent
  re-review of the frozen matrix is required; no merge, deploy, or live action.
- `LF01` phase-1 re-review fix session (2026-11-29, Gate 1 `go` with no owner
  decisions, target `df72a07` = reviewed `6d60700` plus its published record):
  `BLOCK-6`–`BLOCK-8` were reproduced failing-first through the real manual and
  bookmarklet paths and are fixed in `src/parser/core.js` (2,572 L / 98,765 B,
  `667cdba7…`, version `2.5.14`): a separator-only compact-footer remainder keeps
  `The sum: 3 a + 2 b = 7` in Option D, a case-insensitive letter scan keeps
  lowercase `(see c.)`/`(see a.)` references inside their field, and a heading
  after a governed list binds to the following stems instead of Constant Text.
  `ocr_helper.js` pins `2.5.14` (`eda80318…`), `deployed/admin_questions.php`
  loads `?v=2.5.14` then `?v=2.4.16` (`91f59c2e…`, live-origin `+99/−88`), the
  rebuilt `src/bookmarklet.js` is 1 L / 184,604 B (`1ccc4a42…`), and
  `docs/DEPLOYMENT.md` is 20/20. Tests are additive only (222 unit, 54 helper).
  Baseline green on Node v24.22.1 and static PHP 8.3.32 (87 runner, 10 underline,
  7 preview, 26 math-tool, 69 render-markup, 10 single-source, 7 bank hashes,
  build check; 33 renderer, 8 store, 14 ordering, 7/7 lint) plus real native and
  regenerated-bookmarklet Loads on disposable SQLite staging. Re-review is
  required; nothing was committed, merged, deployed or written live.
- `LF01` phase-1 re-review 2 fix session (2026-11-30, Gate 1 `go`, target
  `8e34ba1` = reviewed `2b62ce9` plus its published record): `BLOCK-9`–`BLOCK-11`
  were reproduced failing-first through the real manual and bookmarklet paths
  and are fixed in `src/parser/core.js` (2,622 L / 101,341 B, `3a86b50e…`,
  version `2.5.15`): a complete-looking option set now re-runs the inline label
  scan when a letter is only a parenthetical reference (`BLOCK-9`), a
  heading-shaped line between two governed list entries stays list text
  (`BLOCK-10`), and a leading after-list heading binds to the covered questions
  instead of Constant Text (`BLOCK-11`). `ocr_helper.js` pins `2.5.15`
  (`ee9fa687…`), `deployed/admin_questions.php` loads `?v=2.5.15` then
  `?v=2.4.17` (`9d462245…`, live-origin `+99/−88`), the rebuilt
  `src/bookmarklet.js` is 1 L / 186,088 B (`9443f737…`), and
  `docs/DEPLOYMENT.md` is 20/20. Tests are additive only (225 unit, 57 helper).
  Baseline green on Node v24.22.1 and static PHP 8.3.32 (87 runner, 10 underline,
  7 preview, 26 math-tool, 69 render-markup, 10 single-source, 7 bank hashes,
  build check; 33 renderer, 8 store, 14 ordering, 7/7 lint) plus real native and
  regenerated-bookmarklet Loads on disposable SQLite staging. Re-review is
  required; the fix was committed and pushed to `scratch/lf01-parser-robustness`
  on the owner's explicit request; nothing was merged, deployed or written live.
- `LF01` phase-1 re-review 3 fix session (2026-11-30, Gate 1 `go`, target
  `8589a74` = reviewed `7c0db3e` plus its published record): re-review 3 closed
  `BLOCK-9`–`BLOCK-11` and opened `BLOCK-12`, where a leading S3 paste with only
  the seventh entry in all caps lost that entry from all four Constant Text
  fields. Reproduced failing-first and fixed in `src/parser/core.js` (2,637 L /
  102,091 B, `bb7e2770…`, version `2.5.16`): `headRegionGroups` keeps leading
  governed enumerators as stimulus body and leaves only the remainder as the
  heading region, and `trimLeadingListHeading` stops at a trailing governed
  entry. `ocr_helper.js` pins `2.5.16` (`59137b6d…`),
  `deployed/admin_questions.php` loads `?v=2.5.16` then `?v=2.4.18`
  (`919aca46…`, live-origin `+99/−88`), the rebuilt `src/bookmarklet.js` is
  1 L / 186,445 B (`5497e370…`), and `docs/DEPLOYMENT.md` is 20/20. Tests are
  additive only (226 unit, 58 helper). Baseline green on Node v24.22.1 and
  static PHP 8.3.32 (87 runner, 10 underline, 7 preview, 26 math-tool, 69
  render-markup, 10 single-source, 7 bank hashes, build check; 33 renderer, 8
  store, 14 ordering, 7/7 lint) plus real native and regenerated-bookmarklet
  Loads with the frozen controls on disposable SQLite staging. Re-review is
  required; the fix was committed and pushed to `scratch/lf01-parser-robustness`
  on the owner's explicit request; nothing was merged, deployed or written live.
- `LF02` implementation (2026-11-30, branch `freebuff/8be05ec679d6aa86fcf29593`
  provisioned as `scratch/lf02-constant-text-and-helper`, package base
  `521a22b`, owner `go` at Gate 2 then explicit commit/push): linked
  comprehension and cloze items now carry `constantText = context.text` with
  only leading passage intro lines stripped, in `src/parser/core.js` (2,657 L /
  103,028 B, `3dad7b1b…`, version `2.5.17`). The deployed `ocr_helper.js` (258 L
  / 9,514 B, `91320197…`, pin `2.5.17`) parses through `core.parsePaste` and
  supports combined and key-only answer-key loading (`ansKey`, `ansKeyBatch`,
  `ansKeyConflicts`), E/F→D tick, `#ans_msg`, `#ans_clear`, and
  `#constant_text` fill/clear while remaining manual-submit only (no
  `needsImage` blocking, dry run, autosave, in-place save, image plan, or batch
  history). `deployed/admin_questions.php` (1,057 L / 62,985 B, `f8709ebf…`)
  loads `?v=2.5.17` then `?v=2.4.19` (live-origin `+99/−88`, `+11` net), the
  rebuilt `src/bookmarklet.js` is 1 L / 187,211 B (`24c7d880…`), and
  `docs/DEPLOYMENT.md` is 20/20. Failing first on the base: linked
  comprehension/cloze `constantText` was undefined and the base helper loaded 2
  of 4 cloze items with no key or `#constant_text`. Tests are additive except
  for the superseded pre-`D-116` policy assertions: 230 unit and 61 helper
  checks. Baseline green on Node v24.22.1 and static PHP 8.3.23 (87 runner, 10
  underline, 7 preview, 26 math-tool, 69 render-markup, 10 single-source, 7 bank
  hashes, build check; 33 renderer, 8 store, 14 ordering, lint) plus a real
  disposable SQLite/Chromium staging run of the deployed helper and regenerated
  bookmarklet (comprehension, cloze, `regressedBug.txt`, key-only paste, clear
  key, no save/autosave). Rigorous review is required; the implementation was
  committed and pushed on the owner's explicit request; nothing was merged,
  deployed, or written live.
- `LF02` phase-2 fix session (2026-11-30, Gate 1 `go, approve D1`, target
  `37ef1a0` = reviewed `8ed02bf` plus [phase-2 review](plan/reviews/live-fixes-2026-12-phase-2.md)):
  `BLOCK-1`–`BLOCK-6` were reproduced failing-first on the unfixed candidate and
  are fixed. `src/parser/core.js` (2,698 L / 105,221 B, `88c4d59c…`, version
  `2.5.18`, `+69/−8` from package base `521a22b`) now requires passage/rubric
  cues in `stripPassageIntro` (keeping prose starting with `Use`/`Read`/`Study`/
  `Refer to`), strips wrapped rubric continuations, below-heading `SECTION`
  lines, and `={3,}` cloze dividers (`BLOCK-2`, `BLOCK-3`), and drops
  marker-only `PASSAGE` headings/markers without image-intro lines so inline
  `(a)`–`(d)` options parse cleanly (`BLOCK-4`). `ocr_helper.js` (287 L / 10,384
  B, `49f40f04…`, pin `2.5.18`, `+170/−14` from package base, `+211/−47` vs
  live snapshot, exempt per `D-116`) adds `#ocr_show` (`Show paste box`, `D1`)
  for active mid-queue key-only pastes (`BLOCK-1`), clears `correct_option`
  radios directly in `#ans_clear` without calling `fillForm` (`BLOCK-5`), and
  re-reads `ansKey`/`ansKeyConflicts`/unbatched `how` from `localStorage` on
  fill/render (`BLOCK-6`). `deployed/admin_questions.php` (1,057 L / 62,985 B,
  `595989a6…`, `?v=2.5.18`/`?v=2.4.20`, live-origin `+99/−88`, `+11` net) and
  rebuilt `src/bookmarklet.js` (1 L / 189,244 B, `7a6cc93e…`) are reconciled
  with `docs/DEPLOYMENT.md` 20/20 and `NOTE-1` in the handoff. Additive tests:
  233 unit, 65 helper. Full Node v26.13.0 and PHP 8.5.12 / 8.3.32 baseline
  green (87 runner, 10 underline, 7 preview, 26 math-tool, 69 render-markup, 10
  single-source, 7 bank hashes, `build.js --check`, `node --check`; 33 renderer,
  8 store, 14 ordering, 7/7 lint), plus Chromium staging checks on both the
  deployed helper (desktop + 390px) and generated bookmarklet including the
  two-tab `BLOCK-6` replay and governed image pause (zero POSTs). Re-review is
  required; nothing was committed, merged, deployed, or written live.
- `LF02` phase-2 re-review fix session (2026-11-30, Gate 1 `go, approve D1`,
  target `e9eb197` = reviewed `7f243a8` plus
  [re-review 1](plan/reviews/live-fixes-2026-12-phase-2-re-review.md)):
  `BLOCK-7` and `BLOCK-8` were reproduced failing-first. `src/parser/core.js`
  (2,701 L / 105,374 B, `06a80e0c…`, version `2.5.19`, `+72/−8` from package
  base `521a22b`) now treats `SECTION <letter>` as a heading only when its
  remainder is empty, separator-led, or all-caps, keeping ordinary prose that
  starts with `Section A` as the passage body. `ocr_helper.js` (287 L / 10,419
  B, `0f0042c8…`, pin `2.5.19`, `+170/−14` from package base, `+211/−47` vs
  live snapshot, exempt per `D-116`) rejects a legacy key when a persisted
  `ansKeyBatch` string belongs to another list, leaving `ansKey` and
  `ansKeyBatch` intact and showing the existing another-list message.
  `deployed/admin_questions.php` (1,057 L / 62,985 B, `4f29fc97…`, `?v=2.5.19`/
  `?v=2.4.21`, live-origin `+99/−88`, `+11` net) and rebuilt
  `src/bookmarklet.js` (1 L / 189,391 B, `53666652…`) are reconciled with
  `docs/DEPLOYMENT.md` 20/20. Additive tests: 234 unit, 67 helper. Full Node
  v26.13.0 and PHP 8.5.12 / 8.3.32 baseline green (87 runner, 10 underline, 7
  preview, 26 math-tool, 69 render-markup, 10 single-source, 7 bank hashes,
  `build.js --check`, `node --check`; 33 renderer, 8 store, 14 ordering, 7/7
  lint), plus before/after disposable Chromium staging on both products for the
  exact `BLOCK-7` paste, the genuine-heading and combined-rubric controls, the
  two-tab `BLOCK-8` replay, and the `BLOCK-6` same-batch and deliberate-key
  controls with zero POSTs. Re-review is required; nothing was committed,
  merged, deployed, or written live.
- `LF02` phase-2 re-review 2 fix session (2026-11-30, Gate 1 `go, approve D1`,
  target `c43b23e` = reviewed `2a34aa9` plus
  [re-review 2](plan/reviews/live-fixes-2026-12-phase-2-re-review-2.md)):
  `BLOCK-9` was reproduced failing-first on both real products: a titled
  `SECTION A Comprehension` heading and its `Read the passage...` rubric entered
  `constantText` on both linked items. `src/parser/core.js` (2,701 L / 105,405
  B, `03fd8c00…`, version `2.5.20`, `+72/−8` from package base `521a22b`) now
  also treats a title-shaped, non-sentence remainder after `SECTION <letter>`
  as a heading, so the exact vector keeps only `The body only line.` while
  `Section A was closed after the storm.` stays prose. `ocr_helper.js` (287 L /
  10,419 B, `7add224d…`, pin `2.5.20`, `+170/−14`, exempt per `D-116`) and
  `deployed/admin_questions.php` (1,057 L / 62,985 B, `a6895b49…`,
  `?v=2.5.20`/`?v=2.4.22`, live-origin `+99/−88`, `+11` net) rotate tokens;
  rebuilt `src/bookmarklet.js` (1 L / 189,422 B, `30cc5a1e…`) is reconciled
  with `docs/DEPLOYMENT.md` 20/20. Additive tests: 235 unit, 68 helper. Full
  Node v26.13.0 and PHP 8.5.12 / 8.3.32 baseline green, plus before/after
  disposable Chromium staging on both products: the leak reproduced before and
  the exact titled vector, colon/all-caps/bare-heading, `BLOCK-7` prose, and
  combined wrapped-rubric controls passed after, with zero question POSTs.
  Re-review is required; nothing was committed, merged, deployed, or written
  live.
- `LF02` phase-2 re-review 3 fix session (2026-11-30, `go, approve D1 D2,
  decline D3`, target `115d4c7`): [re-review 3](plan/reviews/live-fixes-2026-12-phase-2-re-review-3.md)
  closed `BLOCK-9` and opened `BLOCK-10`, a lost first line of OCR-wrapped
  comprehension prose. The [additive fix](plan/live-fixes/lf-02-constant-text-and-helper.md#phase-2-re-review-3-fix-note)
  takes account of a completed rubric and a lowercase continuation before
  treating the first line as prose. Core `2.5.21` and helper `?v=2.4.23` were
  verified on both products with the wrapped and unwrapped vectors, the prior
  controls and the cloze fixtures at 1280px and 390px; zero question POSTs. Full
  Node/PHP baseline passed (87 fixture, 236 unit, 69 helper). Commit/push and
  independent re-review are pending.
- `LF02` phase-2 re-review 4 `BLOCK-11` fix session (2026-12-01,
  `go, approve D1`, target `d5a72b2`): [re-review 4](plan/reviews/live-fixes-2026-12-phase-2-re-review-4.md)
  closed `BLOCK-10` and opened `BLOCK-11`, a genuine titled `SECTION A
  Comprehension` heading after the rubric that entered Constant Text once the
  body started lowercase. The [additive fix](plan/live-fixes/lf-02-constant-text-and-helper.md#phase-2-block-11-fix-note)
  drops that exact title via a whole-remainder match while preserving earlier
  wraps, `Comprehension scores rose`, and the colon/all-caps/bare controls.
  Failing-first reproduced on unit and helper; core `2.5.22` and helper
  `?v=2.4.24` verified on both products at 1280px and 390px with 15 vectors;
  zero question POSTs. Full Node/PHP baseline passed (87 fixture, 237 unit, 70
  helper). Commit/push and independent re-review are pending.
- `LF02` phase-2 re-review 5 fix session (2026-12-01, `go, approve D1`,
  target `6f235a7`): [re-review 5](plan/reviews/live-fixes-2026-12-phase-2-re-review-5.md)
  closed `BLOCK-11` and opened `BLOCK-12` (a consumed title dropped the
  following wrapped passage prose) and `BLOCK-13` (the deployment manifest
  still described the previous build). The [fix handoff](plan/live-fixes/lf-02-constant-text-and-helper.md#phase-2-re-review-5-fix-note-block-12-block-13-d1-approved)
  records the two-state title/prose guard, the owner-added `PART I Reading
  Skills` check, the three reconciled manifest rows with a recomputed 20/20
  audit, and core `2.5.23` / helper `?v=2.4.25`. Failing-first reproduced on
  unit and helper; before/after Chromium staging at 1280px and 390px passed
   28/28 after runs with zero question POSTs. Full Node/PHP baseline passed
   (87 fixture, 238 unit, 71 helper). Re-review 6 closed both findings.
- `LF02` phase-2 `BLOCK-14` (2026-12-01): [re-review 6](plan/reviews/live-fixes-2026-12-phase-2-re-review-6.md)
  closed `BLOCK-12`/`BLOCK-13` and reproduced both directions of the remaining
  error: a lowercase stacked heading leaked and wrapped sentence-case prose
  was truncated. The [scratch fix](plan/live-fixes/lf-02-constant-text-and-helper.md#phase-2-block-14-fix-note)
  uses a shared preamble boundary backed by heading or rubric evidence,
  rather than a capitalization guess. The exact before/after browser replays
  and full baseline pass for the correction (`2.5.24`/`2.4.26`; 87 runner,
  243 unit, 74 helper). Commit, push, and independent re-review are pending.
- `LF02` family-level ownership follow-up (2026-12-01): the
  [root-cause handoff](plan/live-fixes/lf02-shared-ownership.md) records the
  actual competing parser decisions across governed lists, headings/rubrics,
  cloze and nearby diagram/text scopes. The new scratch candidate (`2.5.25` /
  `2.4.27`) resolves ownership before field assignment. The 87-fixture,
  255-unit and 75-helper suites and both staged browser products pass.
- `LF02` phase-2 `BLOCK-15`/`BLOCK-16` fix (2026-12-01, Gate 1 `go, approve
  D1`, target `88268c0` = reviewed `558ef9e` + published
  [re-review 7](plan/reviews/live-fixes-2026-12-phase-2-re-review-7.md)): both
  faults are fixed at the ownership layer. An overlapping second ranged
  directive now keeps its own printed span (no directive text in Constant
  Text), and a governed diagram inside or beside a passage keeps its own
  evidence, so the passage stays prose and Q3/Q4 keep `needsImage`. Core
  `2.5.26` (2,928 L / 115,485 B, package `+511/−220`), helper pin `2.5.26`,
  admin tokens `?v=2.5.26`/`?v=2.4.28`, rebuilt `src/bookmarklet.js` 199,635 B,
  manifest 20/20. Additive tests only (260 unit, 76 helper, five new literal
  vectors). Full Node/PHP baseline green, four disposable Chromium walks at
  1280px and 390px with native `FormData`, keyed `V1` dry pause at `#3`, zero
  question POSTs. Committed and pushed to `scratch/lf02-passage-boundary`; see
  the [fix note](plan/live-fixes/lf-02-constant-text-and-helper.md#phase-2-block-15--block-16-fix-note-2026-12-01).
- `LF02` phase-2 [re-review 8](plan/reviews/live-fixes-2026-12-phase-2-re-review-8.md)
  (2026-12-01, candidate `67d212b`, published at `fe23734`): `PASS`, closing
  `BLOCK-15`/`BLOCK-16`; every LF02 blocker is closed. `LF02` is `done` and
  fast-forward integrated into `scratch/live-fixes-cycle` at `fe23734`.
- `LF03` implementation (2026-12-01, branch `scratch/lf03-option-math-previews`,
  package base `0d79110`, owner `go` at Gate 2): extended `src/math-tool.{js,css}`
  to target `#question_text` and `#option_a`–`#option_d` only (excluding
  `#constant_text`) with `#math_tool_target` and option `maxlength="500"` guard;
  added inline Option A–D previews and unilateral empty-hidden hiding across all
  6 fields + `#owner_tool_preview_panel` in `src/question-preview.{js,css}` with
  helper/bookmarklet `input` dispatch (`ocr_helper.js`, `src/ui/ui.js`, rebuilt
  `src/bookmarklet.js`); scoped `deployed/cbt.php` `.option > span { line-height: 1.45; }`;
  rotated tokens in `deployed/admin_questions.php` (`?v=1.1.4`/`1.1.2`/`2.4.29`/`1.1.1`/`1.1.3`)
  and reconciled `docs/DEPLOYMENT.md` 20/20. Full Node & PHP 8.5.12 baseline plus
  disposable SQLite/Chromium staging (`1280x800` & `390x844`) passed; rigorous
  review ([`live-fixes-2026-12-phase-3.md`](plan/reviews/live-fixes-2026-12-phase-3.md))
  returned `BLOCK` (`BLOCK-1`, `BLOCK-2`, `FIX-1`, plus non-blocking `NOTE-1`).
- `LF03` phase-3 fix session (2026-12-01, `go, approve D1`, target `75a7e6a` =
  reviewed `2c9df67` + published review): reproduced `BLOCK-1`, `BLOCK-2`, and
  `FIX-1` failing-first and fixed them (`NOTE-1` untouched). `src/math-tool.js`
  (809 L / 26,366 B, `146af710…`, `+175/−26` from base `0d79110`) syncs target
  selections after native `reset` (`ocr_load`/`ocr_skip` too, ignoring cancelled
  resets and flushing pending resets before toolbar reads) and enforces the
  500 UTF-8 byte server ceiling atomically on native option writes.
  `tests/render-markup.js` (337 L / 13,441 B) adds `LF03 BLOCK-2` covering real
  `render.js` output in `.option > span > .option-text` and `#resultDetails`,
  CSS specificity cascade (passing `.option > span` vs failing `.option span`
  control), and 12-rule shape parity; `tests/math-tool.js` (894 L / 39,754 B)
  adds `BLOCK-1`/`FIX-1` regressions and `D1`'s `?v=1.1.4` check.
  `deployed/admin_questions.php` rotates `src/math-tool.js?v=1.1.4` (live-origin
  `+11` ≤ `+20` cap); `docs/DEPLOYMENT.md` reconciled 20/20. Full Node & PHP
  `8.5.12`/`8.3.32` baseline (`87` runner, `260` unit, `76` helper, `10`
  underline, `9` preview, `30` math-tool, `70` render-markup, `10` single-source,
  `extract-bank`, `build --check`; `33` render, `8` store, `14` ordering, `7/7`
  lint) plus real Chromium/SQLite staging (`1280×800` & `390×844`) pass.
  Re-review required (`Commit: deferred`; see
  [`lf-03-option-math-previews.md`](plan/live-fixes/lf-03-option-math-previews.md#phase-3-fix-note-block-1-block-2-fix-1-d1-approved)).
- `LF03` phase-3 [re-review](plan/reviews/live-fixes-2026-12-phase-3-re-review.md)
  (2026-12-01, candidate `79cb48a`, published at `8b94c76`): `PASS WITH
  ACCEPTED FINDINGS`, closing `BLOCK-1`, `BLOCK-2`, and `FIX-1` on their frozen
  contracts; pre-existing developer-guide `NOTE-1` remains carried forward and
  non-blocking. `LF03` is `done` and fast-forward integrated into
  `scratch/live-fixes-cycle` at `8b94c76`; `LF01`–`LF03` are all phase-settled.
- `LF04` phase-4 [re-review](plan/reviews/live-fixes-2026-12-phase-4-re-review.md)
  (2026-12-02, candidate `bcf4417`, published at `b3f5458`): closed `BLOCK-1`,
  `BLOCK-3`, and `BLOCK-4` on their frozen contracts and verified `BLOCK-2`
  geometry (`38px` mobile pills) and asset wiring (`math-tool.js?v=1.1.6` /
  `math-tool.css?v=1.1.4`) with no new `BLOCK` or `FIX`, holding solely on the
  owner Brave/Android recheck. On 2026-12-02 the owner confirmed the phone check
  was fine, clearing the `BLOCK-2` / standing UI/UX browser gate. `LF04` is
  `done` and fast-forward integrated into `scratch/live-fixes-cycle` at
  `b3f5458`; `LF01`–`LF04` are all phase-settled and ready for the cycle-wide
  rigorous review.
- Prior cycle `parser-convergence-2026-11` was archived on 2026-11-28 after cycle
  close (`a17e767`) was pushed to `scratch/parser-convergence-cycle` and
  fast-forwarded onto `owner-tool-integration` (`main` stays held at `94a7593`
  pending explicit owner authorization after this cycle settles). Its immutable
  map is preserved at
  [`plan/prompts/cycles/parser-convergence-2026-11.md`](plan/prompts/cycles/parser-convergence-2026-11.md).
- [PC08](plan/parser-convergence/pc-08-key-comparator-retirement.md) is `done`:
  `scratch/parser-convergence-cycle` fast-forwarded locally from `ee3aafa` to
  `161e774`. The [Phase 8 re-review](plan/reviews/parser-convergence-2026-11-phase-8-re-review.md)
  of `3db358d`, published at `161e774`, returned `PASS WITH ACCEPTED FINDINGS`
  and closed `BLOCK-45` with no new `BLOCK` or `FIX`. This handoff reconciles
  `NOTE-10`. The temporary key comparator is retired; the chosen stimulus
  bookmarklet is byte-identical to `ee3aafa`, and the Git rollback is
  `ee3aafa:src/bookmarklets/key/bookmarklet.js`. The remote scratch cycle line
  remains at `ee3aafa`, which published [cycle re-review 4](plan/reviews/parser-convergence-2026-11-cycle-re-review-4.md)
  closing `BLOCK-44` and `FIX-7`.
- Earlier settled packages: `PC01`, `PC02`, `PC03`, and `PC07` are `done` and
  review-settled. `PC07` fast-forward merged from `scratch/pc07-stimulus-first`
  into the scratch cycle line over prior tip `9afe4f8`, with
  `src/`, `ocr_helper.js`, `deployed/`, `fixtures/`, and `tests/`
  byte-identical to reviewed candidate `984b2f0`. Unfinished `PC04`–`PC06` are
  superseded by Phase 7 (`PC07`, approved at Gate 1 on 2026-11-26); carried
  `PC04` findings `BLOCK-10` and `BLOCK-11` are **closed** by Phase 7 review
  (`5711f96`).
- PC07 Phase 7 re-review 3 (2026-11-27, target `984b2f0`, published
  `3647783`): `PASS WITH ACCEPTED FINDINGS`; `BLOCK-24` (key-only Load re-armed
  Active) and `BLOCK-25` (idle same-page re-activation re-armed it) are
  **closed**, with no new `BLOCK`/`FIX` (`BLOCK-10`–`BLOCK-25` all closed).
  `NOTE-1` remains open as documentation and `NOTE-2` (stale workflow
  summaries) is reconciled; `PC07` is `done` and merged into
  `scratch/parser-convergence-cycle`. The separately reviewed key-only
  retirement is tracked in PC08.
- Cycle-wide review fix session (`BLOCK-26`–`BLOCK-37`, `FIX-5`, `FIX-6`,
  2026-11-27, target `ed2d071`, Gate 1 `go, approve D1 D2 D3 D4`,
  `Commit: deferred`): the cycle-wide rigorous review returned `FIX` with 12
  `BLOCK` and two `FIX` findings. Every finding was reproduced failing-first (the
  seven new frozen fixtures fail 7/7 on a detached unfixed worktree, and the
  staging `FIX-6` check failed 1 of 7 before its edit). Parser work is in
  `src/parser/core.js` (`2,426 L / 91,154 B`, `2626b181…`, version `2.5.9`), the
  save/UI work in `src/ui/ui.js` (`1,306 L / 55,061 B`),
  `src/bookmarklets/stimulus/save-flight.js`, `src/bookmarklets/stimulus/autosave.js`,
  and `src/bookmarklets/key/entry.js`, with the adapter pin `ocr_helper.js`
  (`2.5.9`) and the tokens `src/parser/core.js?v=2.5.9` /
  `ocr_helper.js?v=2.4.12` in `deployed/admin_questions.php`. Both artifacts were
  rebuilt (`src/bookmarklet.js` `1 L / 178,213 B`, `daae12d5…`;
  `src/bookmarklets/key/bookmarklet.js` `1 L / 97,286 B`, `b2a3f953…`). Full Node
  and PHP 8.3.6 suites pass (84 runner, 204 unit, 43 helper, 44 key comparator,
  15 single-source, 10 underline, 7 preview, 26 math-tool, 69 JS + 33 PHP marker,
  8 store, 14 ordering, 7/7 lint, 7 bank hashes, staging 7/7), and disposable
  Chromium + PHP/SQLite staging passed **15 of 15** real browser checks across
  `BLOCK-26`–`BLOCK-37`, `FIX-5`, and `FIX-6`. Re-review of the frozen matrix is
  required before any commit or merge; the work is uncommitted on the cloud
  review worktree (`3adf0fe`, parent `ed2d071`).
- Cycle re-review 1 fix session (`BLOCK-27`, `BLOCK-29`, `BLOCK-38`–`BLOCK-41`,
  2026-11-28, target `c5bbbf0`, Gate 1 `go, approve d1 d2`): every finding was
  reproduced failing-first (runner 84/1, unit 204/5, helper and key-vector
  failures on the unfixed tree). Parser work is in `src/parser/core.js`
  (`2,432 L / 91,574 B`, `19ea08ce…`, version `2.5.10`); the save/UI work is in
  `src/ui/ui.js` (`1,323 L / 56,002 B`, `7ac89aee…`) and
  `src/bookmarklets/stimulus/save-flight.js` (`416 L / 18,647 B`, `cdb3d467…`),
  with `ocr_helper.js` (`131 L / 5,221 B`, `090a7e22…`, pin `2.5.10`) and the
  tokens `src/parser/core.js?v=2.5.10` / `ocr_helper.js?v=2.4.13` in
  `deployed/admin_questions.php` (`1,057 L / 62,879 B`, `4a44c6ea…`). Both
  artifacts were rebuilt (`src/bookmarklet.js` `1 L / 179,171 B`, `cbc3d8e0…`;
  `src/bookmarklets/key/bookmarklet.js` `1 L / 97,403 B`, `56be7edb…`). Baseline:
  85 runner, 209 unit, 45 helper, 45 key comparator, 15 single-source, 10
  underline, 7 preview, 26 math-tool, 69 JS + 33 PHP marker, 8 store, 14
  ordering, 7/7 lint, 7 bank hashes. Disposable Chromium + PHP/SQLite staging
  passed all six real browser checks (`BLOCK-27`, `BLOCK-29`, `BLOCK-38`–
  `BLOCK-41`) with exactly six rows and zero page errors. Re-review of the frozen
  matrix is required before any merge; the fix is committed and pushed on
  `scratch/cycle-review-fixes` only.
- Cycle re-review 3 fix session (`BLOCK-44` round 2, `FIX-7`, 2026-11-28, target
  `dd3c39a`, Gate 1 `go, approve D1`): both reproduced failing-first — the
  generated-artifact test read `Question 1 of 2 (book number 1)` while Q2 was
  displayed (211/1), and the real two-tab replay failed the same two label checks
  (23/25). `src/ui/ui.js` (`1,372 L / 58,294 B`, `41907dc2…`) now refreshes
  `#ocr_status` and `#ans_msg` when `adoptStoredProgress` adopts the next shared
  item; the rebuilt stimulus artifact is `1 L / 181,588 B` (`b1ac149c…`) and the
  comparator artifact is unchanged. `docs/DEPLOYMENT.md` now records the
  candidate bytes and tokens (`ce42ee62…`, `e5ba62b4…`, `2451 / 92511`
  `97cf35f5…`, `?v=2.5.11` / `?v=2.4.14`), with stale-token ranges moved to
  helper `?v=2.4.5`–`?v=2.4.13` and core `?v=2.5.0`–`?v=2.5.10`. Baseline: 86
  runner, 212 unit, 46 helper, 46 comparator, 15 single-source, 10 underline, 7
  preview, 26 math-tool, 69 JS + 33 PHP marker, 8 store, 14 ordering
  (0 fail), 7/7 lint, 7 bank hashes, `cbt-staging` 7/7. Real Chromium staging on
  the fixed tree passed 25/25 checks, including the held Q2 POST whose labels,
  stem and marker all name Q2 while the Q1 media and explanation stay out of the
  payload; all 20 manifest rows and the served include order match. Re-review of
  the frozen matrix is required before any merge; committed and pushed on
  `scratch/cycle-review-fixes` only.
- Cycle re-review 2 fix session (`BLOCK-42`–`BLOCK-44`, 2026-11-28, target
  `7f9c4a5`, Gate 1 `go, approve D1 D2 D3`): all three reproduced failing-first
  (runner 85/1, unit 209/3, helper and key vector failures on the unfixed tree).
  Parser work is in `src/parser/core.js` (`2,451 L / 92,511 B`, `97cf35f5…`,
  version `2.5.11`); the save/UI work is in `src/ui/ui.js` (`1,368 L /
  58,092 B`, `81fcbc45…`) and `src/bookmarklets/stimulus/save-flight.js`
  (`424 L / 19,200 B`, `0c9b172d…`), with `ocr_helper.js` (`131 L / 5,221 B`,
  `e5ba62b4…`, pin `2.5.11`) and the tokens `src/parser/core.js?v=2.5.11` /
  `ocr_helper.js?v=2.4.14` in `deployed/admin_questions.php` (`1,057 L /
  62,879 B`, `ce42ee62…`). Both artifacts were rebuilt (`src/bookmarklet.js`
  `1 L / 181,567 B`, `a70238f6…`; `src/bookmarklets/key/bookmarklet.js`
  `1 L / 97,964 B`, `669607bf…`). Baseline: 86 runner, 212 unit, 46 helper, 46
  key comparator, 15 single-source, 10 underline, 7 preview, 26 math-tool, 69 JS
  + 33 PHP marker, 8 store, 14 ordering, 7/7 lint, 7 bank hashes, 7/7 cbt
  staging. Disposable Chromium + PHP/SQLite staging passed 33/33 real browser
  checks, with the finished single item saved once and the stale tab's media
  staying off Q2. Re-review of the frozen matrix is required before any merge;
  the fix is committed and pushed on `scratch/cycle-review-fixes` only.
- PC07 Phase 7 fix session 3 (`BLOCK-24`, `BLOCK-25`, 2026-11-27, package base
  `9afe4f8`, branch `scratch/pc07-stimulus-first`, Gate 1 `go, approve D1 D2`,
  commit `d65177b`): Phase 7 re-review 2 (`9585eb6`) closed `BLOCK-15`,
  `BLOCK-21`, and `BLOCK-23`, then showed that key-only Load and an idle
  same-page re-activation each silently restored the Active confirmation, so an
  unconfirmed Start could publish a live row. `src/ui/ui.js` (`1,221 L /
  51,589 B`, `9f8885ad…`) now resets the defaults only for a real questions
  paste, clears confirmation for a key-only correction while keeping the chosen
  mode, and clears it again when a re-activation resumes an existing batch with
  no in-flight save; rebuilt `src/bookmarklet.js` (`1 L / 171,327 B`,
  `a8df911c…`). Two `built: true` regressions were added failing-first, and the
  two older tests that asserted the old re-arm were updated under `D2`. Full
  Node and PHP 8.3.32 / 8.5.8 suites pass (77 runner, 199 unit, 42 helper, 43 key
  comparator, 15 single-source, 10 underline, 7 preview, 26 math-tool, 69 JS +
  33 PHP marker, 8 store, 14 ordering, 7/7 lint, 7 bank hashes), and disposable
  Chromium 158 + PHP/SQLite staging reproduced both paths with held Q1 POSTs
  (`#102`–`#105`, all inactive, 0 unconfirmed POSTs). Independent re-review 3
  later closed both (above).
- PC07 Phase 7 fix session 2 (`BLOCK-15`, `BLOCK-21`, `BLOCK-23`, 2026-11-26,
  package base `9afe4f8`, reconciled donor snapshot `ed96b11` SHA-256
  `dcde1c25…`, branch `scratch/pc07-stimulus-first`, Gate 1 `go, approve D1 D2`,
  `Commit: deferred`): Phase 7 re-review (`cf64cd1`) closed `BLOCK-12`–`BLOCK-14`,
  `BLOCK-16`–`BLOCK-20`, and `BLOCK-22`; session 2 adds `built: true` partial/ordered
  bulk regressions (`BLOCK-15`), records the owner-confirmed acceptance matrix
  and donor/comparator outcome mapping (`BLOCK-21`), and guards retired
  `src/ui/ui.js` (`1,215 L / 51,399 B`, `b26efcb7…`) closures with
  `isCurrentGen()` + `clearConfirm()` on adoption (`BLOCK-23`), rebuilding
  `src/bookmarklet.js` (`1 L / 171,163 B`, `9b42107e…`). Retained
  `src/bookmarklets/key/bookmarklet.js` (`1 L / 94,131 B`, `b482ec78…`,
  `EXPECTED_CORE_VERSION = '2.5.8'`) strictly as comparator and rollback
  reference (`9afe4f8:src/bookmarklets/key/bookmarklet.js`) pending Phase 7
  re-review, desktop + owner Brave/Android checks, and a separate reviewed
  retirement diff. Full Node and PHP 8.3.32 / 8.5.12 suites pass (77 runner, 197
  unit, 42 helper, 43 key comparator, 15 single-source, 10 underline, 7 preview,
  26 math-tool, 69 JS + 33 PHP marker, 8 store, 14 ordering, 7/7 lint, 7 bank
  hashes), and disposable Chromium + PHP/SQLite staging verified `BLOCK-15`,
  `BLOCK-23`, and `BLOCK-13` controls (`#116`–`#129`, HTTP GET PNG SHA-256s, 0
  `pageErrors`). Later Phase 7 re-reviews 2–3 closed all findings (see above).
- PC01 implementation (2026-11-24, package base `bb78c57`, branch
  `scratch/pc01-product-separation`): the deployed `ocr_helper.js` is restored
  byte-identically to the reviewed published baseline (`94a7593`, 127 L /
  4,917 B, `b83835b7…`), so it carries no key load, dry run, autosave, fetch
  loop, image plan, batch history, or bookmarklet title. The key/autosave panel
  moved to `src/bookmarklets/key/` (`entry.js` 398 L, `boot.js` 12 L,
  `build.js` 44 L) with its own generated artifact
  `src/bookmarklets/key/bookmarklet.js` (1 line, 66,711 B, `f65f58ad…`); the
  superseded `experiments/key-bookmarklet/` generator is removed. Tests split
  into `tests/ocr-helper.js` (38 deployed/parser vectors) and
  `tests/key-bookmarklet.js` (22 vectors on the real artifact).
  `src/parser/core.js`, `src/parser/parser.js`, `src/ui/ui.js`, and
  `src/bookmarklet.js` are byte-identical to the package base. Node baseline:
  68 runner, 173 unit, 38 helper, 22 key-bookmarklet, 10 underline, 7 preview,
  26 math-tool, 69 render-markup, 7 bank hashes. PHP baseline on PHP 8.3.9
  (`$HOME/toolchain/php`, static CLI build): 33 renderer vectors, 8 store checks,
  14 ordering checks, 7/7 `php -l` on `deployed/*.php`; `php tests/cbt-staging.php`
  needs a disposable staging database and URL and did not run. A disposable
  staging browser smoke then passed on the real files (deployed manual load,
  submit/PRG advance, skip, clear; key install over that page, double-inject,
  key fill, dry run, and a two-question autosave run with two keyed rows), and
  the staging server and its disposable database were removed afterwards.
  The 2026-11-25 re-review of the first fix candidate `b7b18cd`
  ([record](plan/reviews/parser-convergence-2026-11-phase-1-re-review.md))
  closed `BLOCK-1`, `BLOCK-3`, `BLOCK-4`, `FIX-1`, and `FIX-2`; `BLOCK-2`
  stayed open after two review rounds and the owner chose `fix` for it on
  2026-11-25 against its frozen closure criteria, and first-round `FIX-3` was
  recorded. The follow-up session applied both in the key entry's run ownership:
  the in-flight record stays on the form and is shared rather than copied, a
  single live claim settles it exactly once, a stale batch can never settle the
  current list, and Save Question is blocked while that question's save is
  outstanding. Each defect was reproduced failing-first (33 passed, 5 failed);
  the rebuilt artifact passes 38/38 vectors, the full Node/PHP 8.3.9 baseline is
  green (68 runner, 173 unit, 38 helper, 10 underline, 7 preview, 26 math-tool,
  69 render-markup, 7 bank hashes; 33 renderer, 8 store, 14 ordering, 7/7 lint),
  and a 13/13 disposable-browser probe ran `B2-A`–`B2-D` and an ordinary
  two-save run on real `admin_questions.php`. `BLOCK-2` and `FIX-3` stay open
  until independent re-review settles that candidate. The 2026-11-26 re-review 2
  of candidate `6e28e82`
  ([record](plan/reviews/parser-convergence-2026-11-phase-1-re-review-2.md))
  closed `BLOCK-2` and `FIX-3` and recorded first-round `BLOCK-5` and `FIX-4`:
  an in-place save adopted by Start autosave wedged the run and Stop/Start could
  silently skip question 2, and Start during an in-flight in-place save posted
  the same question twice. The same-day fix session reuses the outstanding
  `owner.inFlight` record for the active batch/index, settles an adopted
  in-place save through autosave (clearing the run state and arming the next
  question), and keeps `stopAuto()` from turning a settled request into a new
  save. Both findings were reproduced failing-first (38 passed, 4 failed); the
  rebuilt artifact passes 42 key vectors, the full Node/PHP 8.3.32 baseline is
  green (68 runner, 173 unit, 38 helper, 10 underline, 7 preview, 26 math-tool,
  69 render-markup, 7 bank hashes; 33 renderer, 8 store, 14 ordering, 7/7 lint),
  and a real-page disposable-browser probe wrote two rows per scenario with no
  duplicate POST. The 2026-11-26 re-review 3 of candidate `cc72e3b`
  ([record](plan/reviews/parser-convergence-2026-11-phase-1-re-review-3.md))
  returned `PASS` and closed `BLOCK-5` and `FIX-4` with no new findings, so PC01
  is review-settled and `done`. The package was fast-forward merged into
  `scratch/parser-convergence-cycle` from `bb78c57` to `e6f34f8` (product tree
  byte-identical to the reviewed candidate `cc72e3b`), and
  `scratch/pc02-single-parser-source` is cut from that tip.
- PC02 implementation (2026-11-26, package base `0279e70`): `src/parser/core.js`
  is the only parser source. `src/parser/parser.js` is a 7-line Node
  compatibility facade over the exact core identities plus named stimulus
  helpers; its 592-line autosave/saved-log/classification block moved verbatim
  to `src/bookmarklets/stimulus/autosave.js` (592 L / 24,853 B). The stimulus
  build now inlines `core.js` + that module + `src/ui/ui.js`, both builds accept
  `--check` and exit non-zero on stale output, and the build `%` guard narrowed
  from "no `%`" to "no `%HH`" (D-110) because `expandTabs` contains
  `out.length % 8`. Core bytes are unchanged (1,733 L / 60,722 B,
  `c9ac52b3…`); `src/bookmarklet.js` is 1 L / 131,268 B and the key artifact is
  unchanged at 1 L / 71,422 B. New `tests/single-source.js` passes 15 checks:
  static second-source scan, core/facade identity, helper ownership,
  one-current-core artifact checks, `%HH` absence, `--check`, and real-artifact
  `vm` parity with `core.js` on `bank-2021`. Baseline green on Node v24.22.1
  (68 runner, 173 unit, 38 helper, 42 key, 10 underline, 7 preview, 26
  math-tool, 69 render-markup, 7 bank hashes) and PHP 8.3.37 (33 renderer, 8
  store, 14 ordering, 7/7 lint). A Cloud Chromium probe on the real
  `admin_questions.php` staging page executed both generated artifacts from
  `javascript:` links (131,202 and 71,375 chars), mounted each product panel,
  and loaded a two-question paste into the native form. The 2026-11-26
  rigorous review of candidate `01e2c02`
  ([record](plan/reviews/parser-convergence-2026-11-phase-2.md)) returned
  `PASS WITH ACCEPTED FINDINGS` with `NOTE-1`/`NOTE-2` and no `BLOCK`/`FIX`.
  `NOTE-1` is corrected in root `AGENTS.md`; `NOTE-2` is accepted residual. The
  owner confirmed on 2026-11-26 that both generated bookmarklets from `01e2c02`
  load and run in the owner's browser (`src/bookmarklet.js` 131,268 B and
  `src/bookmarklets/key/bookmarklet.js` 71,422 B), clearing the PC02 external
  gate. `origin/scratch/pc02-single-parser-source` (`55afe15`) was fast-forward
  merged into `scratch/parser-convergence-cycle` from `0279e70`; the product
  tree matches the reviewed implementation commit `6592991`, and
  `node src/build/build.js --check`,
  `node src/bookmarklets/key/build.js --check`, and `node tests/single-source.js`
  (15 checks) pass on the merged tip. PC02 is `done`. PC03 is `done` and
  merged into `scratch/parser-convergence-cycle`; PC04 is `not started` and
  ready to open on `scratch/pc04-marker-range`.
- PC03 implementation (2026-11-26, package base `331e81f`): the canonical core
  keeps spaced dotted initialism runs as text under D-111. A maximal run of at
  least two single uppercase letters, each followed by `.` and separated only by
  whitespace (one OCR wrap included), is discarded from the accepted option
  labels only while the remaining labels still contain a complete A–D set, so
  stem `C. I. F.`, `A. D.`, and `B. C.` no longer displace a real option while
  `C. E. F. Small` (EC-85) and initialisms inside option text are unchanged.
- PC03 re-review fix and settlement (2026-11-26, `BLOCK-1` and new `BLOCK-3`
  from the phase-3
  [re-review](plan/reviews/parser-convergence-2026-11-phase-3-re-review.md),
  which closed `BLOCK-2`/`FIX-1`): the run now ends before a line-leading label
  that runs to the ordered end of the set, where that ordered test counts only
  labels that open an option line, so an in-text `(see D. note)` mention neither
  hides the real boundary nor re-orders the set. A label wrapped alone onto its
  line (`\nA.\nKennedy`) counts as an option line, and the covered-label restore
  takes the trailing real boundary, so a stem `A. D.`/`A. B.` initialism or a
  later in-text mention never becomes the option label. Core is `2.5.5`
  (1,855 L / 65,965 B, `28172dfa…`); `ocr_helper.js` still requires `2.5.5` and
  `deployed/admin_questions.php` still loads `src/parser/core.js?v=2.5.5`
  before `ocr_helper.js?v=2.4.8`. Both generated artifacts rebuild
  deterministically (`src/bookmarklet.js` 1 L / 134,947 B; key artifact 1 L /
  75,101 B). Five new fixtures, nine new unit vectors, and two new helper Load
  fixtures pass; the full Node baseline is green (73 runner, 184 unit, 41
  helper, 42 key, 10 underline, 7 preview, 26 math-tool, 69 render-markup, 15
  single-source, 7 bank hashes), the PHP 8.3.9 baseline is green (33 renderer, 8
  store, 14 ordering, 7/7 lint), and core and both real artifacts return
  identical output on the 8 boundary vectors. The 2026-11-26 phase-3
  [re-review 2](plan/reviews/parser-convergence-2026-11-phase-3-re-review-2.md)
  of candidate `69934bf` returned `PASS WITH ACCEPTED FINDINGS`, closing `BLOCK-1`
  and `BLOCK-3` (with `BLOCK-2`/`FIX-1` previously closed and non-blocking
  `NOTE-3` accepted as residual), and `origin/scratch/pc03-spaced-initialisms`
  (`a4c6d53`) was fast-forward merged into `scratch/parser-convergence-cycle`
  from `331e81f` (product tree matching `69934bf`). Post-merge `build.js --check`,
  `key/build.js --check`, and `tests/single-source.js` pass on the merged tip;
  PC03 is `done`, and PC04 is `not started` and ready to open on
  `scratch/pc04-marker-range`.
- Implementation runs on the owner's VM on short-lived `scratch/pcNN-*`
  branches and is pushed to GitHub. This environment performs independent
  reviews of the exact pushed refs before any package joins the scratch cycle
  line.
- The deployed manual helper and stimulus bookmarklet share one canonical parser.
- `main`, `owner-tool-integration`, `experiments`, and `experiments-alt` are
  read-only until PC08 and the cycle-wide review settle and the owner separately
  authorizes integration.
- Preserved evidence: `scratch/stimulus-followups` at `f3f5957`. Quarantined,
  non-evidence exploration: dirty `scratch/single-core-port` plus its external
  patch/archive. Neither is a cherry-pick source.
- No deploy, live write/delete, database operation, or production cleanup is
  authorized.

## Archived `math-editor-2026-11` state

- Cycle: `math-editor-2026-11` (created 2026-11-14). Phase 1 is ST01, the
  Constant Text reset: return production to root `ocr_helper.js`, archive the
  shared-text/context subsystem, add optional `questions.constant_text`, and add
  exact lowercase `<u>` underlining.
- Map: [`plan/prompts/phase-map.md`](plan/prompts/phase-map.md) — ST01, ME01,
  ME02, EL01, MS01. Statuses live in [`plan/README.md`](plan/README.md).
- Packages: [`ST01`](plan/owner-tool/st-01-constant-text-reset.md) (done and
  review-settled; the third phase-1 re-review closed D-91 `FIX-1`, `FIX-2`
  remains closed, and all 11 helper checks pass),
  [`ME01`](plan/math-editor/me-01-math-palette.md) (done and review-settled;
  the phase-2 re-review passed and closed `FIX-1` and both notes; 17 module
  vectors),
  [`ME02`](plan/math-editor/me-02-release-and-handoff.md) (done; handoff,
  rigorous review, and owner-accepted Brave/Android recheck recorded), and
  [`EL01`](plan/el-01-english-lexis-grouping.md) (done and phase-4
  review-settled; implementation, local evidence, and the real 8-check
  operation harness on isolated Oracle MySQL Community Server 8.0.41 ARM64
  pass; review `PASS WITH ACCEPTED FINDINGS`, `NOTE-1`–`NOTE-4` corrected).
- [`MS01`](plan/math-editor/ms-01-visual-math-shapes.md) — phase 5 visual math
  shapes: `done`; the original review and `FIX-1` closure re-review
  passed and boundary `c6a81fb` was committed/pushed. The owner visual gate then
  requested D-103: remove the duplicate bare `√` operator and join the radical
  vinculum, then D-104: fix the Constant Text preview at 150px and scroll long
  passages. Both follow-ups are committed at `120a5db`; their focused review
  passed with no `BLOCK`/`FIX`, `NOTE-7`/`NOTE-8` are corrected, and the owner
  accepted the desktop/Brave recheck on 2026-11-17.
- D-105 palette restoration (owner request 2026-11-18): a `More symbols` drawer
  returns only the Greek, set theory and logic, and geometry and vectors grids;
  exponents, subscripts, fractions, and square root stay with the visual shape
  editors. Committed at `23a406c` and pushed; cycle-reviewed at `596fb31`
  (`PASS WITH ACCEPTED FINDINGS`, no `BLOCK`/`FIX`, `NOTE-9`–`NOTE-12`), and the
  owner accepted the desktop/Brave drawer check on 2026-11-18.
- D-106 save diagnostics (owner request 2026-11-18): authenticated question
  save/update PDO failures keep the existing lead-in and append the exact error
  through `h()`, so the owner can diagnose the target schema without server-log
  access. The production file is changed locally; no deployment or live save was
  performed.
- D-108 display alias (owner request 2026-11-19): the exact stored
  `English (Lexis & Structure)` subject displays as
  `English (Comprehension Pages / Lexis & Structure)` on all admin subject selects
  and rows and on the CBT setup/exam views, without changing IDs, the grouping
  key or SQL. CBT Constant Text is weight 800 and the
  question stem remains weight 700. Local static, disposable HTTP, and
  desktop/390px browser checks pass; deployment and the owner's live check remain
  external.
- Main-release finding `BLOCK-1` (2026-11-23): the owner chose **`fix`** and
  directed that `owner-tool-integration` is the mature branch and stays the
  authoritative release line, with no work lost or regressed. The authorized fix
  was one `--no-ff` merge of current `origin/main` (`4d68b28`) into the release
  line, implemented as `ea872d0` with parents `3608229` and `4d68b28`. Both
  histories are kept; `git merge-base --is-ancestor origin/main HEAD` exits 0 and
  the merged tree is byte-identical to the reviewed candidate, so no release
  file, cache token, manifest row, or line counter changes.
- `BLOCK-1` closed (2026-11-23): the sixth main-release re-review re-reviewed
  exact target `ea872d0` and returned `PASS WITH ACCEPTED FINDINGS`. All four
  frozen criteria pass, so every main-release blocker is closed or withdrawn.
  Its only finding was non-blocking `NOTE-15` (stale current-facing workflow and
  remote-state text), corrected in this closure session. The reviewed release
  boundary is committed and `main` is fast-forwarded to it; no `main` push,
  deployment, or live action is performed. Deployment, the owner's browser
  re-paste, and every live save remain external and unauthorized. `BLOCK-10` was
  closed by the fifth re-review (2026-11-23); `NOTE-14`'s stale test counts in
  root `AGENTS.md` were corrected in the prior documentation-only session.
- The owner reported on 2026-11-19 that the production Constant Text migration
  completed successfully. The temporary pre-migration compatibility work was
  reverted before deployment; the application again uses the migrated column
  directly. This does not confirm the separate English Lexis operation `03`.
- Ordering: ST01 replaced OT12 because running the context migration was judged
  riskier and more complex than one optional passage per question. The owner
  chose the reset on 2026-11-14.
- Branch: `owner-tool-integration`; `main` is the published baseline.
- Owner decisions settled 2026-11-14: keep exact lowercase `<u>` only; archive
  the context/owner-tool files; keep `src/owner-tool/render.js` at its current
  path; put helper fixtures under `tests/fixtures/`; no live schema drop.
- Owner disposition 2026-11-15: `change requirement` for phase-1 `FIX-1`.
  Rationale: A-D OCR labels must work case-insensitively both with and without
  whitespace after `(`, before `)`, and before `.`, while a later label-like
  repeat of an already selected letter remains option text. The replacement fix
  passed the independent third re-review; ST01 is settled and the ME01 review
  dependency is satisfied.
- Planning constraint: the measured live-origin diffs are
  `admin_questions.php` +94/−84 (ST01, ME01/ME02, MS01, D-106, and D-108),
  `cbt.php` +78/−37 (MS01, the renderer token, and D-108),
  `answer_details.php` +21/−3 (MS01 shape rules), and `ocr_helper.js` +57/−20 —
  all within the 100-addition externalize-first cap. No cap exception remains.
- Last review-settled packages: ST01 (`PASS`, third closure-focused re-review),
  ME01 (`PASS`, phase-2 closure re-review), ME02 (`PASS WITH ACCEPTED
  FINDINGS`; owner phone gate accepted 2026-11-17), EL01 (`PASS WITH ACCEPTED
  FINDINGS`; `NOTE-1`–`NOTE-4` corrected 2026-11-17), and MS01 (original
  `FIX-1` closure re-review `PASS`; D-103/D-104 focused review `PASS WITH
  ACCEPTED FINDINGS`, both notes corrected, owner visual gate accepted), plus the
  cycle-wide review at `596fb31` (`PASS WITH ACCEPTED FINDINGS`; `NOTE-9`–`NOTE-12`,
  `NOTE-10`/`NOTE-11` corrected, D-105 owner-accepted 2026-11-18).
  Archived cycle close `45807ea`, archive commit `134305c`.
- Cycle close for `math-editor-2026-11` completed 2026-11-17 at phase-4
  boundary commit `e08b922` and cycle-close docs `0410ecb`; every earlier package
  is done and review-settled, no `BLOCK` or required `FIX` remains, and no live
  write occurred. On 2026-11-17 the owner reopened the cycle (it was never
  archived) and added phase 5, [`MS01`](plan/math-editor/ms-01-visual-math-shapes.md)
  (visual math shapes), whose phase-5 review recorded `PASS WITH ACCEPTED
  FINDINGS`, whose `FIX-1` cache-key fix passed closure re-review, and whose
  boundary is committed at `c6a81fb`. The D-103/D-104 corrections on top of that
  boundary are review-settled and owner-accepted; their commit is pending.
- Archived cycle: [`plan/prompts/cycles/owner-tool-2026-11.md`](plan/prompts/cycles/owner-tool-2026-11.md);
  summary in [`plan/history.md`](plan/history.md).

## Confirmed facts (not gates)

- Application target: PHP 8.3.
- Database: MySQL 8.0.41, InnoDB, `utf8mb4_unicode_ci`.
- Local Laragon binaries: PHP 8.3.16 at
  `C:\laragon\bin\php\php-8.3.16-Win32-vs16-x64\php.exe` and MySQL 8.0.41 at
  `C:\laragon\bin\mysql\mysql-8.0.41-winx64\bin\mysql.exe` (not on PATH). Both
  were executed for OT10; the PHP 8.3 and MySQL 8.0.41 targets are satisfied.
- Connection collation finding: on MySQL 8.0.41, PDO `charset=utf8mb4` alone
  reports `utf8mb4_general_ci`, while the preflight requires
  `utf8mb4_unicode_ci`. The target connector/server must set the session
  collation. This is a deployment prerequisite, not a schema change.
- Connection contract: root `db_conn.php` supplies the PDO connection
  (charset `utf8mb4`, exception mode, associative fetches, native prepares). The
  full credential-bearing `cbt_db.php` is no longer required.
- The phpMyAdmin PHP 8.4.27 export header describes the exporter, not the website
  runtime.
- The supplied export's `exam_category2` identifier is corrected to
  `exam_category` when building the working DDL copy; the original export remains
  evidence.
- Runtime/staging verification (PHP lint, renderer vectors, migration execution,
  Chromium, Brave/Android) belongs to OT10, not OT05.

## Known baselines

| Line | Evidence | Status |
|---|---|---|
| `main` at `002483b` (parser baseline measured at `58af90e`; `002483b` adds supplied SQL/PHP files only) | `node tests/runner.js` and `node tools/extract-bank.js --check` on 2026-11-03 | 47 PASS, 0 FAIL, 2 PENDING runner; 5 bank slices OK. This line has no `tests/unit.js` or `tests/owner-tool.js`. |
| clean experiments commit `d5a62f0` | recorded `node tests/runner.js` and `tests/unit.js` | 43 PASS runner, 140 PASS unit |
| `owner-tool-integration` code baseline at `405439b` (OT04 merged; docs-only commits follow) | `node tests/runner.js`, `tests/unit.js`, `tests/owner-tool.js`, and `node tools/extract-bank.js --check` on 2026-11-03 | 47 PASS, 0 FAIL, 2 PENDING runner; 145 unit; 38 owner-tool; 7 bank slices OK |
| OT05 working tree after the focused `BLOCK-3`/`BLOCK-6` fix (uncommitted, exact package base `cd2e6c9`) | `node tests/runner.js`, `tests/unit.js`, `tests/owner-tool.js`, `tests/context-migration.js`, `php tests/context-lib.php`, `php tests/context-admin.php`, `php tests/context-preflight.php`, `php tests/php-render.php`, and `php -l` on 2026-11-04 | 47 PASS, 0 FAIL, 2 PENDING runner; 145 unit; 38 owner-tool; 13 context-migration; 13 context-lib; 19 context-admin; 6 context-preflight; 9 PHP renderer; PHP lint PASS |
| OT06 implementation snapshot (base `8f1d7e5`) | `node tests/runner.js`, `tests/unit.js`, `tests/owner-tool.js`, `tests/context-migration.js`, `php tests/context-lib.php`, `php tests/context-admin.php`, `php tests/context-preflight.php`, `php tests/php-render.php`, `php tests/cbt-candidate.php`, `node tests/cbt-context.js`, isolated Chromium/CDP, and `php -l` on 2026-11-05 | 47 PASS, 0 FAIL, 2 PENDING runner; 145 unit; 38 owner-tool; 13 context-migration; 13 context-lib; 19 context-admin; 6 context-preflight; 9 PHP renderer; 7 cbt-candidate; 4 cbt-context; browser PASS; PHP lint PASS |
| OT07 implementation snapshot (base `8f1d7e5`) | `node tests/runner.js`, `tests/unit.js`, `tests/owner-tool.js`, `tests/context-migration.js`, `node tests/cbt-context.js`, `php tests/context-lib.php`, `php tests/context-admin.php`, `php tests/context-preflight.php`, `php tests/php-render.php`, `php tests/cbt-candidate.php`, and `php -l deployed/admin_questions.php` on 2026-11-05 | 47 PASS, 0 FAIL, 2 PENDING runner; 145 unit; 47 owner-tool; 13 context-migration; 4 cbt-context; 13 context-lib; 19 context-admin; 6 context-preflight; 9 PHP renderer; 7 cbt-candidate; PHP lint PASS |
| OT08 implementation snapshot (base `224957e`, uncommitted) | `node tests/runner.js`, `tests/unit.js`, `tests/owner-tool.js`, `tests/context-migration.js`, `node tests/cbt-context.js`, and `node tools/extract-bank.js --check` on 2026-11-06 | 52 PASS, 0 FAIL, 1 PENDING runner (cloze); 151 unit; 51 owner-tool; 13 context-migration; 4 cbt-context; 7 bank slices OK; PHP absent |
| OT09 implementation snapshot (same tree, uncommitted) | `node tests/runner.js`, `tests/unit.js`, `tests/owner-tool.js`, `tests/context-migration.js`, `node tests/cbt-context.js`, and `node tools/extract-bank.js --check` on 2026-11-06 | 59 PASS, 0 FAIL, 0 PENDING runner; 158 unit; 53 owner-tool; 13 context-migration; 4 cbt-context; 7 bank slices OK; PHP absent |
| OT09 `BLOCK-1`/`FIX-1` fix snapshot (same tree, uncommitted, parser 2.3.1) | the same six commands plus `node --check` on the changed JS and `wc -l src/parser/cloze.js` on 2026-11-07 | 59 PASS, 0 FAIL, 0 PENDING runner; 160 unit; 53 owner-tool; 13 context-migration; 4 cbt-context; 7 bank slices OK; cloze.js 242 lines; PHP absent |
| OT09 `FIX-2` fix and second re-review (phase 10 boundary, committed 2026-11-08, parser 2.3.2) | `node tests/runner.js`, `tests/unit.js`, `tests/owner-tool.js`, `tests/context-migration.js`, `tests/cbt-context.js`, `node tools/cloze-probe.js`, `node tools/extract-bank.js --check`, and `node --check` on 2026-11-07; independent re-review reproduced them on 2026-11-08 | 59 PASS, 0 FAIL, 0 PENDING runner; 162 unit; 53 owner-tool; 13 context-migration; 4 cbt-context; cloze probe exit 0; all 7 source/slice/extracted bank hashes match (the CLI still reports the known Windows/CRLF on-disk fixture mismatch); cloze.js 242 lines; PHP not executed |
| OT09A production consolidation (phase 10A boundary, committed 2026-11-08, base `652c891`, parser 2.3.2) | `node tests/runner.js`, `tests/unit.js`, `tests/owner-tool.js`, `tests/context-migration.js`, `tests/cbt-context.js`, `node tools/cloze-probe.js`, `php tests/context-lib.php`, `tests/context-admin.php`, `tests/context-preflight.php`, `tests/php-render.php`, `tests/cbt-candidate.php`, `php -l`, and `node --check` on 2026-11-08 | 59 PASS, 0 FAIL, 0 PENDING runner; 162 unit; 53 owner-tool; 14 context-migration; 5 cbt-context; 13 context-lib; 19 context-admin; 6 context-preflight; 9 PHP renderer; 7 cbt-candidate; PHP/JS syntax PASS; 12 production files plus 2 ops; live-origin additions +95/+53/+20/+2; known Windows/CRLF `extract-bank` pre-2026 mismatch remains; `FIX-1` docs-only evidence closed by re-review 2026-11-08 |
| OT10 local execution (2026-11-08, base `79a6a57`) | `node tests/runner.js`, `tests/unit.js`, `tests/owner-tool.js`, `tests/context-migration.js`, `tests/cbt-context.js`, `node tools/cloze-probe.js`, `php tests/context-lib.php`, `tests/context-admin.php`, `tests/context-preflight.php`, `tests/php-render.php`, `tests/cbt-candidate.php`, `php -l`, `node --check`, MySQL 8.0.41 migration/rollback probes, and a desktop Chromium 155 local harness on 2026-11-08 | 59 PASS, 0 FAIL, 0 PENDING runner; 162 unit; 53 owner-tool; 14 context-migration; 5 cbt-context; 13 context-lib; 19 context-admin; 6 context-preflight; 9 PHP renderer; 7 cbt-candidate; PHP/JS syntax PASS; migration preflight/forward/rerun/rollback and adversarial probes PASS; desktop Chromium 33/33 PASS; initial Brave/Android check passed 2026-11-09; final OT11 re-check accepted 2026-11-13 |
| OT10 finish (2026-11-14, `f84518e`; docs-only refresh) | all Node suites, all PHP suites, `php -l` on 17 files, `node --check` on 25 JS files, `extract-bank --check`, `cloze-probe`, and the `sample-passages.txt` key probe | 60 PASS, 0 FAIL, 0 PENDING runner; 163 unit; 81 owner-tool; 14 context-migration; 5 cbt-context; 14 context-lib; 23 context-admin; 6 context-preflight; 9 PHP renderer; 7 cbt-candidate; PHP 8.3.32 lint 17/17 PASS; JS syntax 25/25 PASS; bank extractor 7 hashes OK; key `Q11 B, Q12 C, Q13 D, Q14 B, Q15 A` with a 5-member comprehension and a 10-member cloze context; migration/rollback and browser checks not re-run in this docs session |
| OT11 owner-accepted checkpoint (2026-11-13) | full Node/PHP suite, syntax/lint, bank extractor, exact `new-sample.txt` cloze probe, and focused owner-flow probes | 60 PASS, 0 FAIL, 0 PENDING runner; 163 unit; 81 owner-tool; 14 context-migration; 5 cbt-context; 14 context-lib; 23 context-admin; 6 context-preflight; 9 PHP renderer; 7 cbt-candidate; cloze probe and 7 bank hashes PASS; PHP/JS syntax PASS; draft-only paste filling, saved-edit reachability/adoption, and distinct draft/edit mode regressions PASS; live-origin additions remain at +100/+53; final owner phone confirmation accepted; independent rigorous review pending at checkpoint (settled 2026-11-13: PASS, FIX-1..FIX-3 closed) |
| Math-editor cycle start (2026-11-14, `134305c`) | full Node/PHP suite re-run at `f84518e` before the archive; no product byte changed since | 60 runner, 163 unit, 81 owner-tool, 14 context-migration, 5 cbt-context; PHP 8.3.32 suites and 17-file lint PASS; baseline for ME01 |
| ST01 implementation (2026-11-14, `WIP pending st01 review` checkpoint) | `node tests/runner.js`, `tests/unit.js`, `tests/ocr-helper.js`, `tests/underline-toolbar.js`, `tests/question-preview.js`, `php tests/admin-question-store.php`, `php tests/php-render.php`, `node tools/extract-bank.js --check`, `php -l`, and disposable Chromium | 60 PASS, 0 FAIL, 0 PENDING runner; 163 unit; 7 helper checks; 9 underline vectors; 4 preview vectors; 8 admin-store checks; 9 PHP renderer vectors; bank extractor and PHP lint PASS; civic fixture 50/50 with no missing-option flags; SQLite staging lifecycle PASS; 390px preview and OCR/Constant-Text isolation PASS; live-origin diffs +87/−80, +49/−8, +8/−3, +38/−18; no live write |
| ST01 first fix and second re-review (2026-11-15, `84be892`) | immutable `math-editor-2026-11-phase-1-re-review-2.md` evidence: full Node/PHP baseline, PHP lint, extractor, disposable production-page browser path, and D-91 precursor adversarial probe | Existing suites pass: 60 runner, 163 unit, 8 helper, 9 underline, 4 preview, 9 renderer, 8 store. The helper checks cover positive spaced-period forms but omit the failing control: `A) ... A ) ... B)` is resplit because the last A match replaces the selected boundary. Owner changed the requirement after this review; no product test ran in the documentation-only disposition. `FIX-1` remains open; `FIX-2` is closed. |
| ST01 D-91 replacement fix and third re-review (2026-11-15) | failing-first complete spacing matrix and selected-boundary controls in the real root-helper suite; full Node/PHP baseline, PHP lint, extractor, syntax, live-origin cap rerun, and independent disposable production-page review | 60 runner, 163 unit, 11 helper, 9 underline, 4 preview, 9 renderer, 8 store; all pass. Exact `A) ... A ) ... B)` output and duplicate-set controls pass; helper is 160 lines / 6284 bytes and +57/−20 from live. `FIX-1` closed, `FIX-2` remains closed, ST01 review-settled; no live write. |
| ME01 `FIX-1` fix (2026-11-15, same base `cdbff2b`, uncommitted) | failing-first new vector, `node tests/math-tool.js`, full Node/PHP baseline, PHP lint, syntax, extractor, and measurements | 17 math-tool vectors PASS (the new one failed `neutral !== red` before the change); 60 runner, 163 unit, 11 helper, 9 underline, 4 preview, 9 renderer, 8 store; PHP 8.3.32 lint PASS; `src/math-tool.js` 432 / 13974 and `tests/math-tool.js` 387 / 14947; `admin_questions.php` unchanged at **+89/−80**; no browser, MySQL, staging, or live check |
| ME02 implementation handoff (2026-11-16, base `7f5b4aa`, uncommitted) | `node tests/runner.js`, `tests/unit.js`, `tests/ocr-helper.js`, `tests/underline-toolbar.js`, `tests/question-preview.js`, `tests/math-tool.js`, `php tests/php-render.php`, `tests/admin-question-store.php`, `php -l` (PHP 8.3.32, outside the workspace), `extract-bank --check`, `node --check`, `git diff --check`, `--no-index` live-origin numstat, and a disposable SQLite staging run in Chrome 156.0.0.0 | 60 runner, 163 unit, 11 helper, 9 underline, 4 preview, 17 math-tool, 9 renderer, 8 store; PHP lint 7/7 PASS; extractor 7 hashes OK; `admin_questions.php` 1055 / 62646 at **+89/−80** (tokens added in place); `src/math-tool.js` 432 / 13974 and `.css` 133 / 2028 unchanged; palette, drawer, keyboard, undo, thresholds, reset refresh, and native PRG save PASS in the browser; no MySQL, live, or deploy check; rigorous release review pending |
| ME01 closure re-review (2026-11-15, base `cdbff2b`, uncommitted) | closure-focused re-review: full Node/PHP baseline, six closure-derived probes, measurements, and doc reconciliation | 17 math-tool, 60 runner, 163 unit, 11 helper, 9 underline, 4 preview, 9 renderer, 8 store; PHP 8.3.32 lint PASS; `FIX-1` and both notes closed, PASS; module 432 / 13974, tests 387 / 14947, admin **+89/−80** unchanged; browser/MySQL/live not run |
| ME01 implementation (2026-11-15, base `cdbff2b`, uncommitted) | `node tests/runner.js`, `tests/unit.js`, `tests/ocr-helper.js`, `tests/underline-toolbar.js`, `tests/question-preview.js`, `tests/math-tool.js`, `php tests/php-render.php`, `tests/admin-question-store.php`, `php -l`, `node --check`, `extract-bank --check`, and `git diff --numstat` against the designated live snapshot | 60 PASS, 0 FAIL, 0 PENDING runner; 163 unit; 11 helper; 9 underline; 4 preview; 16 math-tool; 9 PHP renderer; 8 admin store; PHP 8.3.32 lint and JS syntax PASS; bank extractor 7 hashes OK; `admin_questions.php` 1055 / 62630 at **+89/−80** live-origin additions; no browser, MySQL, staging, or live check in this session |
| EL01 implementation handoff (2026-11-17, dirty base at `3f5d2ea`) | failing-first real-module test; `php tests/cbt-question-order.php`; disposable HTTP `cbt.php` POST; real `03`/`04` operation harness on disposable MariaDB; full Node/PHP baseline, PHP lint, bank extractor, syntax, and live-origin measurement | 10 ordering/wiring and 6 HTTP staging checks PASS; 8 SQL operation checks PASS preliminarily on MariaDB 13.0.2; 60 runner, 163 unit, 11 helper, 10 underline, 4 preview, 20 math-tool, 9 renderer, 8 store PASS; `cbt.php` package `+5/−0`, final 1068 / 45755 and **+59/−35** from live; exact MySQL 8.0.41 run pending at that checkpoint (closed by the next row); no live write |
| EL01 MySQL 8.0.41 acceptance (2026-11-17, dirty base at `3f5d2ea`) | real `tests/english-lexis-sql.sh` against an isolated Oracle MySQL Community Server 8.0.41 ARM64 instance (`127.0.0.1:3307`), no non-target override; server stopped and disposable databases dropped by the harness | 8 SQL operation checks PASS on `8.0.41`: absent, rerun, rollback/no-delete, reactivation, active rerun, forward collision refusal, rollback collision refusal, and schema-contract refusal; external EL01 gate closed; no live write |
| EL01 phase-4 rigorous review (2026-11-17, reviewed `HEAD` `3f5d2ea` plus the EL01 worktree) | independent original review: acceptance reproduction, per-file externalize-first measurements, real module/wiring, HTTP staging, and MySQL 8.0.41 harnesses, manifest, PHP lint, syntax, `git diff --check`, and five adversarial probes | `PASS WITH ACCEPTED FINDINGS`; no `BLOCK` or `FIX`; `NOTE-1`–`NOTE-4` were docs/scope-only and are corrected; 11 ordering/wiring, 6 HTTP staging, 8 MySQL 8.0.41, 18/18 manifest, live-origin `cbt.php` +59 within the +60 cap; no live write |
| MS01 implementation (2026-11-17, base `0410ecb`, uncommitted) | `node tests/runner.js`, `unit.js`, `ocr-helper.js`, `underline-toolbar.js`, `question-preview.js`, `math-tool.js`, `render-markup.js`, `extract-bank --check`, and the PHP 8.3.32 suites plus `php -l` | 60 runner; 163 unit; 11 helper; 10 underline; 5 preview; 25 math-tool; 67 shared marker vectors in JS and 32 in PHP; store 8; ordering 11; bank 7 hashes; lint PASS; live-origin +89/−80, +74/−35, +21/−3; no browser, MySQL, or live check |
| MS01 phase-5 review (2026-11-17, reviewed `0410ecb` plus the MS01 worktree) | independent original review: acceptance reproduction, per-file measurements, 409-input JS/PHP parity fuzz, injection and strip probes, three-surface CSS parity, manifest re-hash, and `git diff --check` | `PASS WITH ACCEPTED FINDINGS`; `FIX-1` (stale cache keys on three consumers) plus `NOTE-1`–`NOTE-6`; no `BLOCK`; manifest 18/18; all suites and counts reproduced; no live write |
| MS01 `FIX-1` fix (2026-11-17, base `0410ecb`, uncommitted) | strengthened asset vector in `tests/math-tool.js`, `node tests/math-tool.js`, full Node/PHP baseline, PHP lint, `git diff --check`, manifest re-hash, and `--no-index` live numstat | 25 math-tool vectors PASS with the new token assertions; 60 runner, 163 unit, 11 helper, 10 underline, 5 preview, 67 JS + 32 PHP marker vectors, 8 store, 11 ordering; lint PASS; `admin_questions.php` 1055 / 62662 at **+89/−80**; no browser, MySQL, staging, or live check |
| MS01 D-103 owner-visual correction (2026-11-17, base `c6a81fb`, uncommitted) | failing-first `node tests/math-tool.js`, full Node/PHP baseline, PHP lint, local Chromium radical geometry at 16–48px, asset/hash refresh, and live-origin numstat | legacy bare `√` operator removed; visual Root editor remains; joined `.06em` vinculum passes all three-surface assertions and local Arial/system-font checks; 25 math-tool vectors and full baseline pass; caps remain +89/+74/+21/+20; focused review and owner desktop/Brave recheck pending |
| MS01 D-104 owner-preview correction (2026-11-17, base `c6a81fb`, uncommitted with D-103) | failing-first `node tests/question-preview.js`, focused preview/palette checks, full Node/PHP baseline, PHP lint, cache/hash refresh, and live-origin numstat | Constant Text preview is a fixed 150px border-box with vertical overflow; Question preview stays content-sized; 6 preview and 25 math-tool vectors plus the full baseline pass; caps remain +89/+74/+21/+20; focused review and owner desktop/Brave recheck pending |
| MS01 D-103/D-104 focused review and owner acceptance (2026-11-17) | independent real-path suites, manifest/cap measurements, disposable Chromium at 900px/320px and 48 radical font/size combinations, then owner desktop/Brave checklist | `PASS WITH ACCEPTED FINDINGS`, no `BLOCK`/`FIX`; `NOTE-7` regression guard and `NOTE-8` stale docs corrected; owner reported PASS for the sole Root control, joined vinculum, fixed scrollable Constant Text preview, and content-sized Question preview; no agent live action |
| Math palette grid restoration (2026-11-18, dirty base at `120a5db`, owner request) | `node tests/math-tool.js` with new drawer, toggle, category and shape-exclusion vectors, the full Node baseline, `node --check`, `extract-bank --check`, `git diff --check`, hash/line measurements, then the PHP 8.3.32 suites and `php -l` on every `deployed/` file after provisioning the CLI into `$HOME/php83` | 26 math-tool vectors PASS; 60 runner, 163 unit, 11 helper, 10 underline, 6 preview, 67 renderer checks, 7 bank hashes; PHP renderer 32, admin store 8, ordering 11, lint 7/7 PASS; `src/math-tool.js` 660 / 21427, `.css` 255 / 4118, `tests/math-tool.js` 660 / 28485; `admin_questions.php` 1055 / 62662 with both palette tokens rotated in place; a re-review found and fixed the toggle rule sitting before the shared button rule (proved by mutating the order: the assertion fails, then passes when restored); browser, MySQL, staging, live, and deploy checks not run |
| Math-editor cycle review (2026-11-18, reviewed `HEAD` `596fb31`, clean worktree) | independent cycle-wide review of phases 1–5 plus D-105: all Node/PHP suites, PHP 8.3.32 lint, bank extractor, manifest re-hash, live-origin numstat, 513-input JS/PHP parity fuzz, asset-token audit, D-105 drawer probe, D-104 mutation re-challenge, and an authenticated fetch of the authoritative ref | `PASS WITH ACCEPTED FINDINGS`, no `BLOCK`/`FIX`; 60 runner, 163 unit, 11 helper, 10 underline, 6 preview, 26 math-tool, 67 renderer, 32 PHP renderer, 8 store, 11 ordering, lint 0 failures; manifest 13/13; parity mismatches 0; caps +89/+74/+21/+20/+57; remote `owner-tool-integration` = `HEAD`; `NOTE-9`–`NOTE-12`, owner D-105 drawer check accepted 2026-11-18; no live, deploy, MySQL, staging, or browser action by the agent |
| D-106 authenticated save diagnostics (2026-11-18, direct owner request) | full Node/PHP baseline, `php -l deployed/admin_questions.php`, bank extractor, `git diff --check`, deployment hash/size refresh, and live-origin numstat | 60 runner, 163 unit, 11 helper, 10 underline, 6 preview, 26 math-tool, 67 JS renderer, 32 PHP renderer, 8 store, and 11 ordering checks PASS; extractor and PHP lint PASS; admin remains 1055 lines and +89/−80, now 62631 bytes with manifest hash `429d25f2…deed6f`; no browser, database, live, or deployment action |
| D-108 subject display alias and CBT weight hierarchy (2026-11-19, direct owner request) | failing-first 14-check production ordering/alias suite; disposable HTTP staging through the real `cbt.php`; authenticated admin page and CBT exam view in Chromium at 1280px and 390px; full Node/PHP baseline, PHP lint, deployment hash/size refresh, and live-origin numstat | 60 runner, 163 unit, 11 helper, 10 underline, 6 preview, 26 math-tool, 67 JS renderer, 32 PHP renderer, 8 store, 14 ordering/alias, and 7 HTTP staging checks PASS; PHP lint 8/8; admin alias appears in all three selects and table cells; CBT metadata is aliased with Constant Text/question weights 800/700, exact underline, and no overflow; live-origin caps +94/−84 and +78/−37; no live write or deployment |
| RM01 region model and single-parser collapse (2026-11-19, direct owner request) | four hand-transcribed fixtures written first; `node tests/runner.js`, `tests/unit.js`, `tests/ocr-helper.js`, `tests/underline-toolbar.js`, `tests/question-preview.js`, `tests/math-tool.js`, `tests/render-markup.js`, `node tools/extract-bank.js --check`, `node --check` on the changed JS, and `git diff --check` | 64 runner, 163 unit, 15 helper, 10 underline, 6 preview, 26 math-tool, and 67 markup checks PASS; bank extractor 7 hashes OK; `src/parser/core.js` is 1656 / 57118 with region stages A–D, `regions`, and the D-91 label grammar at version 2.4.0; `ocr_helper.js` was 105 / 3951 and parser-free at that checkpoint (now 127 / 4917 with the core guard below); `deployed/admin_questions.php` is 1057 / 62877 and loads `src/parser/core.js?v=2.4.0` before the helper; PHP lint, browser, database, live, and deployment checks not run |
| OCR helper core guard (2026-11-20, direct owner request) | failing-first browser-branch vectors added to `node tests/ocr-helper.js` via a `vm` DOM stub; `node tests/ocr-helper.js`, `tests/runner.js`, `tests/unit.js`; disposable HTTP staging from `tools/start-phone-staging.sh` (PHP 8.3.6 with `pdo_sqlite`, real `deployed/admin_questions.php`, repo `src/` served over HTTP); desktop cloud-browser session on the staging origin | 19 helper, 64 runner, 163 unit PASS; `ocr_helper.js` 127 / 4917 holds the core to version `2.4.0` and renders a `#ocr_error` banner plus rethrows when `window.OCRParser` is missing or version-mismatched; live staging: paste panel rendered, `region-lowercase-stems` queued 5 items with clean options and section `sectionInstruction`, `region-orphan-number` produced `num: null` plus 25; with `src/parser/core.js` removed the page showed the banner instead of vanishing; the helper cache token is bumped to `?v=2.4.1` on `admin_questions.php` so the guard reaches browsers; no live write and no deployment |
| RM01 main-release fix session (2026-11-22, review `BLOCK-1`/`4`/`5`/`6`/`7`/`8`, owner `go` with BLOCK-1 option a and EC-97/EC-98 precedence) | `node tests/runner.js`, `tests/unit.js`, `tests/ocr-helper.js`, `tests/underline-toolbar.js`, `tests/question-preview.js`, `tests/math-tool.js`, `tests/render-markup.js`, `php tests/php-render.php`, `tests/admin-question-store.php`, `tests/cbt-question-order.php`, `php -l deployed/*.php` on PHP 8.3.9, `extract-bank --check`, `git diff --check`, and cloud-browser geometry at 1280px/360px | 68 runner, 164 unit, 27 helper, 10 underline, 7 preview, 26 math-tool, 69 JS marker, 33 PHP marker, 8 store, 14 ordering checks PASS; lint 7/7; two pre-RM comprehension expectations restored; mid-stream orphan/heading fixtures now PASS; fraction bar spans the wider term on all three surfaces (62.64/62.64 and 64.09/64.09px; pre-fix 62.64/15.83px); crossed markers stay literal in JS and PHP; `src/parser/core.js` 1695 / 58770 at version `2.5.0`, `ocr_helper.js` unchanged at 127 / 4917, live-origin caps +96/+78/+21/+51; `BLOCK-1` remains an owner release action; no commit, deploy, or live action |
| RM01 main-release re-review and closure fix (2026-11-22, re-reviewed `4cb4a91` at merge `a3c4533`; owner `fix` disposition for `BLOCK-4`/`5`/`6`, no disposition for `BLOCK-1`) | `node tests/runner.js`, `tests/unit.js`, `tests/ocr-helper.js`, `tests/underline-toolbar.js`, `tests/question-preview.js`, `tests/math-tool.js`, `tests/render-markup.js`, `php tests/php-render.php`, `tests/admin-question-store.php`, `tests/cbt-question-order.php`, `$HOME/php83/php -l deployed/*.php` on static PHP 8.3.9, `extract-bank --check`, `git diff --check`, and the 6-combination inline/vertical structural matrix | 68 runner, 166 unit, 28 helper, 10 underline, 7 preview, 26 math-tool, 69 JS marker, 33 PHP renderer, 8 store, 14 ordering, and 7/7 lint PASS; a complete inline A–D set now owns a following `SECTION 2:`/`SECTION 2.`/instruction line, and a repeated lowercase `(a)` stays inside Option A without weakening D-91; the real Load suite now covers the inline layout and the RM01 handoff lists all nine production files including the retired `cbt_practice.php`; core 1717 / 59759 at `?v=2.5.1`, helper 127 / 4917 at `?v=2.4.2`, admin 1057 / 62877; `BLOCK-1` is undisposed and still fails current-`main` ancestry, so commit and `main`-release readiness remain blocked pending an independent re-review; no commit, deploy, or live action |
| RM01 main-release re-review 2 `BLOCK-10` fix (2026-11-22; owner `go` for the frozen `BLOCK-10` closure contract) | failing-first exact vector, 16-combination case matrix, exported `helper.parseAll`, and real Load/DOM vector; `node tests/runner.js`, `tests/unit.js`, `tests/ocr-helper.js`, `tests/underline-toolbar.js`, `tests/question-preview.js`, `tests/math-tool.js`, `tests/render-markup.js`, `php tests/php-render.php`, `tests/admin-question-store.php`, `tests/cbt-question-order.php`, `php -l deployed/*.php` on static PHP 8.3.32, `extract-bank --check`, `node --check`, and `git diff --check` | before the fix the mixed-case vector returned empty Options A and C with two missing-option flags on `core.parseQuestion`, exported `helper.parseAll`, and the real Load/DOM path, and only 2 of 16 case combinations parsed; after it every path returns the five expected values with no flags and the matrix is 16/16; 68 runner, 169 unit, 31 helper, 10 underline, 7 preview, 26 math-tool, 69 JS marker, 33 PHP renderer, 8 store, 14 ordering, and 7/7 lint PASS; the parenthesized set now derives from every parenthesized label, so one complete ordered mixed-case A-D set keeps its boundaries while an incomplete lowercase `(a)`-`(c)` set and a complete uppercase set behave as before; core 1732 / 60653 at `?v=2.5.2`, helper 127 / 4917 at `?v=2.4.3`, admin 1057 / 62877; `BLOCK-1` remains undisposed and still blocks release readiness; the fix was committed and pushed to `owner-tool-integration` on the owner's explicit request for the 2nd-machine re-review; no deploy or live action |
| RM01 main-release re-review 3 and `BLOCK-10` owner disposition (2026-11-22, reviewed `60f585d`) | independent closure re-review: exact vector on prior and current targets, 16 no-repeat case matrix, opposite-case selected-repeat matrix, full Node/PHP 8.3.32 baseline, token and 20-row manifest checks, restored fixture blobs, and RM01 input hashes | Verdict BLOCK: the exact vector, 16/16 no-repeat cases, full baseline, tokens, and manifest pass, but a complete mixed-case parenthesized set with an opposite-case repeat of the selected A label still moves the intended Option A prefix into the question on core, exported helper, and real Load; the repeat matrix is 15/16, failing lowercase A with uppercase B/C/D; the owner chose `fix` for one further session against the frozen `BLOCK-10` contract, so the finding stays open pending a fix and independent re-review; `BLOCK-1` remains undisposed and still blocks release readiness; no commit, deploy, live, or browser action |
| RM01 main-release re-review 3 `BLOCK-10` fix (2026-11-22; owner `go` for the frozen `BLOCK-10` closure contract) | failing-first exact opposite-case vector, 16-combination opposite-case selected-A repeat matrix, exported `helper.parseAll`, and real Load/DOM vector; full Node/PHP 8.3.32 baseline, `extract-bank --check`, `node --check`, `git diff --check`, and manifest re-hash | before the fix the exact vector moved the intended Option A prefix into the question and the opposite-case repeat matrix was 15/16 (failing lowercase A with uppercase B/C/D); after it core, exported helper, and real Load return question `Which is correct?`, A `Alpha (A) notation stays in option A`, B `Bravo`, C `Charlie`, D `Delta`, no flags, and the matrix is 16/16; the uppercase-only branch now applies only when the first parenthesized A is uppercase, so an uppercase-first set and the other D-91 controls are unchanged; 68 runner, 171 unit, 34 helper, 10 underline, 7 preview, 26 math-tool, 69 JS marker, 33 PHP renderer, 8 store, 14 ordering, and 7/7 lint PASS; core 1736 / 60902 at `?v=2.5.3`, helper 127 / 4917 at `?v=2.4.4`, admin 1057 / 62877; `BLOCK-1` remains undisposed and still blocks release readiness; independent re-review of the `BLOCK-10` closure is required; no commit, deploy, or live action |
| RM01 main-release re-review 4 `BLOCK-10` fix (2026-11-23; owner `fix` for the frozen `BLOCK-10` contract, general rule rather than another per-letter guard) | failing-first exact B/C/D vectors plus the 4-letter × 16-mask opposite-case selected-repeat matrix on core, exported `helper.parseAll`, and real Load/DOM; full Node/PHP 8.3.32 baseline, `extract-bank --check`, `node --check`, `git diff --check`, and manifest re-hash | before the fix a complete mixed-case parenthesized set with an opposite-case repeat of the selected B, C, or D moved the intended prefix into the previous option (B/C/D 15/16 each; real Load silently rewrote the native form); after it `parseQuestion` gives one complete ordered first-occurrence paren set precedence, so the first occurrence of every letter is the boundary and every later repeat stays text whatever its case or letter; core, exported helper, and real Load return the five expected values with no flags, and the matrix is A/B/C/D 16/16 each; the complete uppercase set, incomplete lowercase `(a)`-`(c)` refusal, unlinked `PASSAGE`, D-91 spacing/repeat, and both restored CONFIRMED fixtures are unchanged; 68 runner, 173 unit, 36 helper, 10 underline, 7 preview, 26 math-tool, 69 JS marker, 33 PHP renderer, 8 store, 14 ordering, and 7/7 lint PASS; core 1733 / 60722 at `?v=2.5.4`, helper 127 / 4917 at `?v=2.4.5`, admin 1057 / 62877; `BLOCK-1` remains undisposed and still blocks release readiness; independent re-review of the `BLOCK-10` closure is required; no commit, deploy, or live action |
| RM01 main-release `BLOCK-1` fix (2026-11-23; owner `fix` disposition, merge only) | `git merge --no-ff 4d68b28` on the re-review 5 candidate, then `git rev-parse`, `git rev-list --parents -n1 HEAD`, `git diff --stat 3608229 HEAD`, `git merge-base --is-ancestor origin/main HEAD`, `git ls-tree` check for unrelated artifacts, `git diff --check`, and the full Node/PHP baseline on the merged tip on static PHP 8.3.32 provisioned outside the workspace | merge commit `ea872d0` has parents `3608229` and `4d68b28`; `origin/main` is now an ancestor (exit 0, previously exit 1); the tree delta against `3608229` is empty, so all eight production hashes and both cache tokens are unchanged and `deployed/cbt_practice.php` stays absent; no `session-ses_*` artifact; 68 runner, 173 unit, 36 helper, 10 underline, 7 preview, 26 math-tool, 69 JS + 33 PHP marker, 8 store, 14 ordering, and 7/7 lint PASS; `BLOCK-1` stays open pending its independent re-review; no push, release boundary commit, deploy, or live action |
| dirty experiments worktree after `d5a62f0` | read-only review | BLOCK; P20-P22 must remain uncommitted and excluded |

The dirty experiments review found parser data loss and image-plan/Auto-Save
defects despite its green 46/155 suites. The owner selected the clean
`d5a62f0` baseline and a manual-review replacement tool, so those dirty changes
are shelved rather than repaired in this cycle.

## Supplied evidence

- `deployed/admin_questions.php` (OT03 replaced the helper include here)
- `deployed/cbt.php`
- `db_conn.php` (PDO connection contract; added in commit `405439b`)
- `questions.sql`, `subjects.sql`, `exam_category.sql` (exact DDL supplied in
  `main` commit `002483b`; copied to `owner-tool-integration` 2026-11-03)
- `questions1.sql` (older corroborating `questions1` export with the same column,
  index, engine, and collation shape as `questions.sql`; also unpartitioned;
  `questions.sql` remains authoritative)
- `admin-needs.txt`
- `sample-underline.txt`
- `sample-passages.txt`
- `ocr_helper.js` (current production helper, archived by OT03)
- `answer_details.php` (archived byte-identically on 2026-11-02 and integrated)
- Runtime baseline: PHP 8.3 application target and MySQL 8.0.41. The PHP 8.4.27
  schema-export header describes phpMyAdmin's runtime, not the website runtime.

OT01/OT04/OT05 recorded archival hashes and provenance; `deployed/` is the
working copy. The Phase 6 fixes add focused input/activation validation and real
question-mutation modules, keep `deployed/admin_questions.php` as narrow wiring,
split exact preflight contract/inspection from its CLI wrapper, reject extra
schema objects, descending index parts, and unexpected checks, and reacquire the
context-table lock after rollback's `ALTER TABLE` boundary. Local PHP 8.3.16
checks pass, and OT10 executed the target-runtime migration, rollback, and
desktop-browser checks on 2026-11-08.

The supplied SQL exports are archived unchanged at
`archive/sql/2026-11-03-supplied/` with hashes. `exam_category.sql` still uses
`exam_category2` in its `CREATE TABLE` and `ALTER TABLE` statements; the original
file remains unchanged, and only `deployed/sql/base-schema.working.sql` applies
the settled rename.

Supplied DDL SHA-256:

- `questions.sql` `e12e4d9fcb2a15b13bd2fff6885ca8c286006b80e58cfa62c91b434fc4c8834e`
- `subjects.sql` `bd0e1a11c0371ddb1fd0252ebc55bcb949c605a858a33e59c917bfddc10449af`
- `exam_category.sql` `05720e31e2365cfe2500222e9f615962e769ff06466eeeaf1512e605c4357cb1`

## External gates

| Artifact | Required by | Reason |
|---|---|---|
| Owner Brave/Android Constant Text/underline/preview check | ST01/ME01/ME02 | Satisfied by explicit owner acceptance 2026-11-17; no live write |
| Brave/Android and desktop Chromium math-editor checks | ME01/ME02 | Satisfied: desktop Chrome 156 staging recorded and owner accepted the final Brave/Android recheck 2026-11-17; no live write |
| Owner desktop/Brave correction recheck | MS01 D-103/D-104 | Satisfied 2026-11-17: owner reported PASS for the sole Root control, joined vinculum, fixed-height scrollable Constant Text preview, and content-sized Question preview; no agent live action |
| Owner desktop/Brave drawer check | D-105 | Satisfied 2026-11-18: owner reported PASS for the `More symbols` drawer, the three restored grids, insertion at the remembered caret, 38px phone targets, and no second square-root control; no agent live action |
| Disposable MySQL 8.0.41 English Lexis operation/rollback | EL01 | Satisfied 2026-11-17: 8-check harness PASS on isolated Oracle MySQL Community Server 8.0.41 ARM64; MariaDB 13.0.2 stayed preliminary only |
| Main-question reader/writer inventory | OT06 | Satisfied 2026-11-05; see [`plan/owner-tool/ot-06-reader-writer-audit.md`](plan/owner-tool/ot-06-reader-writer-audit.md) |
| Representative context paste with answer key | Archived OT08/OT09 acceptance | Satisfied 2026-11-08 with `sample-passages.txt`; no longer a production requirement after D-83 |
| Brave/Android staging check | Archived OT10 final acceptance | Satisfied 2026-11-09 and 2026-11-13; archived with the owner-tool cycle |
| Live `cbt_db.php`, `header.php`, `footer.php`, `cbt_exam_attempts` | Deployment | Live-site artifacts, not supplied; owner deferred to deployment time |

OT05 implementation, accepted fixes, third re-review, and `BLOCK-8` owner
disposition are complete. The owner rejected `BLOCK-8` for the authoritative,
unpartitioned target contract; the unsupported out-of-band partition case
remains visible in immutable review evidence. OT05 has no remaining external
gate and Phase 6 is included in the authorized 2026-11-05 boundary commit. The
exact DDL was supplied in `main` commit `002483b` and copied to
`owner-tool-integration` on 2026-11-03.

These were **not** OT05 gates: a redacted or full `cbt_db.php` (the connection
contract is supplied by `db_conn.php`), another PHP/database/engine/charset
confirmation (settled above), or another `exam_category` export for the
`exam_category2` naming question (correction rule settled).

The OT06 audit accounts for every direct `questions` SQL site in the available
production source. OT10 verified on 2026-11-14 that the deployment manifest
contains the current context-aware admin writer and no alternate legacy writer:
only `deployed/admin_context.php` contains `INSERT/UPDATE/DELETE` on `questions`,
and it is the manifest's writer. OT06
suppresses the dead `answer_details.php` link for inactive linked members and
passed its light review at OT07 Gate 1. OT07 now supplies the manual context
card/native-form workflow; its rigorous Release B review returned PASS WITH
ACCEPTED FINDINGS and `FIX-1` (handoff hash/byte accuracy) was fixed and closed
by the closure-focused re-review on 2026-11-06.

`header.php`, `footer.php`, and `cbt_exam_attempts` are live-site artifacts and
are not requested up front. OT10's local smoke used a test-only `cbt_db.php`,
`cbt_admin_config.php`, and an inferred `cbt_exam_attempts` table; do not deploy
those shims. The supplied detail page is part of OT04; OT10 repeats Release A
acceptance instead of performing first-time integration.

## Archived release evidence — owner-tool-2026-11

OT05 wrote the migration, preflight, and rollback artifacts. OT10 executed and
proved them on the target runtime on 2026-11-08:

- `php -l` on every changed/new PHP file: PASS on PHP 8.3.16;
- `php tests/php-render.php`: 9 PASS;
- migration preflight, forward, rerun, and rollback on a disposable
  production-shaped MySQL 8.0.41 database: PASS, including adversarial
  schema/rollback probes and the post-`ALTER` writer-contention boundary;
- desktop Chromium 155.0.8059.40 local harness: 33/33 PASS (admin owner tool,
  comprehension/cloze load, underline/paragraph preview, native PRG save, edit
  formatting tool, CBT complete-group delivery, answer-details XSS probes).

Settled: the phase-11 review returned PASS WITH ACCEPTED FINDINGS on 2026-11-14
(`NOTE-1`–`NOTE-3` non-blocking) and OT10 is done. Cycle close is in progress,
with the boundary commit awaiting explicit owner authorization. The only open
item is the owner-deferred live deployment artifact set (owner decision
2026-11-14), a deployment-time gate.
The Brave/Android staging phone check passed on 2026-11-09; the owner accepted
OT11's final follow-up re-check on 2026-11-13. The deployment manifest is
[`DEPLOYMENT.md`](DEPLOYMENT.md); the developer handoff is
[`DEVELOPER-GUIDE.md`](DEVELOPER-GUIDE.md). These checks are not OT05 completion
gates.

## Delivery stages

- ST01: return production to root `ocr_helper.js`, archive shared-text/context,
  add optional Constant Text plus admin session prefill, add the underline
  toolbar, and complete D-91 option-label parsing with its regression evidence.
  Done and review-settled; the ME01 dependency is satisfied.
- ME01: curated Tier 1 palette, insertion helpers, byte counter, and admin
  script-tag wiring on the ST01 tree. Implemented and handed off:
  `src/math-tool.js` + `src/math-tool.css`, +2 admin asset lines, 17 module
  vectors; review-settled 2026-11-15 by the phase-2 closure re-review.
- ME02: token/version (`?v=1.0.0`, D-94), decisions, invariants/edge cases,
  deployment manifest and developer guide refresh, desktop browser evidence, and
  the handoff. Done; owner accepted the Brave/Android recheck 2026-11-17.
- EL01: exact-name subject operation plus target-only, post-selection Constant
  Text group ordering in `cbt.php`. Done; the real 8-check harness passed on
  isolated Oracle MySQL Community Server 8.0.41 ARM64, and the phase-4 review
  settled on 2026-11-17 with `PASS WITH ACCEPTED FINDINGS` and `NOTE-1`–`NOTE-4`
  corrected.
- MS01: visual math shapes. Replace the palette's symbol grids with five freeform
  shape editors (fraction, exponent, subscript, root, 2×2 matrix), store shapes
  as exact `<frac>`, `<sup>`, `<sub>`, `<sqrt>`, `<matrix>` markers, and paint the
  fraction divider and radical vinculum as horizontal rules in the admin preview,
  exam page, and details page. The original boundary is review-settled and
  committed at `c6a81fb`; D-103 removes the duplicate bare-root operator and
  visibly joins the radical bar, while D-104 fixes the Constant Text preview at
  150px with vertical overflow. Both follow-ups are review-settled,
  owner-accepted, and committed at `120a5db`.
- D-105 palette grid restoration (owner request 2026-11-18, direct work without a
  package): a `More symbols` drawer restores only the Greek, set theory and
  logic, and geometry and vectors grids. Exponents, subscripts, fractions, and
  square root stay out because the visual editors cover them. Committed at
  `23a406c` and pushed to `owner-tool-integration`; reviewed by the cycle-wide
  record at `596fb31` (`PASS WITH ACCEPTED FINDINGS`, `NOTE-9`–`NOTE-12`) and
  owner-accepted 2026-11-18.
- D-106 authenticated save diagnostics (owner request 2026-11-18, direct work
  without a package): replace the misleading migration-only save failure with
  the same lead-in plus the exact escaped PDO message for logged-in
  administrators. Implemented locally; no deployment or live save was run.
- The temporary D-107 pre-migration compatibility work was reverted on
  2026-11-19 after the owner reported the production Constant Text migration
  successful. No D-107 runtime file remains.

## Source of truth

- Product intent: `INTENT.md`
- Current work state: this file
- Package state, review cadence, and branch strategy: `docs/plan/README.md`
- Active phase order: `docs/plan/prompts/phase-map.md`
- Package contracts: `docs/plan/math-editor/` (active) and
  `docs/plan/owner-tool/` (archived cycle)
- Historical parser packages: `docs/plan/01-*.md` through `09-*.md`
