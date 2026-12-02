# LF04 — Math Tool Target Stability, Non-Scrolling Insert & Interactive Target Pills

- **Status:** `in progress` — implemented on `scratch/lf04-math-tool-targeting` (base `902f3c3`); full Node/PHP baseline, disposable Chromium staging, and **owner Brave/Android browser check passed (2026-12-02)**; awaiting explicit commit/push and rigorous phase-4 review before marking `done` and integrating
- **Cycle:** `live-fixes-2026-12` (Phase 4)
- **Package base:** `902f3c3` (`scratch/live-fixes-cycle` tip)
- **Implementation branch:** short-lived `scratch/lf04-math-tool-targeting`
- **Depends on:** `LF03` integrated at `8b94c76` and cycle-wide re-review integrated at `1009533`
- **Blocks:** cycle-wide re-review / updated cycle close
- **Review level:** rigorous
- **External gate:** disposable SQLite/Chromium staging check (desktop + 390px mobile) **and explicit owner in-browser verification (Brave on Android)** — both passed (2026-12-02); rigorous phase-4 review pending commit/push
- **Intent:** [`../../../INTENT.md`](../../../INTENT.md)

## Goal

Make Math Tool target tracking deterministic across `#question_text` and `#option_a`–`#option_d` on desktop and mobile touchscreens so scrolling or typing in visual-editor inputs never changes the active target, option insertions never scroll the viewport away from the toolbar or open visual editor, and users can switch targets directly from clickable `Question | A | B | C | D` pills inside `#math_tool_toolbar`.

## Scope

- **`src/math-tool.js` (focus-only field targeting, scroll-preserving focus, and interactive target pills):**
  - Remove `touchstart` and `mousedown` target switching from `#question_text` and `#option_a`–`#option_d`; switch `activeTarget` from fields only on genuine `focus` (plus field `click` when already focused after a toolbar pill switch, which does not fire on touch-drag scrolling), and sync `lastKnownDocActive = field` inside the `focus` handler.
  - Lock `activeTarget` across scrolling and typing inside visual-editor inputs (`math-tool-field-input`) so neither scroll gestures nor panel interaction can revert or hijack `activeTarget` via `syncActiveFromDocument()`.
  - Prevent viewport scroll jumps on insertion and pill selection using `focus({ preventScroll: true })` (with a safe fallback for older/mock runtimes) and keeping remembered selection/caret state accurate.
  - Replace the passive `Target:` badge with interactive target-selector buttons (`Question`, `A`, `B`, `C`, `D` — only mounted for fields present in the DOM, keeping `#constant_text` excluded) with `type="button"`, descriptive `aria-label` (`Target Question`, `Target Option A`–`D`), `aria-pressed="true"/"false"`, and an `aria-live="polite"` target announcement (`#math_tool_target` group / status).
- **`src/math-tool.css` (compact mobile-friendly target pills):**
  - Style `.math-tool-targets` and `.math-tool-target-btn` (compact row wrapping cleanly inside `319px` at `390px` mobile width, clear active `#1769aa` pressed state, accessible `focus-visible` ring, ≥38px touch height on `@media (max-width: 650px)`).
- **Tokens & live-origin caps:**
  - Rotate `src/math-tool.js?v=1.1.4` → `?v=1.1.5` and `src/math-tool.css?v=1.1.2` → `?v=1.1.3` in `deployed/admin_questions.php` (`+2/−2` = `+0` net; cumulative live-origin stays `+11` net ≤ `+20` cap vs `archive/live-sources/admin_questions-2026-10-31.php`) and reconcile `docs/DEPLOYMENT.md`.
- **Tests:**
  - Update `tests/math-tool.js` for the new interactive target pills (`Question | A | B | C | D`) and rotated `?v=` tokens, and add failing-first regressions covering:
    1. `touchstart` on `#question_text` or another option never switches `activeTarget` away from the selected option (even after multiple inserts when `lastKnownDocActive` equals the focused field);
    2. Visual editors (`a/b`, `x²`, `x₁`, `√`, `2×2`) keep targeting the selected option across opening the panel, typing into panel inputs, scrolling/`touchstart` over other fields, and repeated insertions;
    3. Clicking target pills (`Question`, `A`, `B`, `C`, `D`) switches `activeTarget`, preserves each field's remembered caret, updates `aria-pressed` and `data-math-target`, excludes `#constant_text`, and inserts into the chosen field;
    4. `insertCharacter()` and target-pill selection pass `{ preventScroll: true }` to `.focus(...)` so mobile viewports do not jump away from the toolbar/editor;
    5. `focus()` followed by repeated inserts and `reset` / `ocr_load` / `ocr_skip` / 500-byte option ceiling continue working cleanly.

