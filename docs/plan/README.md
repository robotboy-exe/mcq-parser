# OCR Owner Tool Work Plan — Coordinator

This is the operational source of truth for the active owner-tool cycle. Read
this file, [`../../INTENT.md`](../../INTENT.md), the active
[`phase-map.md`](prompts/phase-map.md), and the one package being executed.

Last updated: 2026-12-02.

## Current state

- Active cycle: none. `live-fixes-2026-12` (`LF01`–`LF04`, started 2026-11-29 from
  `owner-tool-integration` latest commit `5e39d69`; condensed after `LF01`
  settled from 4 phases to 3, then extended with `LF04` on 2026-12-02 after
  owner Brave/Android testing of `LF03` uncovered mobile targeting/scroll
  bugs) was archived on 2026-12-02 after cycle close (`0e99670`) settled on
  `scratch/live-fixes-cycle`. Its immutable map is preserved at
  [`prompts/cycles/live-fixes-2026-12.md`](prompts/cycles/live-fixes-2026-12.md);
  [`phase-map.md`](prompts/phase-map.md) declares `Current cycle: none.`.
- Cycle base: `5e39d69`. Cycle scratch integration line:
  `scratch/live-fixes-cycle` (`LF01` fast-forward integrated at `f4613b0`;
  `LF02` fast-forward integrated at `fe23734`; `LF03` fast-forward integrated
  at `8b94c76`; the settled `BLOCK-18` fix and its cycle re-review were
  fast-forward integrated at `1009533`; prior unpushed close commit `902f3c3`
  was superseded by adding `LF04`; `LF04` fast-forward integrated at `b3f5458`
  and marked `done` at `8dddf34` after owner Brave/Android confirmation of
  `bcf4417`). All four mapped phases (`LF01`–`LF04`) are `done` and
  cycle-settled on `scratch/live-fixes-cycle`
  ([`live-fixes-2026-12-cycle-re-review-2.md`](reviews/live-fixes-2026-12-cycle-re-review-2.md)
  returned `PASS WITH ACCEPTED FINDINGS`).
