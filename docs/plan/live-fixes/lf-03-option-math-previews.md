# LF03 — Option Math Tool Input, Empty-Hidden Previews & `cbt.php` Option CSS

- **Status:** `not started`
- **Cycle:** `live-fixes-2026-12` (Phase 3)
- **Package base:** reviewed `scratch/live-fixes-cycle` tip after `LF02` settles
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
  - Rotate `?v=` tokens in `deployed/admin_questions.php` for modified scripts/stylesheets (`src/math-tool.js`, `src/math-tool.css`, `src/question-preview.js`, `src/question-preview.css`), reconcile `docs/DEPLOYMENT.md`, and measure `deployed/admin_questions.php` (+99 baseline) and `deployed/cbt.php` (+78 baseline) against their archived live snapshots at Gate 1 (requesting explicit Gate 1 approval for any `admin_questions.php` >100 addition exception).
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

*Pending implementation.*
