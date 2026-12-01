# LF02 — Phase 2 independent re-review 8

**2026-12-01 · independent Termux review · PASS.** `BLOCK-14` closed in re-review 7; `BLOCK-15` and `BLOCK-16` close on their frozen checklists at candidate `67d212b`. The overlapping ranged spans now resolve separately with no directive leakage into Constant Text, and a governed in-passage diagram keeps its evidence independent of the passage. All LF02 blockers are closed; review complete; LF02 is ready to integrate.

- **Candidate:** `67d212b88a1f7c2d1f9aabed255a93932c7176b8`, advertised by `git ls-remote --exit-code origin refs/heads/scratch/lf02-passage-boundary`. `git worktree add --detach` at `$PREFIX/tmp/opencode/lf02-re-review-8-67d212b` and `git rev-parse HEAD` matched the pushed ref. The initial `git status --porcelain=v1 --untracked-files=all` was empty.
- **Package base:** `521a22b9997dac17835038c4ead58d0a352f0a36`. The round base `005c898d2bb8bfc66f505dbe296f5c268470931f` is an ancestor through the prior fix and review commits; re-review 7's candidate `558ef9e` is the candidate's parent. The `2.5.25` core blob is used for Node comparisons only.
- **Authority:** [active map](../prompts/phase-map.md#L9-L13), [coordinator](../README.md#L501-L599), [intent](../../../INTENT.md#L87-L114), [D-116 and owner-authorized correction](../../DECISIONS.md#L2034-L2074), [acceptance](../live-fixes/lf-02-constant-text-and-helper.md#L55-L66), [frozen `BLOCK-15` contract](live-fixes-2026-12-phase-2-re-review-7.md#L47-L69), [frozen `BLOCK-16` contract](live-fixes-2026-12-phase-2-re-review-7.md#L71-L102), and fix handoff `67d212b`. Prior dispositions carry forward: `BLOCK-1`–`BLOCK-14` remain closed by re-reviews 1–7; `BLOCK-15` and `BLOCK-16` close here. No finding is `NOT REPRODUCED`.

## BLOCK-15 — Closed

**Closure.** On `558ef9e`, L returned only stimulus `[1,2]`; Q1/Q2 each got `M\n\nUse the information below to answer questions 2 and 3.\nR`, and Q3 had no body. On `67d212b`, L returns separate stimuli `[1,2]` and `[2,3]`; Q1/Q2/Q3 each get their own exact body (`M`, `M\n\nR`, `R`) with neither directive entering Constant Text, stems, or choices. I returns blank, `M`, `M\n\nR`, `R` with shifted targets. Core, actual helper export and real form results agree at both widths, including `FormData`; all stems, options, flags and warnings intact (latter two empty). The disjoint leading control and Q1-separated overlap control pass.

**Finite closure contract verified.** For exact L and I, resolve the two stimulus spans in printed order with separate declared ranges and no image flags. L displays `M`, `M\n\nR`, `R`; I displays blank, `M`, `M\n\nR`, `R`. Neither directive enters Constant Text, stems or choices. Exact numbers and A–D, empty flags/warnings, no comprehension context. Failing-first assertions against `558ef9e` on the real core; passing real core, native helper and regenerated bookmarklet Load/Skip including native `FormData` at 1280px and 390px, with zero question POSTs.

## BLOCK-16 — Closed

**Closure.** On `558ef9e`, V1 gave context `[1,2]` but both got `M\n\nUse the diagram below to answer questions 3 and 4.` with Q3/Q4 blank, no stimulus and no `needsImage`; V2 gave no context, all four blank, only Q3/Q4 flagged `needsImage`, prose in the `[3,4]` marker's metadata. On `67d212b`, both V1 and V2 give one comprehension context targeting `[1,2]` with body exactly `M`; Q3/Q4 have no context or body; one visual stimulus targets exactly `[3,4]` with both marked `needsImage`. All four numbers, stems and A–D intact; no rubric/heading/marker in form fields; empty flags/warnings.

**Finite closure contract verified.** One comprehension context targeting `[1,2]` with body exactly `M`, both context references/positions `'1'`/`'2'` and textareas/`FormData` matching; Q3/Q4 no context/body; one visual stimulus targeting exactly `[3,4]` with both marked `needsImage`. Failing-first real-core tests on `558ef9e`; passing actual helper and regenerated-bookmarklet Load/Skip at 1280px and 390px with zero question POSTs; real bookmarklet dry pause at Q3 for keyed V1. Preserves the diagram-after-Q2, pure passage and pure diagram-under-`PASSAGE` controls.

## Baseline and provenance

| Check / LF02 acceptance | Independent result |
|---|---|
| `node tests/runner.js`; `node tests/unit.js`; `node tests/ocr-helper.js` | Node v26.13.0: all checks PASS, zero FAIL/PENDING/orphan. |
| `node tests/underline-toolbar.js`; `node tests/question-preview.js`; `node tests/math-tool.js`; `node tests/render-markup.js`; `node tests/single-source.js` | 10 / 7 / 26 / 69 / 10 PASS. |
| `node tools/extract-bank.js --check`; `node src/build/build.js --check`; `wc -lc src/bookmarklet.js`; `node --check` | Source, anchors, counts and bank hashes match; current one-line artifact passes syntax. |
| `php tests/php-render.php`; `php tests/admin-question-store.php`; `php tests/cbt-question-order.php`; `php -l` | PHP 8.5.12 and 8.3.32: render vectors, store, ordering, and 7/7 lint on each changed PHP file. |

## Handoff

**Verdict: PASS; review complete; ready to integrate.** `BLOCK-14` closed in re-review 7; `BLOCK-15` and `BLOCK-16` closed here on their frozen checklists. This record is the only review-checkout change. Publish this record onto `scratch/lf02-passage-boundary` at `67d212b`. LF02 has no open blockers and is ready to integrate; the owner controls the integration and any live action.