- The owner's
  [D-117 scope decision](../DECISIONS.md#d-117--shared-context-paste-order-and-synthetic-cases)
  rejects the synthetic stacked layouts (`BLOCK-17` and the combined case) with
  **zero fix rounds** and authorized **one `BLOCK-18` fix attempt** on the four
  separate-opener examples. That fix (`f7e605f`; `src/parser/core.js` `2.5.27`,
  `2,939` L / `116,200` B, cycle `+611/−123`; `ocr_helper.js` pin `2.5.27`;
  `deployed/admin_questions.php` `?v=2.5.27`/`?v=2.4.30`, live-origin `+99/−88`
  = `+11` net ≤ `+20` cap; rebuilt `src/bookmarklet.js`; manifest `20/20`) was
  published with its [independent cycle re-review](reviews/live-fixes-2026-12-cycle-re-review.md)
  at `1009533`. The re-review returned `PASS WITH ACCEPTED FINDINGS`, closed
  `BLOCK-18` on the four authorized examples, and opened no new `BLOCK` or
  `FIX`. Non-blocking cycle `NOTE-6` and LF03 `NOTE-1` are carried. The fix and
  record are fast-forward integrated on `scratch/live-fixes-cycle` at
  `1009533`; see the
  [LF02 disposition & fix note](live-fixes/lf-02-constant-text-and-helper.md#cycle-review-block-18-fix-note).
- Cycle close (2026-12-02): Gate 1 and Gate 2 (`go`) passed on `8dddf34`
  (superseding prior unpushed close commit `902f3c3`) after
  [cycle-wide re-review 2](reviews/live-fixes-2026-12-cycle-re-review-2.md)
  returned `PASS WITH ACCEPTED FINDINGS` across `LF01`–`LF04`. Cycle close and
  the review record were committed at `0e99670` on `scratch/live-fixes-cycle`,
  and the cycle map was archived on 2026-12-02 to
  [`prompts/cycles/live-fixes-2026-12.md`](prompts/cycles/live-fixes-2026-12.md).
  Publishing `scratch/live-fixes-cycle`, real-branch integration
  (`owner-tool-integration` / `main`), `release-workspace` packaging,
  deployment, and live actions remain separate owner decisions.
- `main` (`94a7593`), `owner-tool-integration` (`5e39d69`), `experiments`, and
  `experiments-alt` remain read-only during phases; any `release-workspace`
  packaging or `main` merge waits for a separate explicit owner authorization
  after the cycle settles.
- Previous cycle: `parser-convergence-2026-11` was archived on 2026-11-28 after
  cycle close (`a17e767`) was pushed to `scratch/parser-convergence-cycle` and
  fast-forwarded onto `owner-tool-integration`; its immutable map is preserved
  at
  [`prompts/cycles/parser-convergence-2026-11.md`](prompts/cycles/parser-convergence-2026-11.md).
  The two commits added on `owner-tool-integration` between `a17e767` and
  `5e39d69` are `57ee6fd` (mobile subject filters) and `5e39d69`
  (`release-workspace/` tracking).
- Preserved evidence: `scratch/stimulus-followups` at `f3f5957`; the old clean
  stimulus baseline `d5a62f0`; donor working snapshot `ed96b11` (`ed14323` PC04
  candidate cross-checked); and the key/main scratch merge at `793cb8f`.
  The pre-package `scratch/single-core-port` diff and its external backup are
  quarantined exploration, not package evidence or a cherry-pick source.
- Current live-origin baselines against frozen archived snapshots:
  `deployed/admin_questions.php` `+99/−88` (`+11` net, cap `+20` net) vs
  `archive/live-sources/admin_questions-2026-10-31.php`, `deployed/cbt.php`
  `+79/−38` (`+41` net, cap `+60` net) vs
  `archive/live-sources/cbt-2026-10-31.php`, `deployed/answer_details.php`
  `+21/−3` (`+18` net, cap `+30` net) vs
  `archive/live-sources/answer_details-2026-11-02.php`, and `ocr_helper.js`
  `+217/−46` vs `archive/live-sources/ocr_helper-2026-11-01.js` (previously
  `+211/−47` at `fe23734`; exempt from the live-origin cap per `D-116`).
- LF01 implementation (2026-11-29, branch `scratch/lf01-parser-robustness`, package
  base `e7fe12b`): the governed Roman-numeral list is owned by its stimulus intro
  instead of being promoted to a section heading, and parenthetical option-letter
  references are dropped from boundary selection only when a real label for that
  letter exists. `src/parser/core.js` (2,486 L / 94,394 B, `06cc113b…`, version
  `2.5.12`), `ocr_helper.js` (131 L / 5,221 B, `8985410c…`, pin `2.5.12`),
  `deployed/admin_questions.php` (1,057 L / 62,985 B, `8dbe7551…`,
  `?v=2.5.12`, cumulative live-origin `+99/−88` against the archived snapshot),
  rebuilt `src/bookmarklet.js` (1 L / 182,707 B, `93c7dc37…`), `tests/unit.js`
  (216), `tests/ocr-helper.js` (48 real Load vectors), and the new
  `fixtures/expected/regressed-bug-civic.json`. Both defects were reproduced
  failing-first (runner 86/1, unit 214/2). Full Node baseline green: 87 runner,
  216 unit, 48 helper, 10 underline, 7 preview, 26 math-tool, 69 render-markup,
  10 single-source, 7 bank hashes, `build.js --check`; the four owner-superseded
  `(see ...)` expectations were updated under
  [`lf-01-gate1-unblock.md`](live-fixes/lf-01-gate1-unblock.md). PHP suites and
  `php -l` were not run in this sandbox (owner-approved Node-only evidence);
  rigorous review of the pushed ref is required before merge.
- LF01 phase-1 fix session (2026-11-29, `go, approve D1`): the independent
  review's `BLOCK-1`–`BLOCK-5` and `FIX-1` are implemented and were reproduced
  failing-first on the reviewed candidate. `src/parser/core.js` (2,552 L /
  97,682 B, `9bf1434a…`, version `2.5.13`) now excludes a compact answer-key
  footer from the manual chunk, keeps `(see X.)` through inline and folded
  layouts, prefers the real A–D line chain over a mid-line mention, and owns a
  governed list through a caption, blank line, or leading paste. `ocr_helper.js`
  pins `2.5.13`; `deployed/admin_questions.php` loads
  `src/parser/core.js?v=2.5.13` then `ocr_helper.js?v=2.4.15`; the rebuilt
  `src/bookmarklet.js` is `bcae1d7a…`; `docs/DEPLOYMENT.md` is 20/20 reconciled.
  Baseline: 87 runner, 219 unit, 51 helper, 10 underline, 7 preview, 26
  math-tool, 69 render-markup, 10 single-source, 7 bank hashes, build check, 33
  PHP renderer, 8 store, 14 ordering, 7/7 lint. Real manual and generated
  artifact Loads pass every frozen vector, and the old helper URL is never
  requested. Re-review of the frozen matrix is required; nothing was merged.
- LF01 phase-1 re-review fix session (2026-11-29, Gate 1 `go` with no owner
  decisions, target `df72a07` = reviewed `6d60700` + its published record):
  `BLOCK-6`–`BLOCK-8` are reproduced failing-first and fixed in
  `src/parser/core.js` (2,572 L / 98,765 B, `667cdba7…`, version `2.5.14`,
  +134/−13 from package base): the compact-footer filter now requires a
  separator-only remainder, so a wrapped expression stays its option's text;
  parenthetical-reference detection finds its letter case-insensitively; and
  caption ownership ends once a governed list has started, so an after-list
  heading binds to the following stems. `ocr_helper.js` pins `2.5.14`
  (`eda80318…`), `deployed/admin_questions.php` loads
  `src/parser/core.js?v=2.5.14` then `ocr_helper.js?v=2.4.16` (`91f59c2e…`),
  the rebuilt `src/bookmarklet.js` is 1 L / 184,604 B (`1ccc4a42…`), and
  `docs/DEPLOYMENT.md` is reconciled 20/20. Tests are additive only: 222 unit
  and 54 helper checks, with no existing assertion, fixture or expected output
  changed. Baseline green on Node v24.22.1 and static PHP 8.3.32 (87 runner, 10
  underline, 7 preview, 26 math-tool, 69 render-markup, 10 single-source, 7 bank
  hashes, build check; 33 renderer, 8 store, 14 ordering, 7/7 lint), plus real
  native and   regenerated-bookmarklet Loads on disposable SQLite staging. Re-review
  of the frozen matrix is required; nothing was merged, committed, deployed or
  written live.
- LF01 phase-1 re-review 2 fix session (2026-11-30, Gate 1 `go`, target
  `8e34ba1` = reviewed `2b62ce9` plus its published record): `BLOCK-9`–`BLOCK-11`
  are reproduced failing-first and fixed in `src/parser/core.js` (2,622 L /
  101,341 B, `3a86b50e…`, version `2.5.15`, +189/−18 from package base): a
  complete-looking option set re-runs the inline label scan when one letter is
  only a parenthetical reference, a heading-shaped line between two governed
  list entries stays list text, and a leading after-list heading binds to the
  covered questions instead of Constant Text. `ocr_helper.js` pins `2.5.15`
  (`ee9fa687…`), `deployed/admin_questions.php` loads
  `src/parser/core.js?v=2.5.15` then `ocr_helper.js?v=2.4.17` (`9d462245…`),
  the rebuilt `src/bookmarklet.js` is 1 L / 186,088 B (`9443f737…`), and
  `docs/DEPLOYMENT.md` is reconciled 20/20. Tests are additive only: 225 unit
  and 57 helper checks, with no existing assertion, fixture or expected output
  changed. Baseline green on Node v24.22.1 and static PHP 8.3.32 (87 runner, 10
  underline, 7 preview, 26 math-tool, 69 render-markup, 10 single-source, 7 bank
  hashes, build check; 33 renderer, 8 store, 14 ordering, 7/7 lint), plus real
  native and regenerated-bookmarklet Loads on disposable SQLite staging.
  Re-review of the frozen matrix is required. The fix was committed and pushed
  to `scratch/lf01-parser-robustness` on the owner's explicit request; nothing
  was merged, deployed or written live.
- LF01 phase-1 re-review 3 fix session (2026-11-30, Gate 1 `go`, target
  `8589a74` = reviewed `7c0db3e` plus its published record): re-review 3 closed
  `BLOCK-9`–`BLOCK-11` and opened `BLOCK-12`. A leading S3 paste with only the
  seventh entry in all caps lost that entry from Constant Text on all four
  covered questions; it is reproduced failing-first and fixed in
  `src/parser/core.js` (2,637 L / 102,091 B, `bb7e2770…`, version `2.5.16`,
  +204/−18 from package base): `headRegionGroups` keeps leading governed
  enumerators as stimulus body and leaves only the remainder as the heading
  region, and `trimLeadingListHeading` stops at a trailing governed entry.
  `ocr_helper.js` pins `2.5.16` (`59137b6d…`), `deployed/admin_questions.php`
  loads `src/parser/core.js?v=2.5.16` then `ocr_helper.js?v=2.4.18`
  (`919aca46…`), the rebuilt `src/bookmarklet.js` is 1 L / 186,445 B
  (`5497e370…`), and `docs/DEPLOYMENT.md` is reconciled 20/20. Tests are
  additive only: 226 unit and 58 helper checks, with no existing assertion,
  fixture or expected output changed. Baseline green on Node v24.22.1 and
  static PHP 8.3.32 (87 runner, 10 underline, 7 preview, 26 math-tool, 69
  render-markup, 10 single-source, 7 bank hashes, build check; 33 renderer, 8
  store, 14 ordering, 7/7 lint), plus real native and regenerated-bookmarklet
  Loads on disposable SQLite staging. Re-review of the frozen matrix is
  required; the fix was committed and pushed to `scratch/lf01-parser-robustness`
  on the owner's explicit request; nothing was merged, deployed or written live.
- LF01 phase-1 re-review 4 (2026-11-30, candidate `0a91cfb`, published at
  `f4613b0`): [`live-fixes-2026-12-phase-1-re-review-4.md`](reviews/live-fixes-2026-12-phase-1-re-review-4.md)
  returned `PASS WITH ACCEPTED FINDINGS`, closing `BLOCK-12` (`BLOCK-1`–`BLOCK-11`
  and `FIX-1` previously closed) with no new `BLOCK`/`FIX` and non-blocking
  `NOTE-5` (round `src/parser/core.js` diff `+23/−8`, cumulative `+204/−18`).
  `LF01` is `done` and fast-forward integrated into `scratch/live-fixes-cycle`
  at `f4613b0`; the remaining work was condensed into `LF02` and `LF03` (3 phases
  total).
- LF02 implementation (2026-11-30, branch `freebuff/8be05ec679d6aa86fcf29593`,
  package base `521a22b`, owner `go` at Gate 2 then explicit commit/push): the
  frozen `constant_text` gap is closed at its root. `src/parser/core.js`
  (2,657 L / 103,028 B, `3dad7b1b…`, version `2.5.17`) assigns
  `constantText = context.text` to linked comprehension and cloze items and
  strips only leading passage intro lines for both body shapes. `ocr_helper.js`
  (258 L / 9,514 B, `91320197…`, pin `2.5.17`) now parses through
  `core.parsePaste` with combined/key-only answer-key loading, E/F→D tick,
  `#ans_msg`, `#ans_clear`, and `#constant_text` fill/clear while staying
  manual-submit only. `deployed/admin_questions.php` (1,057 L / 62,985 B,
  `f8709ebf…`) rotates to `?v=2.5.17` / `?v=2.4.19` (live-origin `+99/−88`,
  `+11` net); the rebuilt `src/bookmarklet.js` is 1 L / 187,211 B
  (`24c7d880…`), and `docs/DEPLOYMENT.md` is 20/20. Failing-first on the base:
  linked comprehension/cloze `constantText` was undefined and the base helper
  loaded 2 of 4 cloze items with no `constant_text`/key. Baseline: 87 runner,
  230 unit, 61 helper, 10 underline, 7 preview, 26 math-tool, 69 render-markup,
  10 single-source, 7 bank hashes, build check; PHP 8.3.23 33 renderer, 8 store,
  14 ordering, lint. Disposable SQLite/Chromium staging passed for the real
  deployed helper (comprehension, cloze, `regressedBug.txt`, key-only paste,
  clear key) and the regenerated bookmarklet Load (same `#constant_text` and
  ticks, no save, auto-save idle). Rigorous review of the pushed ref returned
  `BLOCK` (`BLOCK-1`–`BLOCK-6`, plus non-blocking `NOTE-1`) in
  [`live-fixes-2026-12-phase-2.md`](reviews/live-fixes-2026-12-phase-2.md).
- LF02 phase-2 fix session (2026-11-30, Gate 1 `go, approve D1`, target
  `37ef1a0` = reviewed `8ed02bf` + published review): `BLOCK-1`–`BLOCK-6`
  were reproduced failing-first on the unfixed candidate and are fixed.
  `src/parser/core.js` (2,698 L / 105,221 B, `88c4d59c…`, version `2.5.18`,
  `+69/−8` from package base `521a22b`) requires passage/rubric cues in
  `stripPassageIntro` (keeping prose starting with `Use`/`Read`/`Study`/
  `Refer to`), drops wrapped rubric continuations, below-heading `SECTION`
  lines, and `={3,}` cloze dividers, and removes non-image-intro marker-only
  `PASSAGE` headings/markers so inline `(a)`–`(d)` options parse cleanly.
  `ocr_helper.js` (287 L / 10,384 B, `49f40f04…`, pin `2.5.18`, `+170/−14`
  from package base, `+211/−47` vs live snapshot, exempt per `D-116`) adds
  `#ocr_show` (`Show paste box`, `D1`) for active mid-queue key-only pastes,
  clears `correct_option` radios directly in `#ans_clear` without calling
  `fillForm`, and syncs `ansKey`/`ansKeyConflicts`/unbatched `how` from
  `localStorage` on fill/render. `deployed/admin_questions.php` (1,057 L /
  62,985 B, `595989a6…`, `?v=2.5.18` / `?v=2.4.20`, live-origin `+99/−88`,
  `+11` net) and rebuilt `src/bookmarklet.js` (1 L / 189,244 B, `7a6cc93e…`)
  are reconciled with `docs/DEPLOYMENT.md` 20/20 and `NOTE-1`. Additive tests:
  233 unit, 65 helper. Full Node v26.13.0 and PHP 8.5.12 / 8.3.32 baseline
  green (87 runner, 10 underline, 7 preview, 26 math-tool, 69 render-markup, 10
  single-source, 7 bank hashes, `build.js --check`, `node --check`; 33 renderer,
  8 store, 14 ordering, 7/7 lint), plus disposable Chromium staging checks on
  the deployed helper (desktop + 390px) and generated bookmarklet including the
  two-tab `BLOCK-6` replay and governed image pause (zero POSTs). Re-review is
  required; nothing was committed, merged, deployed, or written live.
- LF02 phase-2 re-review fix session (2026-11-30, Gate 1 `go, approve D1`,
  target `e9eb197` = reviewed `7f243a8` + published re-review): re-review 1
  closed `BLOCK-1`–`BLOCK-6` and opened `BLOCK-7` (section-heading detection
  dropped ordinary prose starting with `Section A`) and `BLOCK-8` (an
  unreloaded legacy tab applied another batch's replacement key). Both were
  reproduced failing-first. `src/parser/core.js` (2,701 L / 105,374 B,
  `06a80e0c…`, version `2.5.19`, `+72/−8` from package base `521a22b`) now
  treats `SECTION <letter>` as a heading only when its remainder is empty,
  separator-led, or all-caps. `ocr_helper.js` (287 L / 10,419 B, `0f0042c8…`,
  pin `2.5.19`, `+170/−14` from package base, exempt per `D-116`) rejects a
  legacy key when a persisted `ansKeyBatch` string belongs to another list,
  leaving the key and binding intact. `deployed/admin_questions.php` (1,057 L /
  62,985 B, `4f29fc97…`, `?v=2.5.19` / `?v=2.4.21`, live-origin `+99/−88`,
  `+11` net) and rebuilt `src/bookmarklet.js` (1 L / 189,391 B, `53666652…`)
  are reconciled with `docs/DEPLOYMENT.md` 20/20. Additive tests: 234 unit,
  67 helper. Full Node v26.13.0 and PHP 8.5.12 / 8.3.32 baseline green (87
  runner, 10 underline, 7 preview, 26 math-tool, 69 render-markup, 10
  single-source, 7 bank hashes, `build.js --check`, `node --check`; 33
  renderer, 8 store, 14 ordering, 7/7 lint). Disposable Chromium staging
  before/after on both products confirmed the exact `BLOCK-7` paste, the
  genuine-heading and combined-rubric controls, the two-tab `BLOCK-8` replay,
  and the `BLOCK-6` same-batch and deliberate-key controls with zero POSTs.
  Re-review is required; nothing was committed, merged, deployed, or written
  live.
- LF02 phase-2 re-review 2 fix session (2026-11-30, Gate 1 `go, approve D1`,
  target `c43b23e` = reviewed `2a34aa9` + published re-review 2): re-review 2
  closed `BLOCK-7`/`BLOCK-8` and opened `BLOCK-9`, where a titled
  `SECTION A Comprehension` heading and its rubric entered `constantText` on
  both products. Reproduced failing-first on the unfixed core and real helper.
  `src/parser/core.js` (2,701 L / 105,405 B, `03fd8c00…`, version `2.5.20`,
  `+72/−8` from package base `521a22b`) now also treats a title-shaped,
  non-sentence remainder after `SECTION <letter>` as a heading, so the exact
  vector keeps only `The body only line.` while `Section A was closed after the
  storm.` stays prose. `ocr_helper.js` (287 L / 10,419 B, `7add224d…`, pin
  `2.5.20`, `+170/−14`, exempt per `D-116`) and `deployed/admin_questions.php`
  (1,057 L / 62,985 B, `a6895b49…`, `?v=2.5.20` / `?v=2.4.22`, live-origin
  `+99/−88`, `+11` net) rotate tokens; rebuilt `src/bookmarklet.js` (1 L /
  189,422 B, `30cc5a1e…`) is reconciled with `docs/DEPLOYMENT.md` 20/20.
  Additive tests: 235 unit, 68 helper. Full Node v26.13.0 and PHP 8.5.12 /
  8.3.32 baseline green. Before/after disposable Chromium staging on both
  products reproduced the leak before and passed the exact vector,
  colon/all-caps/bare-heading, `BLOCK-7` prose, and combined wrapped-rubric
  controls after, with zero question POSTs. Re-review is required; nothing was
  committed, merged, deployed, or written live.
- LF02 phase-2 re-review 3 fix session (2026-11-30, `go, approve D1 D2, decline D3`,
  target `115d4c7` = `bf4d4ba` + the published review): `BLOCK-9` closed and the
  new `BLOCK-10` was reproduced failing-first. The core preserves the first
  line of an OCR-wrapped comprehension sentence after a complete rubric when
  the title guess conflicts with an adjacent lowercase continuation. Native
  helper and generated bookmarklet Load/Skip passed the exact wrapped and
  unwrapped pastes, frozen controls and LF02 fixtures at 1280px and 390px with
  zero question POSTs. Core `2.5.21`, helper `?v=2.4.23`, and the 20-row
  manifest agree; baseline: 87 fixtures, 236 unit, 69 helper, full Node/PHP
  checks passed. See the [fix handoff](live-fixes/lf-02-constant-text-and-helper.md#phase-2-re-review-3-fix-note)
  for the frozen checklist and measurements. Commit/push and independent
  re-review are pending.
- LF02 phase-2 re-review 5 fix session (2026-12-01, `go, approve D1`, target
  `6f235a7` = `afb3542` product plus published re-review 5, with the owner-added
  `PART I Reading Skills` check): re-review 5 closed `BLOCK-11` and opened
  `BLOCK-12` (a consumed title dropped the following wrapped passage prose) and
  `BLOCK-13` (the deployment manifest still described the previous build). Both
  were reproduced failing-first. `src/parser/core.js` (2,729 L / 106,800 B,
  `1f6b55f8…`, version `2.5.23`, `+100/−8` from package base `521a22b`) keeps
  lowercase-keyword prose after a consumed title while a capitalized stacked
  heading still drops; `ocr_helper.js` (287 L / 10,419 B, `de46b59e…`, pin
  `2.5.23`, exempt per `D-116`) and `deployed/admin_questions.php` (1,057 L /
  62,985 B, `6057fb2e…`, `?v=2.5.23` / `?v=2.4.25`, live-origin `+99/−88`,
  `+11` net) rotate tokens. `docs/DEPLOYMENT.md` reconciles the three stale
  rows and token instructions; the recomputed audit is **20/20**. Rebuilt
  `src/bookmarklet.js` is 1 L / 190,317 B (`73756fa9…`). Additive tests: 238
  unit, 71 helper. Full Node v26.13.0 and PHP 8.3.32/8.5.12 baseline green.
  Before/after disposable Chromium staging at 1280px and 390px reproduced the
  truncation before and passed 28/28 runs after (exact `BLOCK-12`, no-title,
  `BLOCK-11`, both `PART` compositions, `BLOCK-10` wrapped/unwrapped) with zero
  question POSTs; the authenticated request order was `2.5.23` then `2.4.25`.
  Re-review is required; nothing was committed, merged, deployed, or written
  live. See the [fix handoff](live-fixes/lf-02-constant-text-and-helper.md#phase-2-re-review-5-fix-note-block-12-block-13-d1-approved).
- LF02 phase-2 `BLOCK-14` fix (2026-12-01, owner-authorized redesign on
  `scratch/lf02-passage-boundary` at `005c898`): [re-review 6](reviews/live-fixes-2026-12-phase-2-re-review-6.md)
  closed `BLOCK-12`/`BLOCK-13`. The open heading/prose regression is fixed
  locally by one evidence-based preamble rule for comprehension and cloze.
  It drops verified titles regardless of case and keeps both lines of a
  wrapped body regardless of the preceding title or rubric. The exact cases
  failed on `5cdfcba` and pass on both products at 1280px/390px, with zero
  question POSTs. Core `2.5.24` and helper `?v=2.4.26`; deployment manifest
  20/20 and Node/PHP baseline green. See the [handoff](live-fixes/lf-02-constant-text-and-helper.md#phase-2-block-14-fix-note).
- LF02 family-level follow-up (2026-12-01): the owner expanded the scope to the
  repeated parser ownership failures. The [shared-text handoff](live-fixes/lf02-shared-ownership.md)
  traces the common cause across LF01, LF02 and the anchored stimulus work.
  `scratch/lf02-passage-boundary` now resolves cloze/comprehension intervals,
  ranged stimuli and question membership before projecting Constant Text
  (`2.5.25` / `2.4.27`). The broader candidate supersedes `2.5.24` locally.
- LF02 phase-2 `BLOCK-15` / `BLOCK-16` fix (2026-12-01, Gate 1 `go, approve D1`,
  target `88268c0` = reviewed `558ef9e` + the published re-review 7): both were
  reproduced failing-first and fixed in the ownership layer.
  `src/parser/core.js` (2,928 L / 115,485 B,
  `99ee2829…`, version `2.5.26`, `+511/−220` from package base `521a22b`, round
  `+65/−7`) ends a ranged span at any later printed directive that reads as its
  own scope, including an overlapping declared range, and carves an explicitly
  governed visual scope out of a comprehension interval before the passage body
  and claims are taken, so image evidence survives to the projection; a governed
  marker whose declared range excludes the passage's own rubric targets no
  longer turns that passage into visual-only. `ocr_helper.js` (287 L /
  10,419 B, `c6d15826…`, pin `2.5.26`, D-116 exempt) and
  `deployed/admin_questions.php` (1,057 L / 62,985 B, `247dc10d…`, tokens
  `?v=2.5.26` / `?v=2.4.28`, live-origin `+99/−88`, `+11` net) rotate tokens;
  the rebuilt `src/bookmarklet.js` is 1 L / 199,635 B (`31453fca…`), and
  `docs/DEPLOYMENT.md` is reconciled 20/20. Additive tests only: 260 unit and
  76 helper checks plus five hand-transcribed vectors in
  `tests/fixtures/lf02-shared-ownership-2.json`. Full Node v24.22.1 and PHP
  8.3.23 baseline green, four disposable Chromium walks (both products at
  1280px and 390px, native `FormData`, keyed `V1` dry pause at `#3`, zero
  question POSTs). Committed and pushed to `scratch/lf02-passage-boundary` on
  the owner's explicit request; independent re-review of the frozen matrix is
  required before integration.
- LF02 phase-2 re-review 8 (2026-12-01, candidate `67d212b`, published at
  `fe23734`): [`live-fixes-2026-12-phase-2-re-review-8.md`](reviews/live-fixes-2026-12-phase-2-re-review-8.md)
  returned `PASS`, closing `BLOCK-15`/`BLOCK-16` on their frozen checklists with
  no open `BLOCK`/`FIX` (`BLOCK-1`–`BLOCK-14` previously closed). LF02 is `done`
  and fast-forward integrated into `scratch/live-fixes-cycle` at `fe23734`.
- LF03 implementation (2026-12-01, branch `scratch/lf03-option-math-previews`,
  package base `0d79110`, owner `go` at Gate 2): `src/math-tool.js` (773 L /
  25,382 B) & `src/math-tool.css` (266 L / 4,308 B) track `lastFocused` (plus
  `syncActiveFromDocument()`) across `#question_text` and `#option_a`–`#option_d`
  only (excluding `#constant_text`), add compact `#math_tool_target`, and enforce
  option `maxlength="500"` cleanly; `src/question-preview.js` (154 L / 5,964 B) &
  `src/question-preview.css` (131 L / 2,325 B) add inline Option A–D previews,
  hide all 6 empty previews and `#owner_tool_preview_panel` when empty, and refresh
  across `input`/`change`/`reset`/helper & bookmarklet actions (`ocr_helper.js`
  294 L / 10,733 B, `src/ui/ui.js` 1,379 L / 58,727 B, rebuilt `src/bookmarklet.js`
  1 L / 200,042 B); `deployed/cbt.php` (1,085 L / 47,095 B, `+79/−38` net `+41`
  ≤ `+60`) scopes `.option > span { line-height: 1.45; }`; `deployed/admin_questions.php`
  (1,057 L / 62,993 B, `+99/−88` net `+11` ≤ `+20`) rotates tokens
  (`question-preview.css?v=1.1.4`, `math-tool.css?v=1.1.2`, `ocr_helper.js?v=2.4.29`,
  `question-preview.js?v=1.1.1`, `math-tool.js?v=1.1.3`); `docs/DEPLOYMENT.md`
  reconciled 20/20. Rigorous review of `2c9df67`
  ([`live-fixes-2026-12-phase-3.md`](reviews/live-fixes-2026-12-phase-3.md))
  returned `BLOCK` (`BLOCK-1`, `BLOCK-2`, `FIX-1`, plus non-blocking `NOTE-1`).
- LF03 phase-3 fix session (2026-12-01, `go, approve D1`, target `75a7e6a` =
  reviewed `2c9df67` + published review): `BLOCK-1`, `BLOCK-2`, and `FIX-1` were
  reproduced failing-first and are fixed. `src/math-tool.js` (809 L / 26,366 B,
  `146af710…`, `+175/−26` from base `0d79110`, round `+40/−4`) refreshes
  remembered target selections after native `reset` (and `ocr_load`/`ocr_skip`,
  ignoring cancelled resets and flushing pending resets before toolbar reads)
  and enforces `utf8ByteLength(result.value) > maxLen` before mutating native
  options (`FIX-1`). `tests/render-markup.js` (337 L / 13,441 B) adds the
  `LF03 BLOCK-2` option/result six-marker render + CSS cascade regression
  (passing `.option > span` vs failing `.option span` control + 12-rule surface
  parity); `tests/math-tool.js` (894 L / 39,754 B) adds `LF03 BLOCK-1`/`FIX-1`
  regressions and updates the `D1` token check. `deployed/admin_questions.php`
  (1,057 L / 62,993 B, `c7d05184…`, live-origin `+99/−88` = `+11` ≤ `+20` cap)
  rotates `src/math-tool.js?v=1.1.4` (`D1`), and `docs/DEPLOYMENT.md` is
  reconciled 20/20. Full Node `v26.13.0` and PHP `8.5.12`/`8.3.32` baselines
  pass (`87` runner, `260` unit, `76` helper, `10` underline, `9` preview, `30`
  math-tool, `70` render-markup, `10` single-source, `extract-bank`, `build --check`;
  `33` PHP render, `8` store, `14` ordering, `7/7` lint), plus real Chromium/SQLite
  staging (`1280×800` & `390×844`) covering `BLOCK-1`, `FIX-1`, and `BLOCK-2`
  geometry with `src/math-tool.js?v=1.1.4` requested. Independent re-review is
  required (`Commit: deferred`; `NOTE-1` untouched). See the
  [fix note](live-fixes/lf-03-option-math-previews.md#phase-3-fix-note-block-1-block-2-fix-1-d1-approved).
- LF03 phase-3 re-review (2026-12-01, candidate `79cb48a`, published at
  `8b94c76`): [`live-fixes-2026-12-phase-3-re-review.md`](reviews/live-fixes-2026-12-phase-3-re-review.md)
  returned `PASS WITH ACCEPTED FINDINGS`, closing `BLOCK-1`, `BLOCK-2`, and
  `FIX-1` on their frozen contracts with no new `BLOCK`/`FIX`; pre-existing
  developer-guide `NOTE-1` remains carried forward and non-blocking. `LF03` is
  `done` and fast-forward integrated into `scratch/live-fixes-cycle` at
  `8b94c76` (`79cb48a` committed and `8b94c76` pushed on
  `scratch/lf03-option-math-previews`).
- LF04 phase-4 re-review and owner browser confirmation (2026-12-02, candidate
  `bcf4417`, re-review published at `b3f5458`):
  [`live-fixes-2026-12-phase-4-re-review.md`](reviews/live-fixes-2026-12-phase-4-re-review.md)
  closed `BLOCK-1`, `BLOCK-3`, and `BLOCK-4` on their frozen contracts,
  confirmed `BLOCK-2` geometry (`38px` mobile pills) and asset wiring
  (`math-tool.js?v=1.1.6` / `math-tool.css?v=1.1.4`) with no new `BLOCK` or
  `FIX`, and held solely on the owner Brave/Android recheck. On 2026-12-02 the
  owner confirmed the phone check was fine on the corrected build (`bcf4417`),
  clearing the `BLOCK-2` / standing UI/UX browser gate. `LF04` is `done` and
  fast-forward integrated into `scratch/live-fixes-cycle` at `b3f5458`.
- Archived `parser-convergence-2026-11` summary: `PC01`, `PC02`, `PC03`, `PC07`,
  and `PC08` are `done` (`PC04`–`PC06` superseded by `PC07`; `BLOCK-10`–`BLOCK-45`
  and `FIX-1`–`FIX-7` closed through `ee3aafa` and `161e767`). Its two deferred
  items (`regressedBug.txt` Q8–11 and PC03 `(see C.)`) are picked up in `LF01`.

### Archived `math-editor-2026-11` evidence

- The cycle's packages were ST01, ME01, ME02, EL01, then MS01. ST01 is done and review-settled: its third re-review closed
  D-91 `FIX-1`, `FIX-2` remains closed, and all 11 helper checks pass. ME01 is
  done and review-settled: the phase-2 re-review passed, closing `FIX-1` and
  both notes, with 17 module vectors. ME02 has a recorded handoff (2026-11-16):
  `?v=1.0.0` tokens (D-94), invariants/edge cases, refreshed manifest and guide,
  full suite counts, and a desktop Chromium check on disposable SQLite staging.
  Its staging-only mobile viewport omission was corrected, and the owner
  accepted the final Brave/Android recheck on 2026-11-17. EL01 implementation,
  real-module tests, disposable HTTP staging, and the real 8-check operation
  harness on isolated Oracle MySQL Community Server 8.0.41 ARM64 pass; the
  phase-4 review settled on 2026-11-17 with `PASS WITH ACCEPTED FINDINGS` and
  `NOTE-1`–`NOTE-4` corrected.
- Reopened 2026-11-17 (phase 5, `MS01`): the owner kept this cycle active — it
  was never archived — and added visual math shapes. The palette keeps the basic
  operators and replaces the symbol grids with five freeform visual editors
  (fraction, exponent, subscript, root, 2×2 matrix); fractions get a full
  horizontal bar and roots a vinculum through five exact shape markers. The
  owner later asked for the palette content back without the editor-covered
  categories, so D-105 restores only the Greek, set theory and logic, and
  geometry and vectors grids behind a `More symbols` drawer. The
  original review and closure re-review passed and boundary `c6a81fb` was
  committed/pushed. The owner's visual gate then found a duplicate bare-root
  control and a gap at the vinculum; D-103 removes the old control and joins the
  radical strokes. The owner then requested D-104 so long Constant Text previews
  stay at the input's default height and scroll. Both corrections are
  implemented; the focused review passed with no `BLOCK`/`FIX`, its two notes
  are corrected, and the owner accepted the desktop/Brave recheck on 2026-11-17.
- Direct owner request D-106 (2026-11-18) appends the exact, HTML-escaped PDO
  message to authenticated save/update failures. The local production edit,
  manifest refresh, full Node/PHP baseline, and PHP lint pass; no deployment or
  live save was performed.
- Direct owner request D-108 (2026-11-19) displays the exact stored
  `English (Lexis & Structure)` subject as
  `English (Comprehension Pages / Lexis & Structure)` on `admin_questions.php`
  and `cbt.php`, without an SQL rename, ID change, grouping change, or
  `cbt_practice.php` edit. CBT Constant Text is weight 800 and the question stem
  remains weight 700. Static, disposable HTTP, and desktop/390px browser checks
  pass; deployment and the owner's live check remain external.
- Direct owner request RM01 (2026-11-19) replaces line-by-line chunking with a
  four-stage region model (classify, own, split only on stems, structural-text
  invariant) in `src/parser/core.js`, and collapses the shipping helper onto
  that core: `admin_questions.php` loads `src/parser/core.js` before the thin
  `ocr_helper.js` adapter. Four hand-transcribed fixtures cover lowercase stems,
  a lost question number, a prose preamble, and a trailing section heading.
  The 2026-11-20 adapter guard holds the core to its module version and renders
  a visible `#ocr_error` banner plus an uncaught error when `window.OCRParser`
  is missing, verified on disposable HTTP staging in a desktop browser.
- RM01 fix session (2026-11-22, review `BLOCK-1`, `BLOCK-4`, `BLOCK-5`,
  `BLOCK-6`, `BLOCK-7`, `BLOCK-8`): the mid-stream unnumbered block and the
  trailing `SECTION`/instruction lines no longer reach option D, the two pre-RM
  comprehension expectations are restored (lowercase `(a)`-`(d)` counts only as
  one complete ordered set, and an unlinked `PASSAGE` wall stays text), the
  helper suite runs the real `helper.parseAll` plus real Load/DOM vectors, the
  fraction bar spans the wider term on all three paint surfaces, and crossed
  markers stay literal in both renderers. 68 runner, 164 unit, 27 helper, 7
  preview, 26 math-tool, 69 JS marker, and 33 PHP marker checks pass on PHP
  8.3.9; deployment and the owner's browser re-paste remain external.
  `BLOCK-1` stays open as an owner release action: `origin/main` is still not an
  ancestor of the release line.
- Main-release re-review (2026-11-22) closed `BLOCK-7`/`BLOCK-8` and kept
  `BLOCK-1`, `BLOCK-4`, `BLOCK-5`, and `BLOCK-6` open after two review rounds.
  The owner chose `fix` for `BLOCK-4`/`BLOCK-5`/`BLOCK-6` only; `BLOCK-1` has no
  disposition and remains open. The closure session binds a mid-stream heading
  or instruction that follows a complete inline A–D set, keeps a repeated
  lowercase `(a)` inside its option text without weakening D-91, adds the
  missing real inline Load vector, and completes the ninth production-file
  handoff row. Core bytes changed, so `src/parser/core.js` is `?v=2.5.1`
  (version `2.5.1`) and `ocr_helper.js` is `?v=2.4.2` (`EXPECTED_CORE_VERSION`
  `2.5.1`); 68 runner, 166 unit, 28 helper, 69 JS + 33 PHP marker, 8 store, and
  14 ordering checks plus 7/7 lint pass on PHP 8.3.9. Re-review is required;
  commit, deploy, and live checks remain unauthorized.
- Main-release re-review 2 (2026-11-22) assigned `BLOCK-10`: one complete
  mixed-case parenthesized A–D set lost Options A and C on the production Load
  path, and only 2 of 16 case combinations parsed. The fix derives the paren
  set from every parenthesized label, so one complete ordered set keeps its
  boundaries while an incomplete lowercase `(a)`-`(c)` set, a complete
  uppercase set, and the spacing/repeat grammar stay unchanged. Failing-first
  core, exported-helper, and real Load regressions now pass; core is `?v=2.5.2`
  (version `2.5.2`) and the helper is `?v=2.4.3` (`EXPECTED_CORE_VERSION`
  `2.5.2`); 68 runner, 169 unit, 31 helper, 69 JS + 33 PHP marker, 8 store, and
  14 ordering checks plus 7/7 lint pass on PHP 8.3.32. Re-review is required;
  commit, deploy, and live checks remain unauthorized.
- Main-release re-review 3 (2026-11-22, target `60f585d`) kept `BLOCK-10`
  **open** on an opposite-case repeated selected A. The owner chose **`fix`**,
  and the fourth-round session guarded the uppercase-only branch so a lowercase
  `A` before the uppercase set kept the first boundary; that made the A vector
  and the A repeat matrix 16/16. Main-release re-review 4 (2026-11-23) then
  showed the guard covered only A: with selected B, C, or D repeated in the
  opposite case, the same branch still moved the intended prefix into the
  previous option (B/C/D 15/16 each on core and exported helper, and real Load
  silently rewrote the native form). The owner asked for the general rule
  instead of another per-letter guard. `parseQuestion` now gives the complete
  ordered first-occurrence paren set precedence, so the first occurrence of
  every letter is the boundary and every later repeat stays text whatever its
  case or letter. Core, exported helper, and real Load return the five exact
  values with no flags, and the opposite-case selected-repeat matrix is 16/16
  for A, B, C, and D; core is `?v=2.5.4` (version `2.5.4`) and the helper is
  `?v=2.4.5` (`EXPECTED_CORE_VERSION` `2.5.4`); 68 runner, 173 unit, 36 helper,
  69 JS + 33 PHP marker, 8 store, and 14 ordering checks plus 7/7 lint pass on
  PHP 8.3.32. The finding stays open until an independent re-review accepts the
  closure. `BLOCK-1` remains open and undisposed, so commit and `main`-release
  readiness stay blocked; deployment and live checks remain unauthorized.
- Main-release finding disposition (2026-11-23): the owner chose **`fix`** for
  `BLOCK-1` (current `origin/main` is not an ancestor of the release line) and
  directed that `owner-tool-integration` is the mature branch and stays the
  authoritative release line, with no work lost or regressed. The authorized fix
  is one frozen-contract session: merge current `origin/main` (`4d68b28`) into
  `owner-tool-integration` with a `--no-ff` merge commit, which keeps every
  commit on both sides and rewrites or deletes nothing, re-run the full Node/PHP
  baseline on the merged tip, and submit that exact target to an independent
  re-review. The `fix` choice closes no finding: `BLOCK-1` stays open until
  criteria 1–4 pass re-review, and commit, `main` advance, deployment, and live
  checks remain unauthorized.
- `BLOCK-1` fix implemented (2026-11-23): merge commit `ea872d0` has parents
  `3608229` (the re-review 5 candidate) and current `origin/main` (`4d68b28`).
  Every commit on both sides is kept; `git merge-base --is-ancestor origin/main
  HEAD` now exits 0, `git diff --stat 3608229 ea872d0` is empty, no unrelated
  artifact is present, and the full Node/PHP baseline passes on the merged tip
  (68 runner, 173 unit, 36 helper, 10 underline, 7 preview, 26 math-tool, 69 JS
  + 33 PHP marker, 8 store, 14 ordering, 7/7 lint) on static PHP 8.3.32.
  `BLOCK-1` remains open pending an independent re-review of that exact merge
  commit; the release boundary commit, a push, the `main` advance, deployment,
  and live checks remain unauthorized.
- `BLOCK-1` closed (2026-11-23): the sixth main-release re-review
  ([`reviews/math-editor-2026-11-main-release-re-review-6.md`](reviews/math-editor-2026-11-main-release-re-review-6.md))
  re-reviewed exact target `ea872d0` and returned `PASS WITH ACCEPTED FINDINGS`.
  All four frozen criteria pass: the authorized two-parent merge keeps both
  histories, current `main` (`4d68b28`) is an ancestor, the target tree equals the
  reviewed candidate with no merge-added artifact, and the full Node/PHP baseline
  passes. Its only finding is non-blocking `NOTE-15` (stale current-facing
  workflow and remote-state text), corrected in this closure session. Every
  main-release blocker is now closed or withdrawn; the reviewed release boundary
  is committed and `main` is fast-forwarded to it. No `main` push, deployment, or
  live action is performed.
- The temporary D-107 pre-migration compatibility work was reverted on
  2026-11-19 after the owner reported production migration `01` successful. The
  application again requires the migrated column directly; operation `03` was
  not confirmed by that report.
- Superseded: the OT12 shared-text isolation and the OT05–OT11 context work are
  archived/historical. Their records remain under `owner-tool/` and `reviews/`
  for evidence; do not continue that architecture.
- Resolved owner decisions (2026-11-14): use `constant_text`; keep
  `src/owner-tool/render.js` at its current path so `cbt_practice.php` is
  untouched; archive removed modules; put helper fixtures under `tests/fixtures/`.
- Owner disposition (2026-11-15): `change requirement` for phase-1 `FIX-1`.
  Rationale: OCR delimiters occur both with and without spacing, including after
  `(`, but a repeated selected-letter marker inside option text must not resplit
  that option. The replacement passed independent re-review and closed
  `FIX-1`; `FIX-2` remains closed.
- Previous cycle: `owner-tool-2026-11` is archived (2026-11-14); its final
  summary is in [`history.md`](history.md) and its map in
  [`prompts/cycles/owner-tool-2026-11.md`](prompts/cycles/owner-tool-2026-11.md).
- The archived math-editor cycle's working branch was
  `owner-tool-integration`; `main` is the published baseline. Current scratch
  workflow is in [Branch strategy](#branch-strategy).
- Current status summary: [`../STATUS.md`](../STATUS.md).
- Completed handoffs: ST01's
  [package record](owner-tool/st-01-constant-text-reset.md) and ME01's
  [package record](math-editor/me-01-math-palette.md) with the phase-2 review,
  `FIX-1` fix note, closure re-review, and ME02's release handoff. EL01 has a
  review-settled handoff; its external MySQL gate closed 2026-11-17. MS01's
  original boundary is committed, and its D-103/D-104 correction handoff is
  review-settled and owner-accepted but remains uncommitted.
  [`owner-tool/next-steps.md`](owner-tool/next-steps.md) is archived-cycle
  history and must not be repurposed.

## Product direction

- Keep two supported products: the deployed manual helper and the stimulus
  bookmarklet. PC08 retires the temporary key-only build.
- Both consume the exact canonical `src/parser/core.js`; only the generated
  bookmarklet may inline it. Product UI, storage policy, and save policy remain
  outside the core.
- The new cycle does not reopen the review-settled RM01 structural-heading and
  instruction fixes. PC04/PC05 extend coverage only for separately reproduced
  marker-adjacent and anchored shared-stimulus tails.
- Old P20-P23 source is evidence, not accepted implementation. Prior review found
  unsafe text deletion, range false positives, image-pause bypass, stale bulk
  files, and provenance gaps; each package must reproduce and close its own
  finite scope.
- Implementation happens on the owner's VM and review happens here against the
  exact pushed scratch ref. No real branch, deployment, or live record changes
  during this cycle.

### Preserved shipped behavior

- ST01 restores the legacy manual OCR helper and the native PRG question form.
  The owner pastes once, loads a queue, fills each question manually, and saves.
- Add one optional **Constant Text** passage per question. It is stored in
  `questions.constant_text`, prefilled in the same browser session after a
  successful save, and shown above the question on `cbt.php` (exam view) and
  `answer_details.php`. It is not shown in the result sheet or
  `cbt_practice.php`.
- Keep the exact lowercase `<u>`/`</u>` boundary (D-66) and the shared
  renderers; underline now also applies to Constant Text and options A–D.
- The root helper must parse A-D labels case-insensitively with optional
  whitespace after `(`, before `)`, and before `.`, while preserving unspaced
  forms and keeping a later label-like repeat of an already selected letter in
  that option's text (D-91).
- Keep `cbt_practice.php` and `practice_title` outside scope.
- ME01/ME02 add the palette and byte counter to the native form, not to the
  removed owner tool. The 60,000-byte server limit remains authoritative.

`INTENT.md` is authoritative when package prose is ambiguous; P24 as amended on
2026-11-14 and the owner's D-91 amendment on 2026-11-15 are the behavior sources
for this cycle.

## Externalize-first contract

This contract applies cycle-wide to every product package, fix session, review,
and cycle close.

- Record an exact package-base Git ref before implementation. A fix session
  inherits the original package base and does not reset its line counters.
- For each live-origin PHP production file, cumulative **net** line growth
  (`additions − deletions` from `git diff --numstat`) against its frozen
  archived live snapshot must stay within its file cap:
  - `deployed/admin_questions.php` vs `archive/live-sources/admin_questions-2026-10-31.php`: **≤ +20 net lines**
  - `deployed/cbt.php` vs `archive/live-sources/cbt-2026-10-31.php`: **≤ +60 net lines**
  - `deployed/answer_details.php` vs `archive/live-sources/answer_details-2026-11-02.php`: **≤ +30 net lines**
  This protects the original live PHP entry points from bloat; the live-origin
  cap does not apply to `ocr_helper.js` (per owner direction, `D-116`).
- New phase-cycle production modules have no fixed line cap. They must remain
  cohesive, avoid unnecessary fragmentation, and have an explicit deployment
  path.
- A proposed live-origin excess requires explicit owner approval at Gate 1
  naming the exact file, measured excess, and justification. `go`, package
  acceptance, or approval of another file does not imply an exception.
- Cohesive new behavior belongs in focused modules/includes. Existing entry
  points retain only imports/includes, dispatch, narrow wiring, and unavoidable
  local transaction hooks.
- Each module has one clear responsibility and an explicit deployment path.
- Tests must execute the real production modules and paths. Copied SQL, copied
  control flow, or reimplemented production behavior does not count as
  executable evidence for that path.
- Do not game the limits with minification, compressed statements, generated
  code, generic dumping-ground helpers, or unnecessary file fragmentation.
- Supplied snapshots, archives, and generated artifacts are excluded from the
  limits, but every excluded file must be identified and reported separately.
- Gate 1 reports every planned production file, its baseline lines and bytes,
  expected additions, extraction boundary, and direct production-path test. It
  also identifies each excluded artifact separately.
- The handoff reports, per production file, additions/deletions from the package
  base, final lines/bytes, responsibility, deployment inclusion, and the test
  evidence that executes its production path. It reports excluded artifacts in
  a separate list.
- A review independently reproduces the measurements, verifies module
  responsibility and deployment inclusion, and confirms that claimed tests run
  the production paths. An unapproved limit breach, monolithic production
  addition, or copied-path test claim is a `BLOCK`.

## Finding lifecycle contract

Reviews are rigorous without creating a moving target:

- Every `BLOCK` and `FIX` has an immutable ID and records the exact defect and
  reproduction, supported operating preconditions, a finite closure checklist,
  required evidence, and explicit non-goals or deferred checks. Broad labels such
  as "exact schema" or "safe rollback" are not closure criteria by themselves.
- Once the owner authorizes a fix, its closure contract is frozen. Fix Gate 1
  restates it before offering `go`. A change to the underlying requirement
  needs a recorded owner decision and leaves the original review evidence intact.
- An original review is exploratory. A re-review is closure-focused: it verifies
  the named closure checklist, tests regressions from the fix, and runs an
  adversarial probe derived from that checklist. The checklist controls the
  finding's verdict; investigation follows evidence beyond it when warranted.
- A named finding closes when its frozen checklist passes. A different defect
  receives the next unused ID in its severity namespace across the package's
  records (across the cycle's records for a cycle-wide finding) and its own
  reproduction and checklist; it never keeps the old ID open.
- A new re-review finding is a `BLOCK` only when it demonstrates an unmet package
  acceptance requirement, a material regression introduced by the fix, or a
  reproducible security/data-loss risk on a supported path under documented
  preconditions. A scenario that requires violating a mandatory operating
  precondition is normally hardening or residual risk, not a blocker, unless
  the package explicitly promises protection after that violation or the
  precondition cannot realistically be verified or enforced.
- The owner disposition for a finding is one of: `fix`, `reject` with rationale,
  `accept risk`, `defer` to a named package, or `change requirement`. Record the
  exact finding IDs, rationale, and destination in the package and coordinator.
  No agent may infer a disposition from `go`, silence, or package acceptance.
- An unresolved `BLOCK` still prevents commit readiness and dependent work. A
  non-fix owner disposition resolves the workflow decision without rewriting
  immutable review evidence; a `fix` disposition remains unresolved until its
  frozen checklist passes re-review.
- Owner disposition is an escalation, not the first step. A review round is one
  recorded review or re-review. Except for `NOT REPRODUCED`, a finding escalates
  only after **three review rounds** without resolution: the review left it open
  (round 1), the re-review after fix round 1 still left it open or recommended
  another fix (round 2), and the re-review after fix round 2 still leaves it
  open or prescribes another fix (round 3). In its first or second review round,
  an open `BLOCK` or `FIX` routes directly to
  [`prompts/fix-session.md`](prompts/fix-session.md) against its frozen closure
  contract; the review or re-review record, not an inferred owner disposition,
  authorizes each fix round.
- A defect recorded for the first time in a re-review starts in its own first
  review round and routes through the same three-review-round lifecycle; it
  escalates only if its own third review round leaves it unresolved. This is an
  escalation rule, not an automatic pass or a reason to delay investigating a
  related regression. Genuine unresolved risk remains visible.
- A finding the fix session reports as `NOT REPRODUCED` goes straight to owner
  disposition with the exact attempt and observed evidence. The fix session
  does not close or reject it.
- Owner decisions use
  [`prompts/finding-disposition.md`](prompts/finding-disposition.md), which
  records the decision in current-facing package/coordinator documents without
  altering immutable review evidence.
- For review records written before this contract, the frozen checklist is the
  concrete reproduced defect, named vectors, required fix, and evidence stated
  in the accepted review and fix Gate 1. Any ambiguity stops for owner decision.

### Regression families

- Investigate the whole family before recommending another symptom fix when a
  material regression recurs around a shared behavior, evidence implicates more
  than one component, or the owner asks for root cause. A new finding ID never
  restarts that inquiry. Prove a common cause with evidence and separate failures
  with different causes.
- Both implementer and reviewer follow the evidence without a preset scope
  limit: across code, modules, products, workflows, prior phases, settled
  findings, fixtures, and Git history. The exact reproduction, approved edits,
  and planned probes are starting points. Inspection and reproduction elsewhere
  need no extra approval; worktree and [live-site rules](../LIVE-SAFETY.md) still
  apply. Use real production paths and disposable staging as needed.
- Trace from inputs through decisions, text ownership or state changes, to every
  affected consumer. Reproduce material symptoms, compare known-good and failing
  refs where available, and use controls to distinguish competing explanations.
  Follow credible leads until the cause accounts for the reproduced family;
  report unexplained symptoms and the actual evidence gaps. An exact passing
  example or green baseline alone does not establish a root-cause fix.
- Put related IDs, evidence, and recommended investigation in the normal review
  record. Use one ordinary [fix Gate 1](prompts/fix-session.md#gate-1) for the
  behavior to restore, related failures, what must keep working, and the proof.
  One approval can cover a coherent correction across components. Keep each
  finding's frozen checklist and independently review the pushed fix in a
  separate session.

In the [LF02 shared-text handoff](live-fixes/lf02-shared-ownership.md), several
passes independently claimed, removed, or overwrote the same source text.
Resolving ownership before projecting the body into form values addressed the
shared cause. The separate [`BLOCK-11` design review](reviews/lf02-block-11-design-review.md)
added rounds without catching the decisive combined case. Its records remain
history; there is no separate design review, `READY` gate, or draft relay in the
fix protocol.

## Package states

Status values are `not started`, `in progress`, `blocked`, and `done`.

| Phase | ID | Package | Depends on | Status | External gate |
|---|---|---|---|---|---|
| 1 | LF01 | [Parser Robustness (`regressedBug.txt` & Parenthetical Option References)](live-fixes/lf-01-parser-robustness.md) | docs-only cycle setup over `5e39d69` | done — 2026-11-30 re-review 4 of `0a91cfb` returned `PASS WITH ACCEPTED FINDINGS` (`BLOCK-12` closed; `NOTE-5` reconciled); integrated at `f4613b0` | none; parser and real-surface evidence |
| 2 | LF02 | [Passage/Cloze `constant_text` & Deployed Helper Answer Key](live-fixes/lf-02-constant-text-and-helper.md) | LF01 rigorous review settled | done — 2026-12-01 re-review 8 of `67d212b` returned `PASS` (`BLOCK-15`/`BLOCK-16` closed; all LF02 blockers closed); integrated at `fe23734` | disposable SQLite/Chromium staging check (bookmarklet + helper) — passed |
| 3 | LF03 | [Option Math Tool Input, Empty-Hidden Previews & `cbt.php` Option CSS](live-fixes/lf-03-option-math-previews.md) | LF02 rigorous review settled | done — 2026-12-01 re-review of `79cb48a` (published `8b94c76`) returned `PASS WITH ACCEPTED FINDINGS` (`BLOCK-1`, `BLOCK-2`, `FIX-1` closed; non-blocking `NOTE-1` carried); integrated at `8b94c76` (mobile targeting/scroll follow-up moved to `LF04` after owner browser check) | disposable SQLite/Chromium staging check (desktop + 390px) — passed; owner browser check uncovered `LF04` fixes |
| 4 | LF04 | [Math Tool Target Stability, Non-Scrolling Insert & Interactive Target Pills](live-fixes/lf-04-math-tool-targeting.md) | LF03 integrated at `8b94c76` & cycle re-review at `1009533` | done — 2026-12-02 re-review of `bcf4417` (published `b3f5458`) closed `BLOCK-1`/`BLOCK-3`/`BLOCK-4` and passed `BLOCK-2` geometry/assets with no new `BLOCK`/`FIX`, and the owner confirmed the Brave/Android phone check (`?v=1.1.6`/`?v=1.1.4`); integrated at `b3f5458` | disposable SQLite/Chromium staging check (1280/651/650/390) & owner Brave/Android check (`bcf4417`, `?v=1.1.6`/`?v=1.1.4`) — passed (2026-12-02) |

Status lives only in this table; the active map maps phase numbers to these
packages. Update the table and the map in the same package handoff.

The archived cycles are summarized in [`history.md`](history.md). Their maps are
preserved at
[`prompts/cycles/owner-tool-2026-11.md`](prompts/cycles/owner-tool-2026-11.md),
[`prompts/cycles/math-editor-2026-11.md`](prompts/cycles/math-editor-2026-11.md),
[`prompts/cycles/parser-convergence-2026-11.md`](prompts/cycles/parser-convergence-2026-11.md),
and
[`prompts/cycles/live-fixes-2026-12.md`](prompts/cycles/live-fixes-2026-12.md).

## External artifacts

The rows below are archived-cycle and deployment artifacts that still govern
the shipped baseline; they are not new gates for this cycle.

| Artifact | One-line justification |
|---|---|
| Current production `ocr_helper.js` | Defines the live helper behavior restored by ST01 |
| Exact DDL bytes for `questions`, `subjects`, `exam_category` | Supplied 2026-11-03 in `main` commit `002483b` and copied to `owner-tool-integration` |
| `answer_details.php` | Supplied and archived 2026-11-02; integrated in OT04 and independently verified again in OT10 |
| PHP and database versions | Satisfied: PHP 8.3 application target; MySQL 8.0.41 from schema exports |
| [Main-question reader/writer inventory](owner-tool/ot-06-reader-writer-audit.md) | Satisfied 2026-11-05; finds every available affected `cbt.php` read path and linked-question mutation path |

The connection contract is settled by root `db_conn.php` (charset `utf8mb4`,
PDO exceptions, associative fetches, native prepares). Do not request a redacted
or full `cbt_db.php`.

The `exam_category2` → `exam_category` correction is settled. Keep the original
export as evidence and apply the correction only to the working DDL copy.

The supplied SQL exports are archived unchanged at
`archive/sql/2026-11-03-supplied/` with recorded hashes. `exam_category.sql`
still uses `exam_category2`; the original stays unchanged, and only
`deployed/sql/base-schema.working.sql` applies the settled rename.

Secrets, credentials, cookies, and production data are not required.

`answer_details.php` arrived before OT04 handoff. The supplied bytes are archived,
its deployed working copy uses OT04's shared renderer, and OT10 independently
verifies the detail path with the rest of Release A.

## Branch strategy

- `scratch/live-fixes-cycle` is the only integration line for
  `live-fixes-2026-12`. It starts at exact base `5e39d69` (`owner-tool-integration`
  latest commit).
- Implementation runs on one short-lived `scratch/lfNN-*` branch per package
  from the exact reviewed `scratch/live-fixes-cycle` tip, pushed for independent
  review.
- This environment reviews the exact pushed candidate in a clean dedicated
  worktree. Review sessions may write only their record under
  [`reviews/`](reviews/README.md) and never edit product files.
- A review session never commits. Afterward, a separate explicit owner request
  may commit/push only that immutable review record onto the reviewed scratch
  line (package or cycle) so the VM can pull it before a fix or merge.
- After a rigorous review settles, the package may be merged into
  `scratch/live-fixes-cycle` on a separate explicit owner request. Delete the
  phase branch only after the merge is verified and reachable.
- `main`, `owner-tool-integration`, `experiments`, and `experiments-alt` remain
  read-only until the cycle-wide review settles (`LF01`–`LF03` are now
  phase-settled on `scratch/live-fixes-cycle`). Real-branch
  integration and `release-workspace` packaging require separate explicit owner
  authorization.
- `scratch/stimulus-followups` (`f3f5957`) is preserved evidence. The dirty
  `scratch/single-core-port` worktree and its external patch/archive are
  quarantined pre-package exploration. Neither is merged or cherry-picked.
- The deleted OT12 branch remains retired; its reachable history is already in
  the reviewed baseline and its superseded architecture must not return.

## Review checkpoints

| Checkpoint | Scope | Level | Status |
|---|---|---|---|
| phase 1 | LF01 parser robustness (`regressedBug.txt` & `(see C.)` parenthetical references) | rigorous | done — 2026-11-30 re-review 4 of `0a91cfb` returned `PASS WITH ACCEPTED FINDINGS` (`BLOCK-12` closed; `NOTE-5` reconciled); integrated at `f4613b0` |
| phase 2 | LF02 passage/cloze `constant_text` & deployed `ocr_helper.js` answer key + `constant_text` | rigorous | done — 2026-12-01 re-review 8 of `67d212b` returned `PASS` (`BLOCK-15`/`BLOCK-16` closed; all LF02 blockers closed); integrated at `fe23734` |
| phase 3 | LF03 option Math Tool targeting, empty-hidden previews & `cbt.php` option CSS | rigorous | done — 2026-12-01 re-review of `79cb48a` (published `8b94c76`) returned `PASS WITH ACCEPTED FINDINGS` (`BLOCK-1`, `BLOCK-2`, `FIX-1` closed; non-blocking `NOTE-1` carried); integrated at `8b94c76` |
| phase 4 | LF04 Math Tool target stability, non-scrolling insert & interactive target pills | rigorous + owner browser gate | done — 2026-12-02 re-review of `bcf4417` (`b3f5458`) closed `BLOCK-1`/`BLOCK-3`/`BLOCK-4` and passed `BLOCK-2` geometry/assets; owner confirmed Brave/Android phone check (`?v=1.1.6`/`?v=1.1.4`); integrated at `b3f5458` |
| cycle | LF01–LF04 on `scratch/live-fixes-cycle` | rigorous cycle-wide + owner browser gate | done — 2026-12-02 [cycle-wide re-review 2](reviews/live-fixes-2026-12-cycle-re-review-2.md) of `8dddf34` returned `PASS WITH ACCEPTED FINDINGS` (zero new `BLOCK`/`FIX`; `BLOCK-17` rejected under `D-117`; `BLOCK-18` closed; `LF01`–`LF04` `done` + owner Brave/Android gate confirmed; `Cycle NOTE-6` and `LF03 NOTE-1` carried) |
| cycle close | Scratch handoff, residual disposition & archive readiness | Gate 1 and owner `go` | done — Gate 1 and Gate 2 `go` completed against `8dddf34` and [cycle-wide re-review 2](reviews/live-fixes-2026-12-cycle-re-review-2.md); committed at `0e99670` and archived 2026-12-02 to [`prompts/cycles/live-fixes-2026-12.md`](prompts/cycles/live-fixes-2026-12.md) |

## Current path to cycle close

1. **LF01** — `done` (2026-11-30 re-review 4 `PASS WITH ACCEPTED FINDINGS`;
   integrated onto `scratch/live-fixes-cycle` at `f4613b0`): `regressedBug.txt`
   Q8–11 stay in governed stimulus `constantText` and `(see A.)`–`(see D.)`
   references stay inside their stem or option (`src/parser/core.js` `2.5.16`).
2. **LF02** — `done` (2026-12-01 re-review 8 `PASS`; integrated onto
   `scratch/live-fixes-cycle` at `fe23734`; `BLOCK-1`–`BLOCK-16` all closed):
   populates `q.constantText` with passage body only for
   linked comprehension passages and cloze tables in `core.parsePaste`
   (bookmarklet `#constant_text` + `autosave.js` parity), **and** adds Answer Key
   (`ansKey` combined/key-only paste, `#ocr_show`, E/F→D tick, `#ans_clear`
   preserving edits and clearing radios, storage-synced Skip) and
   `#constant_text` fill/clear to manual `ocr_helper.js` (zero `needsImage`
   blocking, dry run, or autosave), with `tests/unit.js`, `tests/ocr-helper.js`,
   `docs/DEPLOYMENT.md`, and the handoff updated. `BLOCK-15` (overlapping ranged
   directive absorbed into the first stimulus) and `BLOCK-16` (passage and
   governed diagram unable to keep both scopes) are closed at the ownership
   layer (`2.5.26` / `2.4.28`).
3. **LF03** — `done` (2026-12-01 re-review `PASS WITH ACCEPTED FINDINGS` on `79cb48a`, published `8b94c76`; integrated onto `scratch/live-fixes-cycle` at `8b94c76`; `BLOCK-1`, `BLOCK-2`, `FIX-1` all closed; non-blocking `NOTE-1` carried): extended `src/math-tool.{js,css}` (`lastFocused` + `syncActiveFromDocument` across `question_text` and `option_a`–`option_d` only, compact `#math_tool_target` pill, `reset`/load selection sync, 500 UTF-8 byte guard on options), added inline Option A–D previews and unilateral empty-hidden hiding across all 6 previews + `#owner_tool_preview_panel` in `src/question-preview.{js,css}`, dispatched `input` on `fillForm`/`clearItemFields` (`ocr_helper.js`, `src/ui/ui.js`, rebuilt `src/bookmarklet.js`), fixed `.option > span` in `deployed/cbt.php`, rotated `?v=` tokens (`math-tool.js?v=1.1.4`) in `deployed/admin_questions.php`, and added the `BLOCK-2` regression in `tests/render-markup.js` plus `BLOCK-1`/`FIX-1` regressions in `tests/math-tool.js`.
4. **LF04** — `done` (2026-12-02 re-review of `bcf4417`, published `b3f5458`, closed `BLOCK-1`/`BLOCK-3`/`BLOCK-4` and passed `BLOCK-2` geometry/assets; owner confirmed Brave/Android phone check on `bcf4417`, `?v=1.1.6` / `?v=1.1.4`; integrated onto `scratch/live-fixes-cycle` at `b3f5458`): focus-only target stability (removing `touchstart`/`mousedown`), `preventScroll: true` insertion/pill focus, preserved `selectionDirection` across pill switches, `≥38px` mobile pill targets (`@media (max-width: 650px)`), interactive `Question | A | B | C | D` target pills (`?v=1.1.6` / `?v=1.1.4`, `D1`), reconciled `docs/DEPLOYMENT.md`, and 37 `tests/math-tool.js` vectors.
5. **Cycle-wide rigorous review** — `done` (2026-12-02 [cycle-wide re-review 2](reviews/live-fixes-2026-12-cycle-re-review-2.md) of `8dddf34` returned `PASS WITH ACCEPTED FINDINGS` across `LF01`–`LF04` with zero new `BLOCK`/`FIX`; prior `LF01`–`LF03` reviews: [original `000a638`](reviews/live-fixes-2026-12-cycle-review.md) + [re-review `1009533`](reviews/live-fixes-2026-12-cycle-re-review.md) closing `BLOCK-18` under `D-117`).
6. **Cycle close** — `done` (2026-12-02, committed at `0e99670`, archived to [`prompts/cycles/live-fixes-2026-12.md`](prompts/cycles/live-fixes-2026-12.md)). Gate 1 and Gate 2 (`go`) completed against `8dddf34` and `live-fixes-2026-12-cycle-re-review-2.md`, superseding prior unpushed close commit `902f3c3`.

## Cycle-close handoff

**2026-12-02 · `live-fixes-2026-12` · committed `0e99670` (archived).** The cycle started from
`owner-tool-integration` `5e39d69`; `LF01`–`LF04` are `done` and integrated at
`f4613b0`, `fe23734`, `8b94c76`, `1009533` (`BLOCK-18` fix), `b3f5458`, and
`8dddf34` (superseding prior unpushed close commit `902f3c3`). The original
cycle-wide review at `000a638` returned `BLOCK`; D-117 rejected `BLOCK-17` and
authorized one `BLOCK-18` attempt, closed at `1009533`. After `LF04` closed
`BLOCK-1`–`BLOCK-4` on `bcf4417` (`b3f5458`) and received the owner's 2026-12-02
Brave/Android confirmation (`?v=1.1.6`/`?v=1.1.4`),
[cycle-wide re-review 2](reviews/live-fixes-2026-12-cycle-re-review-2.md) of
`8dddf34` returned `PASS WITH ACCEPTED FINDINGS` with no new `BLOCK`/`FIX`.
Non-blocking cycle `NOTE-6` (LF02 draft refill) and LF03 `NOTE-1`
(developer-guide lag) remain carried; neither gates close.

Gate 1 on `8dddf34` passed: `87` Node fixtures, `262` unit, `77` helper, `10`
underline, `9` preview, `37` math-tool, `70` render-markup, `10` single-source,
and `extract-bank`/`build.js --check`; PHP `8.5.12` and `8.3.32` `33` renderer,
`8` store, `14` ordering, `7/7` lint, and `cbt-staging` `7/7`; deployment
manifest `20/20`; live-origin caps (`+11 ≤ +20` admin, `+41 ≤ +60` CBT,
`+18 ≤ +30` details, `ocr_helper.js` D-116 exempt); cross-phase disposable
Chromium staging across `1280×800`, `651×844`, `650×844`, and `390×844` plus
the owner's 2026-12-02 Brave/Android confirmation; and migration/rollback SQL
unchanged from `5e39d69`. The cycle-wide re-review 2 and close docs were
committed at `0e99670` on `scratch/live-fixes-cycle`, and the map was archived
on 2026-12-02 to
[`prompts/cycles/live-fixes-2026-12.md`](prompts/cycles/live-fixes-2026-12.md).
No push, real-branch merge, package, deploy, or live action was performed.

The next owner decisions are committing this archive update, publishing
`scratch/live-fixes-cycle`, real-branch integration (`owner-tool-integration` /
`main`), `release-workspace` packaging, and deployment after separate explicit
requests.

**2026-11-28 · `parser-convergence-2026-11` · committed `a17e767` (archived).**
The reviewed `scratch/parser-convergence-cycle` tip `161e774` and close commit
`a17e767` are pushed on `scratch/parser-convergence-cycle` and fast-forwarded
into `owner-tool-integration` (`main` stays at `94a7593`). PC01–PC03, PC07, and
PC08 are done. The owner-approved PC07 scope superseded PC04–PC06 and closed the
carried findings. Cycle re-review 4 passed `b4aa9c6` (published at `ee3aafa`),
and the independent Phase 8 re-review closed `BLOCK-45` on the comparator
retirement diff. No required finding is open for the approved close scope.

- **PC07 owner check & next-cycle bug deferral:** the owner confirmed installing
  the chosen stimulus bookmarklet and checking ordinary MCQ saves and image
  saves. That confirmation clears the
  [owner gate](parser-convergence/pc-07-stimulus-first.md#cycle-close-device-acceptance).
  The retained `src/bookmarklet.js` is byte-identical at `ee3aafa` and
  `161e774`. A newly observed `regressedBug.txt` Q8–11 regression (`I. HIV/AIDS`
  placed in `sectionInstruction` instead of `constantText`) is deferred to the
  next cycle (raw file saved outside the repo at `$HOME/tmp/regressedBug.txt`).
- **PC03 `BLOCK-3` residual — owner decision: defer.** The reviewed fix restores
  the real A boundary; the `(see C.)` mention still splits the option text. The
  owner deferred that exact remaining case to **Parenthetical option
  references** in the next parser cycle. PC03 stays review-settled; the split
  values remained incorrect and did not block that close. **Resolved by `LF01`
  (2026-11-29):** the reference now stays inside its option and the real A–D
  boundaries win (D-115).
  See the [exact probe and follow-up](parser-convergence/pc-03-spaced-initialisms.md#cycle-close-disposition).
- **Verification:** Gate 1 passed 86 parser fixtures (zero failures or pending),
  214 unit, 46 helper, 10 single-source, all other Node baselines, the seven
  bank hashes and the read-only build check. PHP 8.3.32 and 8.5.12 both passed
  33 renderer, 8 store, 14 ordering and 7/7 lint checks. The Phase 8 review
  records the 7/7 disposable HTTP staging run. All 20 deployment manifest rows
  match the checked files, with core `2.5.11` before helper `2.4.14`; live-origin
  file additions stay within the cap. SQL operations are unchanged from the
  cycle base. The comparator rollback is `ee3aafa:src/bookmarklets/key/bookmarklet.js`.

The approved documentation scope on `scratch/parser-convergence-cycle` is:
`AGENTS.md`, `README.md`, `docs/STATUS.md`, `docs/plan/README.md`,
`docs/plan/history.md`, `docs/plan/prompts/phase-map.md`,
`docs/plan/parser-convergence/pc-03-spaced-initialisms.md`,
`docs/plan/parser-convergence/pc-07-stimulus-first.md`, and
`docs/plan/parser-convergence/pc-08-key-comparator-retirement.md`.

The next decision is the local documentation commit. Publishing the scratch
line, integrating into a real branch, and archiving the active map are separate
owner decisions.

## Archived `math-editor-2026-11` close path

1. **ST01** — done and review-settled: reset, Constant Text, underline,
   CBT/detail display, archive, D-91 replacement, docs, and handoff. The third
   closure-focused re-review passed and closed `FIX-1`; `FIX-2` remains closed.
2. **ME01 Gate 1** — done: post-ST01 baseline verified and
   `admin_questions.php` re-measured at +87, expected +89.
3. **ME01** — implemented and review-settled at +89 live-origin additions;
   `FIX-1` (stale counter after OCR fill/reset) and both notes were closed by
   the 2026-11-15 re-review.
4. **ME02** — done: release artifacts, rigorous review, corrected staging
   viewport, and owner-accepted Brave/Android recheck are recorded.
5. **EL01 implementation** — complete: exact-name operations, focused
   post-selection grouping, 11 module/wiring checks, 6 HTTP staging checks, and
   full baseline pass.
6. **EL01 MySQL gate** — satisfied 2026-11-17: the real `03`/`04` operation
   harness passed all 8 checks on isolated Oracle MySQL Community Server 8.0.41
   ARM64. The earlier MariaDB 13.0.2 run was preliminary only.
7. **EL01 holistic rigorous review** — done 2026-11-17 via
   [`prompts/review-session.md`](prompts/review-session.md):
   `PASS WITH ACCEPTED FINDINGS`; `NOTE-1`–`NOTE-4` corrected. No fix or
   re-review round is required.
8. **Cycle close** — complete 2026-11-17 via
   [`prompts/cycle-close.md`](prompts/cycle-close.md). The phase-4 boundary is
   committed at `e08b922` and the cycle-close docs at `0410ecb`; the optional
   `main` fast-forward and archiving remain separate explicit owner decisions.
9. **Phase 5 (MS01)** — reopened by the owner on 2026-11-17: visual math shapes
   and palette cleanup. Implemented at base `0410ecb` with all package
   acceptance green (Node 60/163/11/10/5/25/67, PHP 32/8/11, lint PASS, caps
   +89/+74/+21/+20); the rigorous phase-5 review then recorded `PASS WITH
   ACCEPTED FINDINGS` and its `FIX-1` (cache keys for the changed shared assets)
   was fixed and closed by re-review. Boundary `c6a81fb` was committed/pushed.
10. **MS01 owner-visual correction (D-103)** — the owner reported that the old
    bare `√` operator duplicated the visual Root editor and that the radical
    vinculum did not meet the glyph. The follow-up removes the old operator,
    overlaps/scales the radical bar on all three surfaces, rotates only the two
    changed admin asset keys, and adds regression evidence. The focused review
    passed and the owner accepted the desktop/Brave recheck on 2026-11-17.
11. **MS01 owner-preview correction (D-104)** — the owner requested that the
    Constant Text preview match the input's default 150px height and scroll long
    passages. The follow-up constrains only that preview, rotates its stylesheet
    key to `1.1.2`, and adds a failing-first CSS regression. The focused review's
    regression-strength note is corrected, and the owner accepted the visual
    recheck with D-103.
12. **Main-release boundary (RM01)** — closed 2026-11-23. The 2026-11-21
    review and the 2026-11-22 re-reviews recorded blockers; the owner chose
    `fix` for `BLOCK-4`/`BLOCK-5`/`BLOCK-6`, `BLOCK-10`, and then `BLOCK-1`, and
    each fix is implemented and closed by re-review (re-review 2, re-review 5,
    and re-review 6 respectively). Re-review 6 reviewed exact merge target
    `ea872d0` — the `--no-ff` merge of current `origin/main` (`4d68b28`) into the
    re-review 5 candidate `3608229` — and returned `PASS WITH ACCEPTED FINDINGS`
    with no blocker. The reviewed release boundary is committed on
    `owner-tool-integration` and `main` is fast-forwarded to it; no further
    review round is required.

Current workflow stop: the cycle work is done and review-settled. Its D-103/D-104
corrections are committed at `120a5db`, the owner's palette request is
implemented as the D-105 restoration and committed at `23a406c`, and the docs
reconciliation is `596fb31`. The cycle-wide rigorous review is recorded at
[`reviews/math-editor-2026-11-cycle-review.md`](reviews/math-editor-2026-11-cycle-review.md):
`PASS WITH ACCEPTED FINDINGS`, no `BLOCK`/`FIX`, `NOTE-9`–`NOTE-12`, of which
`NOTE-10` and `NOTE-11` are corrected. The owner accepted the desktop and
Brave/Android check for the D-105 drawer on 2026-11-18, so every cycle
acceptance row and external gate is satisfied. Only accepted residual risk
remains: `NOTE-9` (root `ocr_helper.js` is untokened, so the D-91 grammar depends
on the documented deploy-time cache purge) and `NOTE-12`'s optional labelling of
the drawer region.

The RM01 main release is now review-settled: re-review 5 closed `BLOCK-10`,
re-review 6 closed `BLOCK-1` on exact target `ea872d0`, and all earlier blockers
are closed or withdrawn. `NOTE-15` (stale current-facing workflow and
remote-state text) is non-blocking and corrected in this closure session. The
authenticated remote `owner-tool-integration` ref is `140b021`, the one docs-only
child of `ea872d0`; this session does not infer separate authorization for that
earlier remote update and does not push. The reviewed release boundary is
committed on `owner-tool-integration` and `main` is fast-forwarded to it without
a history rewrite. Deployment, the owner's browser re-paste, and every live save
remain external and unauthorized. D-106 and D-108 are direct owner requests
carried by this line; deploying them remains a separate explicit owner action.

## Session protocol

1. Execute one package per session using
   [`prompts/phase-session.md`](prompts/phase-session.md).
2. Gate 1 is read-only. Resolve status, dependencies, external gates, review
   state, worktree scope, baseline evidence, and the externalize-first plan, then
   wait for explicit `go`.
3. A `blocked` package stops at Gate 1. Do not skip to dependent product work.
4. After `go`, execute only that package and do not preview/start the next one.
5. Add failing evidence before behavior changes where the package requires it.
6. Run every acceptance check. Never mark a package done on partial evidence.
7. Update this table, the active map, current status, package handoff, and
   history where required. Include the externalize-first handoff measurements.
8. Stop after the handoff with `Commit: deferred` and the required exact next
   command.
9. Commit only when the user explicitly asks. Never amend, rebase, force-push,
   or bundle unrelated changes.

## Response contract

Every workflow gate, early stop, handoff, review, fix, and cycle-close response
must end with exactly one final line in this form:

```text
NEXT COMMAND: <exact copy-paste command>
```

Nothing may follow that line. The command must be directly copy-pasteable
into the agent chat (for example `@docs/plan/prompts/phase-session.md phase 1`,
`@docs/plan/prompts/review-session.md review phase 1`, or
`@docs/plan/prompts/fix-session.md ...`), not prose or a description (note
any required branch/worktree/ref in the response body above it, or as an
argument only when the prompt takes one). Use
`NEXT COMMAND: NONE - <reason>` only when no safe command exists.

## Definition of done

Every package must satisfy all applicable items:

- dependencies and external gates are verified from files/evidence;
- every acceptance row maps to a test, probe, or explicit recorded gap;
- source-backed expectations were not generated from parser output;
- no unrelated or user-owned worktree change was reverted or bundled;
- current-facing docs match implemented behavior;
- package status and active-map status agree;
- the externalize-first Gate 1 plan and handoff measurements are complete, every
  production file is within its limit or has the exact Gate 1 owner approval,
  and each focused module has a verified deployment path;
- tests claimed as executable evidence run the real production modules and
  paths rather than copied SQL, control flow, or behavior;
- handoff records exact files, commands/results, hashes, open questions, review
  status, and deferred commit state;
- required PHP/browser/staging checks are not replaced with assumptions;
- whenever any UI or UX behavior is added or changed in a phase or cycle, the owner has checked and confirmed it themselves in a real browser before the phase/cycle passes review, is marked `done`, or closes (agent or headless Chromium checks do not satisfy or waive this owner gate);
- no orphan fixture or failing baseline remains;
- the handoff response ends with the response contract's exact
  `NEXT COMMAND:` line.

## Baseline commands

Node baseline (required for every package):

```sh
node tests/runner.js
node tests/unit.js
node tests/ocr-helper.js
node tests/underline-toolbar.js
node tests/question-preview.js
node tests/math-tool.js
node tests/render-markup.js
node tools/extract-bank.js --check
```

PHP baseline (required when the package modifies PHP logic/markup or `deployed/*.php` behavior, and at cycle review; for JS/parser-only packages in a Node-only sandbox, run when `php` is available or record `not run — no php binary`):

```sh
php tests/php-render.php
php tests/admin-question-store.php
php tests/cbt-question-order.php
```

OT05–OT12 context tests and tools are archived under `archive/owner-tool-2026-11/`.
The production context migration was never executed; ST01 uses a disposable
database and the root `ocr_helper.js`.

## Branch and worktree safety

- Implementation starts from the exact reviewed scratch-cycle / package base
  commit on the package's `scratch/lfNN-*` branch (or a sandbox-provisioned
  session branch checked out from that exact commit). Do not implement directly
  on `scratch/live-fixes-cycle` or any protected real branch.
- Review uses a separate clean worktree checked out at the exact pushed
  candidate commit/ref. It may write only the review record and must not repair
  findings.
- Preserve `scratch/stimulus-followups` and the quarantined
  `scratch/single-core-port` worktree. Do not merge, cherry-pick, reset, or clean
  either; revalidate raw evidence in the active package instead.
- Never reset, clean, stash, switch, or rewrite a worktree with unexpected user
  changes. Preserve them unless they directly block the package; then stop and
  ask.
- Live writes require explicit per-action approval. Destructive production
  cleanup is owner-only.

## Completed historical track

P01-P09 are done and retained under `docs/plan/01-*.md` through `09-*.md`.
They are evidence/history, not phases in the active owner-tool cycle. Their
summary and final counts live in [`history.md`](history.md).

## Cycle close

Follow the [current path to cycle close](#current-path-to-cycle-close) for the
active cycle. Use [`prompts/cycle-close.md`](prompts/cycle-close.md) only once all
mapped packages and the rigorous cycle-wide review are settled. Cycle close
executes no package, commits only with explicit authorization, and leaves the
cycle active until the owner separately confirms archival.
