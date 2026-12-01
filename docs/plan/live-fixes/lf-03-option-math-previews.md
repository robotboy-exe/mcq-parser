# LF03 — Option Math Tool Input, Empty-Hidden Previews & `cbt.php` Option CSS

- **Status:** `done` — integrated into `scratch/live-fixes-cycle` at `8b94c76` (2026-12-01 [re-review](../reviews/live-fixes-2026-12-phase-3-re-review.md) of `79cb48a` returned `PASS WITH ACCEPTED FINDINGS`, closing `BLOCK-1`, `BLOCK-2`, and `FIX-1`; pre-existing developer-guide `NOTE-1` remains non-blocking)
- **Cycle:** `live-fixes-2026-12` (Phase 3)
- **Package base:** `0d79110` (`scratch/live-fixes-cycle` tip after `LF02` integration)
- **Implementation branch:** short-lived `scratch/lf03-option-math-previews`
- **Depends on:** `LF02` done and rigorous review settled
- **Blocks:** cycle-wide rigorous review and cycle close
- **Review level:** rigorous
- **External gate:** disposable SQLite/Chromium staging check (desktop + 390px mobile viewport) of `admin_questions.php` and `cbt.php`
- **Intent:** [`../../../INTENT.md`](../../../INTENT.md)

## Goal

Enable authoring and previewing Math Tool inputs across Options A–D on `admin_questions.php` (while hiding all empty previews), and fix `deployed/cbt.php` option CSS so math shapes inside options render cleanly for candidates.

## Scope