## Non-goals

- Do **not** auto-clear or auto-close visual-editor panels after `Insert` (inputs stay populated and panel stays open as before).
- Do **not** alter the `Insert` button placement or add sticky/floating toolbar bars.
- Do **not** target `#constant_text` or touch `src/underline-toolbar.js`, `src/question-preview.*`, `src/parser/core.js`, `ocr_helper.js`, `src/ui/ui.js`, or `deployed/cbt.php`.
- No `release-workspace` packaging, deployment, live write, or `main` / `owner-tool-integration` merge without separate owner approval.

## Acceptance

| Check | Expected |
|---|---|
| Scroll & `touchstart` stability | Touch-scrolling (`touchstart`) over `#question_text` or `#option_a`–`#option_d` never changes `activeTarget`; repeated first-row or drawer symbol inserts stay locked on the chosen option |
| Visual editors on options | All 5 shape editors (`a/b`, `x²`, `x₁`, `√`, `2×2`) target whichever option is selected (`focus` or target pill), stay locked while typing in panel inputs or scrolling, and keep values/panel open after `Insert` |
| Interactive target pills | Toolbar renders clickable `Question`, `A`, `B`, `C`, `D` buttons (plus `aria-pressed` & `data-math-target`), switches targets cleanly without scrolling away, preserves remembered carets, and excludes `#constant_text` |
| No scroll jump on insert | Inserting via operator row, drawer, or visual editor calls `focus({ preventScroll: true })` (verified in real `390×844` Chromium so `window.scrollY` stays at the toolbar) |
| Staging & owner browser check | Disposable SQLite/Chromium staging (`1280×800` & `390×844`) passes, **and** owner personally confirms in Brave on Android before review passes or `LF04` is marked `done` |
| Baseline & live-origin cap | Full Node & PHP baseline (`tests/math-tool.js`, `tests/runner.js`, `tests/unit.js`, `tests/ocr-helper.js`, `tests/underline-toolbar.js`, `tests/question-preview.js`, `tests/render-markup.js`, `tests/single-source.js`, `php tests/php-render.php`, `php tests/admin-question-store.php`, `php tests/cbt-question-order.php`, `php -l deployed/*.php`) passes; `deployed/admin_questions.php` stays at `+11` net ≤ `+20` cap |
| Safety | Work happens on `scratch/lf04-math-tool-targeting` from `902f3c3`; no deploy, live action, or real-branch edit |

## Handoff

**2026-12-02 · `go, approve d1` · implemented on `scratch/lf04-math-tool-targeting` (package base `902f3c3`).**

- **Summary of changes:**
  - `src/math-tool.js`: removed `touchstart` and `mousedown` target switching from `#question_text` and `#option_a`–`#option_d` so only genuine `focus` (and field `click`) switches `activeTarget`; synced `lastKnownDocActive = document.activeElement || lastKnownDocActive` on `focus`/`click`/pill selection; added `focusWithoutScroll()` (`focus({ preventScroll: true })` with fallback) in `insertCharacter()`, `focusFirstEmpty()`, and target-pill clicks so mobile viewports never jump away from the toolbar or visual editor; replaced the passive `#math_tool_target` badge with the interactive `#math_tool_target` button group (`Question | A | B | C | D` with `aria-pressed`, `data-math-target-option`, preserved remembered carets, `#constant_text` excluded, and screen-reader `#math_tool_target_status`).
  - `src/math-tool.css`: styled `.math-tool-targets`, `.math-tool-target-prefix`, `.math-tool-target-btn`, `.math-tool-target-btn-active`, `.math-tool-sr-only`, `focus-visible` outlines, and `36px` mobile pill targets under `@media (max-width: 650px)`.
  - `deployed/admin_questions.php` & `docs/DEPLOYMENT.md`: rotated `src/math-tool.css?v=1.1.2` → `?v=1.1.3` and `src/math-tool.js?v=1.1.4` → `?v=1.1.5`; reconciled all 20 deployment manifest rows.
  - `tests/math-tool.js`: updated button-count (`+5` target buttons) and `#math_tool_target_status` / `aria-pressed` / `?v=1.1.5` / `?v=1.1.3` assertions per `D1`, and added 3 `LF04` regressions covering `touchstart`/`mousedown` drift after repeated inserts, visual-editor target locking across panel typing and stray `touchstart`, and interactive target pills with `preventScroll: true` and caret retention.