- **`src/math-tool.js` & `src/math-tool.css` (simple single-toolbar `lastFocused` targeting):**
  - Keep one Math Tool toolbar above `#question_text` and track `lastFocused` across `#question_text` and `#option_a`–`#option_d` **only** (mirroring `src/underline-toolbar.js`'s focus pattern, while explicitly **excluding** `#constant_text`).
  - Clicking an operator, shape (`Insert` in fraction/exponent/subscript/root/2×2 matrix), or `More symbols` drawer character inserts at the active target field's selection/caret and dispatches an `input` event so the active field's preview refreshes immediately.
  - Add a compact, unobtrusive active-target indicator (e.g., inside the toolbar row without adding vertical clutter on mobile).
  - Keep `#question_text`'s advisory 60,000-byte counter intact; respect option inputs' `maxlength="500"` cleanly.
- **`src/question-preview.js` & `src/question-preview.css` (inline option previews + hide all empty previews):**
  - Add a compact inline preview container directly below each `#option_a`–`#option_d` input inside its `.admin-field`, rendered through `window.CBTText.render`.
  - Unilaterally hide **every** preview when its respective field is empty (`value.trim() === ''`): `#constant_text` preview, `#question_text` preview, `#owner_tool_preview_panel` itself when both `constant_text` and `question_text` are empty, and each Option A–D preview independently when that option input is empty.
  - Refresh all previews on `input`, `change`, `reset`, and OCR helper / bookmarklet load/navigation/clear actions (including programmatic `fillForm` updates).
- **`deployed/cbt.php` (option math rendering CSS fix):**
  - Fix `.option span { line-height: 1.45; }` (`deployed/cbt.php:393`) overriding `.cbt-sqrt-sign`, `.cbt-sqrt-body`, and `.cbt-matrix-bracket` inside `.option` (e.g., target `.option > span { line-height: 1.45; }`) so all six exact markers (`<u>`, `<frac>`, `<sup>`, `<sub>`, `<sqrt>`, `<matrix>`) render cleanly inside CBT options and result table cells.
  - Keep `deployed/cbt.php` and `deployed/answer_details.php` math shape rules aligned.
- **Tokens & live-origin caps:**
  - Rotate `?v=` tokens in `deployed/admin_questions.php` for modified scripts/stylesheets (`src/math-tool.js`, `src/math-tool.css`, `src/question-preview.js`, `src/question-preview.css`), reconcile `docs/DEPLOYMENT.md`, and verify net line growth against the frozen `archive/live-sources/` snapshots stays within cap (`deployed/admin_questions.php` `+11` net ≤ `+20` net; `deployed/cbt.php` `+41` net ≤ `+60` net).
- **Tests:**
  - Update `tests/math-tool.js`, `tests/question-preview.js`, and `tests/render-markup.js` (and `php tests/php-render.php` if shared rendering assertions apply) to verify option targeting, active-target indicator, `#constant_text` exclusion, empty-hidden preview state across all 6 previewed fields, and `cbt.php` option CSS parity.

## Non-goals

- `src/math-tool.js` must **not** target `#constant_text`.
- Leave `src/underline-toolbar.js` untouched (it already targets `constant_text`, `question_text`, and `option_a`–`option_d`).
- Keep the 500-character option limit, 60,000-byte question/constant limit, and the admin "Recent Questions" plain-text table (`cbt_strip_formatting`) unchanged.
- No `release-workspace` packaging, deployment, live write, or `main` merge without separate owner approval.

## Acceptance

| Check | Expected |
|---|---|
| Math Tool option insertion | Operators, shape editors, and drawer symbols insert into whichever of `#question_text` or `#option_a`–`#option_d` was last focused, update the active-target indicator cleanly on desktop and 390px mobile, and never target `#constant_text` |
| Inline option previews | Each non-empty `option_a`–`option_d` renders its math/underline preview directly below its input via `window.CBTText.render` |
| Empty previews hidden | All 6 previewed fields (`constant_text`, `question_text`, `option_a`–`option_d`) and `#owner_tool_preview_panel` when empty hide their previews when their respective field is empty, and reveal immediately on input/load |
| `cbt.php` option rendering | Math shapes (`<frac>`, `<sup>`, `<sub>`, `<sqrt>`, `<matrix>`, `<u>`) inside `.option-text` and result cells render without `.option span` line-height distortion; vinculum and fraction bar geometry remain intact |
| Staging / browser check | Disposable SQLite/Chromium check (desktop + 390px mobile) confirms authoring math into options on `admin_questions.php`, empty-hidden toggle, saving/loading into `cbt.php`, and clean visual rendering in `cbt.php` options |
| Baseline & live-origin cap | Full Node and PHP baseline (`tests/math-tool.js`, `tests/question-preview.js`, `tests/render-markup.js`, `php tests/php-render.php`, `php tests/admin-question-store.php`, `php tests/cbt-question-order.php`, `php -l deployed/*.php`) passes; live-origin caps verified/approved at Gate 1 |
| Safety | Work happens on `scratch/lf03-option-math-previews` (or a sandbox-provisioned branch from that exact commit); no deploy, live action, or real-branch edit |

## Handoff

**2026-12-01 · implemented on `scratch/lf03-option-math-previews` (package base `0d79110`).**

- **Summary of changes:**
  - `src/math-tool.js` & `src/math-tool.css`: tracked `lastFocused` (plus `syncActiveFromDocument()` for headless/unfocused `.focus()` calls) across `#question_text` and `#option_a`–`#option_d` only (explicitly excluding `#constant_text`), added compact `#math_tool_target` indicator pill (`Target: Question` / `Target: Option A`–`D`) and `data-math-target` inside `#math_tool_toolbar`, preserved `#question_text`'s 60,000-byte advisory counter, and enforced `maxlength="500"` cleanly on option inputs before insertion so markers are never truncated.
  - `src/question-preview.js` & `src/question-preview.css`: mounted compact inline `#owner_tool_option_a_preview`–`#owner_tool_option_d_preview` directly below each option input inside `.admin-field` rendered via `window.CBTText.render`, hid all 6 empty previews (`trim() === ''`) and `#owner_tool_preview_panel` when both `constant_text` and `question_text` are empty, and refreshed on `input`, `change`, `reset`, and helper/bookmarklet actions (delegated click handler + `notifyInput` in `ocr_helper.js` and `src/ui/ui.js`).
  - `deployed/cbt.php`: changed `.option span { line-height: 1.45; }` to `.option > span { line-height: 1.45; }` so `.cbt-frac`, `.cbt-sqrt-sign`, `.cbt-sqrt-body`, and `.cbt-matrix-bracket` render cleanly inside `.option-text` and `#resultDetails` without line-height distortion; `deployed/answer_details.php` verified in parity (0 changes needed).
  - `deployed/admin_questions.php` & `docs/DEPLOYMENT.md`: rotated asset tokens to `src/question-preview.css?v=1.1.4`, `src/math-tool.css?v=1.1.2`, `ocr_helper.js?v=2.4.29`, `src/question-preview.js?v=1.1.1`, `src/math-tool.js?v=1.1.3`; reconciled all 20 manifest rows.
- **Externalize-first measurements (from package base `0d79110`):**
  - `src/math-tool.js`: `+136/−23` | final `773` L / `25,382` B | LF SHA-256 `c0ecf2fea9dc5d5ef8a4bf0f74fc7807ed31c6b3c9dcfd94253c23745d8230f0` | deploys to `src/math-tool.js` | tested by `tests/math-tool.js` (28 vectors) + Chromium staging
  - `src/math-tool.css`: `+11/−0` | final `266` L / `4,308` B | LF SHA-256 `2e50b9879db713198469f7a325efc991ef1dfbeb45a4e7e188892e8d675c4435` | deploys to `src/math-tool.css` | tested by `tests/math-tool.js` + Chromium staging (1280px & 390px)
  - `src/question-preview.js`: `+55/−5` | final `154` L / `5,964` B | LF SHA-256 `b8e26e14e6f499bbd4461ee187a77ff44ba92ea87d5e0299280bef71f7eddd9e` | deploys to `src/question-preview.js` | tested by `tests/question-preview.js` (9 vectors) + Chromium staging
  - `src/question-preview.css`: `+14/−0` | final `131` L / `2,325` B | LF SHA-256 `4bee474975ac17f33422de305cc1891ec0e779490dea782edd66602657da7fc2` | deploys to `src/question-preview.css` | tested by `tests/question-preview.js` + Chromium staging
  - `ocr_helper.js`: `+7/−0` from base (cumulative `+217/−46` vs `archive/live-sources/ocr_helper-2026-11-01.js`, exempt per `D-116`) | final `294` L / `10,733` B | LF SHA-256 `ace6d81f592df7196647044bc95ccb3ed7f0e7d95ae328a4cc902fe7f983b7ee` | deploys to `ocr_helper.js` | tested by `tests/ocr-helper.js` (76 vectors) + Chromium staging
  - `src/ui/ui.js`: `+7/−0` | final `1,379` L / `58,727` B | LF SHA-256 `2ecd71547b27ea07ce4ab0b7ca79f7ca9e13ad434010d5f34afabcb17957fa01` | builds into `src/bookmarklet.js` | tested by `tests/unit.js` (260 checks) + `tests/single-source.js` (10 checks)
  - `deployed/admin_questions.php`: `+5/−5` from base (cumulative `+99/−88` = `+11` net ≤ `+20` cap vs `archive/live-sources/admin_questions-2026-10-31.php`) | final `1,057` L / `62,993` B | LF SHA-256 `b5e453283169b0bb07f79a49415d7b40064004d8943145e17d93c862f921f69d` | deploys to `admin_questions.php` | tested by `tests/math-tool.js`, `php -l`, Chromium staging
  - `deployed/cbt.php`: `+1/−1` from base (cumulative `+79/−38` = `+41` net ≤ `+60` cap vs `archive/live-sources/cbt-2026-10-31.php`) | final `1,085` L / `47,095` B | LF SHA-256 `db6e3309120fc7768236148071361785847fbfa489ee6f0a5ab5529f070b78ff` | deploys to `cbt.php` | tested by `tests/math-tool.js`, `php tests/cbt-question-order.php`, `php -l`, Chromium staging
  - Excluded artifacts: `src/bookmarklet.js` (1 L / `200,042` B, LF SHA-256 `d5aa44a3c27ba360fc71a718f9d1dbf80d7c991bdc0006ceb726b0291a976bce`), `tests/math-tool.js`, `tests/question-preview.js`, `docs/DEPLOYMENT.md`, `docs/STATUS.md`, `docs/plan/*`.
- **Tests & staging:**
  - Failing-first before edits: `node tests/math-tool.js` exited 1 at line 684; `node tests/question-preview.js` exited 1 at line 331.
  - Passing after final edit: `tests/runner.js` 87/87 PASS, `tests/unit.js` 260 PASS, `tests/ocr-helper.js` 76 PASS, `tests/underline-toolbar.js` 10 PASS, `tests/question-preview.js` 9 PASS, `tests/math-tool.js` 28 PASS, `tests/render-markup.js` 69 PASS, `tests/single-source.js` 10 PASS, `tools/extract-bank.js --check` OK, `build.js --check` + `vm.Script` OK; PHP 8.5.12 `tests/php-render.php` 33 PASS, `tests/admin-question-store.php` 8 PASS, `tests/cbt-question-order.php` 14 PASS, `php -l deployed/*.php` 7/7 clean.
  - Disposable SQLite/Chromium staging (`1280x800` desktop + `390x844` mobile): confirmed empty-hidden previews, math insertion across `#option_a`–`#option_d`, `#constant_text` exclusion, helper `ocr_load` preview rendering, native form save, and `cbt.php` computed `.option > span` (`23.2px`) vs `.cbt-frac` (`16.8px`), `.cbt-sqrt-sign` (`19.32px`), `.cbt-sqrt-body` (`19.2px`), `.cbt-matrix-bracket` (`30.24px`) plus `#resultDetails` rendering with zero horizontal overflow.
- **Open questions / review status:** Independent rigorous review of `LF03` ([`live-fixes-2026-12-phase-3.md`](../reviews/live-fixes-2026-12-phase-3.md)) recorded `BLOCK-1`, `BLOCK-2`, `FIX-1`, and non-blocking `NOTE-1`; fixed in the session below and pending independent re-review.
- **Commit:** deferred (not committed or pushed; no live writes).

### Phase 3 Fix Note (`BLOCK-1`, `BLOCK-2`, `FIX-1`; `D1` approved)

**2026-12-01 · `go, approve D1` · target `75a7e6a` (reviewed `2c9df67` + [`live-fixes-2026-12-phase-3.md`](../reviews/live-fixes-2026-12-phase-3.md)).**

- **Failing-first reproductions on unfixed candidate (`75a7e6a`):**
  - `BLOCK-1`: `node tests/math-tool.js` exited `1` at line `815` (`AssertionError: '<×u>keep</u>' !== '<u>keep</u>×'`). Real Chromium + disposable SQLite staging (`1280×800` & `390×844`) on the rejected-native-save → bookmarklet repair/save → `form.reset()` path showed `aVal: "<u>keep</u>"`, `aStart: 11`, `target: "Target: Option A"` after reset, then clicking `×` without refocusing yielded `aVal: "<×u>keep</u>"`, `aStart: 2`, `previewHtml: "&lt;×u&gt;keep&lt;/u&gt;"`, `uCount: 0`.
  - `BLOCK-2`: `git diff --exit-code 0d79110 HEAD -- tests/render-markup.js` was empty (`tests/render-markup.js` ran 69 checks with zero LF03 `.option > span > .option-text` / `#resultDetails` / CSS cascade coverage). Adding the regression also showed the old broad `.option span` control failing `assertOptionAndResultShapes` with `AssertionError: ... line-height`.
  - `FIX-1`: Node probe on `src/math-tool.js` (`'x'.repeat(499)` + `×`) exited `1` (`500 !== 499`, `bytes=501`). Real Chromium + disposable SQLite staging at `390×844` accepted `'x'.repeat(499)` + `End` + `×` (`len: 500`, `bytes: 501`, `caret: [500, 500]`, `previewLen: 500`, `valid: true`) and native POST rejected with `"Each answer option must be 500 characters or fewer."`.
- **Closure mapping:**
  - `BLOCK-1`: `src/math-tool.js` (`handleFormReset`, `flushPendingReset`, `rememberAllSelections`, and `refreshAfterPageChange` + `syncActiveFromDocument`) now syncs remembered selections for `#question_text` and `#option_a`–`#option_d` after native `reset` (ignoring cancelled resets with `defaultPrevented`) and on `ocr_load`/`ocr_skip`, plus flushes pending reset sync before toolbar reads if an insertion arrives before `setTimeout(..., 0)` drains. Passing evidence: `tests/math-tool.js` (`LF03 BLOCK-1`) and real Chromium staging at `1280×800` & `390×844` (`aVal === "<u>keep</u>×"`, `FormData` agrees, `aStart === 12`, `aEnd === 12`, `target === "Target: Option A"`, `uCount === 1`, `previewHtml === "<u>keep</u>×"`, zero POSTs, other fields untouched; no-reset `leftDROPright` control → `left×right`; `#constant_text` exclusion → `left×±right` with `#constant_text` untouched).
  - `BLOCK-2`: `tests/render-markup.js` adds `LF03 BLOCK-2: cbt.php option and result paths render all six markers and preserve shape CSS over .option span`, running real `src/owner-tool/render.js` on `.option > span > .option-text` and `#resultDetails` cells with `<u>basis</u> <frac>12345/7</frac> <sqrt>2x+1</sqrt> <matrix>1|2|3|4</matrix> x<sup>2</sup> y<sub>i</sub>`, verifying production `deployed/cbt.php` wiring, CSS selector/specificity cascade (`1.45` on `.option > span`, `1.05` on `.cbt-frac`/`.cbt-frac-den`/`.cbt-sqrt-sign`, `1.2` on `.cbt-sqrt-body`, `.9` on `.cbt-matrix-bracket`), failing `.option span` control (`assert.throws`), and 12-rule shape CSS parity across `deployed/cbt.php`, `deployed/answer_details.php`, and `src/question-preview.css`. Corroborated by real Chromium staging geometry on `deployed/cbt.php` at `1280×800` and `390×844` (`optionSpan: 23.2`, `frac: 16.8`, `sqrtSign: 19.32`, `sqrtBody: 19.2`, `matrixBracket: 30.24`, `numWidth = denWidth = 57.9375`, `denBorderTop: "1px"`, `sqrtOverlapPx: 0.796875`, `uCount: 1`, `overflowX: 0`, and `#resultDetails` rendering all markers).
  - `FIX-1`: `src/math-tool.js` (`insertCharacter`) checks `result.value.length > maxLen || utf8ByteLength(result.value) > maxLen` before mutating focus, selection, or DOM. Passing evidence: `tests/math-tool.js` (`LF03 FIX-1`) and real Chromium staging at `390×844` and `1280×800`: `'x'.repeat(499)` + `End` + `×` refuses atomically (`len: 499`, `bytes: 499`, `caret: [499, 499]`, `previewLen: 499`, zero POSTs); 500-char ASCII fraction replacement (`'x'.repeat(484) + 'REPLACE_SIXTEEN_'` → `<frac>1/2</frac>`) inserts at exact `500` chars / `500` bytes; `'x'.repeat(498)` + `End` + `×` inserts at `499` chars / `500` bytes and saves via native POST (`Question saved successfully (Question ID: 104)`/`105`, advancing helper to Q2).
  - `D1` (approved): `deployed/admin_questions.php` rotates `src/math-tool.js?v=1.1.3` → `src/math-tool.js?v=1.1.4`, `tests/math-tool.js` updates its `?v=1.1.4` token check and forbids `?v=1.1.3`, and `docs/DEPLOYMENT.md` reconciles 20/20 (`1.1.4`). Real Chromium staging verified requests for `src/math-tool.js?v=1.1.4` only.
  - Non-blocking `NOTE-1` ([`DEVELOPER-GUIDE.md`](../../DEVELOPER-GUIDE.md)) was outside the requested IDs and remains untouched.
- **Cumulative externalize-first measurements (from original package base `0d79110`):**
  - `src/math-tool.js`: `+175/−26` from base (fix round `+40/−4`) | final `809` L / `26,366` B | SHA-256 `146af710b9e8998a43ca2ebccfda15d3002ae06d50a25b518bb62810d1540b6b` | toolbar/editors/targeting/option-byte-guard/`#question_text` counter | deploys to `src/math-tool.js` (`?v=1.1.4`) | tested by `tests/math-tool.js` (30 checks) + Chromium staging (`1280×800` & `390×844`)
  - `deployed/admin_questions.php`: `+5/−5` from base (fix round `+1/−1`; live-origin `+99/−88` = `+11` net ≤ `+20` cap vs `archive/live-sources/admin_questions-2026-10-31.php`) | final `1,057` L / `62,993` B | SHA-256 `c7d05184c527aa521c2d9d1446b3a31dbb7c151687c1e87e7835906802b279e1` | site-root PHP admin entry point (asset cache tokens only) | deploys to `admin_questions.php` | tested by `tests/math-tool.js`, `php -l`, Chromium staging
  - Unchanged LF03 production files from `75a7e6a` (`+0/−0` in fix round; cumulative from `0d79110`): `src/math-tool.css` (`+11/−0`, `266` L / `4,308` B, `2e50b987…`), `src/question-preview.js` (`+55/−5`, `154` L / `5,964` B, `b8e26e14…`), `src/question-preview.css` (`+14/−0`, `131` L / `2,325` B, `4bee4749…`), `ocr_helper.js` (`+7/−0` from base; cumulative `+217/−46` vs `archive/live-sources/ocr_helper-2026-11-01.js`, `D-116` exempt; `294` L / `10,733` B, `ace6d81f…`), `src/ui/ui.js` (`+7/−0`, `1,379` L / `58,727` B, `2ecd7154…`), `deployed/cbt.php` (`+1/−1` from base; cumulative `+79/−38` = `+41` net ≤ `+60` cap vs `archive/live-sources/cbt-2026-10-31.php`; `1,085` L / `47,095` B, `db6e3309…`).
  - Excluded artifacts: `src/bookmarklet.js` (`1` L / `200,042` B, `d5aa44a3…`, unchanged in fix round; `build.js --check` OK), `tests/math-tool.js` (`+242/−6` from base, `894` L / `39,754` B, `2e9cc666…`), `tests/render-markup.js` (`+234/−0` from base, `337` L / `13,441` B, `1f16a65f…`), `tests/question-preview.js` (`+98/−1` from base, `397` L / `15,549` B, `41d5b21c…`), `docs/DEPLOYMENT.md`, `docs/STATUS.md`, `docs/plan/*`.
- **Full baseline after final edits:** `tests/runner.js` 87/87 PASS (0 FAIL, 0 PENDING), `tests/unit.js` 260 PASS, `tests/ocr-helper.js` 76 PASS, `tests/underline-toolbar.js` 10 PASS, `tests/question-preview.js` 9 PASS, `tests/math-tool.js` 30 PASS, `tests/render-markup.js` 70 PASS, `tests/single-source.js` 10 PASS, `tools/extract-bank.js --check` OK, `build.js --check` OK; PHP `8.5.12` and `8.3.32` (`tests/php-render.php` 33 PASS, `tests/admin-question-store.php` 8 PASS, `tests/cbt-question-order.php` 14 PASS, `php -l deployed/*.php` 7/7 clean).
- **Commit:** deferred (not committed or pushed; no live writes; independent re-review required).

**Settlement & integration (2026-12-01).** [Phase-3 re-review](../reviews/live-fixes-2026-12-phase-3-re-review.md)
of `79cb48a` (published at `8b94c76` on `scratch/lf03-option-math-previews`)
returned `PASS WITH ACCEPTED FINDINGS`, closing `BLOCK-1`, `BLOCK-2`, and `FIX-1`
on their frozen contracts with no new `BLOCK` or `FIX`; pre-existing
developer-guide `NOTE-1` remains carried forward and non-blocking. `LF03` is
`done` and fast-forward integrated into `scratch/live-fixes-cycle` at
`8b94c76`. All three mapped cycle phases (`LF01`–`LF03`) are now integrated and
ready for the cycle-wide rigorous review.

NEXT COMMAND: @docs/plan/prompts/review-session.md review phases 1-3 on scratch/live-fixes-cycle