- **Externalize-first measurements (from package base `902f3c3`):**
  - `src/math-tool.js`: `+75/−17` | final `867` L / `28,890` B | SHA-256 `4f1495b949fd15403a408d1f5ec51b36ca0e8fa99a9ec2be7eacaca95086d0d2` | deploys to `src/math-tool.js` (`?v=1.1.5`) | tested by `tests/math-tool.js` (33 vectors) + Chromium staging (`1280×800` & `390×844`)
  - `src/math-tool.css`: `+55/−5` | final `316` L / `5,148` B | SHA-256 `3d4744fb4072d152bb819332b19a308e2227df13ed9ba1693b544b7b9ba207ab` | deploys to `src/math-tool.css` (`?v=1.1.3`) | tested by `tests/math-tool.js` + Chromium staging (`1280×800` & `390×844`)
  - `deployed/admin_questions.php`: `+2/−2` from base (cumulative live-origin `+99/−88` = `+11` net ≤ `+20` cap vs `archive/live-sources/admin_questions-2026-10-31.php`) | final `1,057` L / `62,993` B | SHA-256 `678cbc672eb8706f4d84152c80f9fadcebce1c04aae048460a2ccfd20950defb` | deploys to `admin_questions.php` | tested by `tests/math-tool.js`, `php -l`, Chromium staging
  - Excluded artifacts: `tests/math-tool.js` (`+152/−17` from base), `AGENTS.md`, `docs/DEPLOYMENT.md`, `docs/STATUS.md`, `docs/plan/*`.
- **Tests & staging:**
  - Failing-first before edits: direct Node probe on unfixed `src/math-tool.js` reproduced `Target after touchstart on question_text: question_text`; updated `tests/math-tool.js` exited `1` before production edits.
  - Passing after final edit: `tests/runner.js` 87/87 PASS, `tests/unit.js` 262/262 PASS, `tests/ocr-helper.js` 77/77 PASS, `tests/underline-toolbar.js` 10/10 PASS, `tests/question-preview.js` 9/9 PASS, `tests/math-tool.js` 33/33 PASS, `tests/render-markup.js` 70/70 PASS, `tests/single-source.js` 10/10 PASS, `tools/extract-bank.js --check` OK, `src/build/build.js --check` OK; PHP `8.5.12` `tests/php-render.php` 33/33 PASS, `tests/admin-question-store.php` 8/8 PASS, `tests/cbt-question-order.php` 14/14 PASS, `php -l deployed/*.php` 7/7 clean.
  - Disposable SQLite/Chromium staging (`390×844` & `1280×800`): loaded `src/math-tool.css?v=1.1.3` and `src/math-tool.js?v=1.1.5`; verified `touchstart`/`mousedown` over `#question_text` and `#option_b` never alters `Option A`, 4+ first-row and drawer symbol inserts stay locked on `Option A` with `window.scrollY` remaining at `1200` (zero jump even with off-screen `#option_a` via JS `.click()`), all 5 visual editors (`a/b`, `√`, `x²`, `x₁`, `2×2`) target selected/pill-chosen options with `window.scrollY` staying `1200`, interactive `Question | A | B | C | D` pills preserve caret and fit on one `292.6px` row inside `319px` mobile toolbar with zero horizontal overflow, and `#constant_text` remains excluded.
- **Owner browser gate (2026-12-02):** Passed — owner checked `LF04` directly in Brave on Android and confirmed `"it works fine now"`.
- **Commit:** deferred (uncommitted on `scratch/lf04-math-tool-targeting`; awaiting explicit commit/push authorization before independent review).

NEXT COMMAND: @docs/plan/prompts/review-session.md review phase 4
