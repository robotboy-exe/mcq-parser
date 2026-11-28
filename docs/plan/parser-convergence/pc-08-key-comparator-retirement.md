# PC08 — Key Comparator Retirement

- **Status:** done (implementation); independent review pending.
- **Phase:** 8.
- **Package base:** `ee3aafa09d2377f620053f39e16e42b241f5c566` on
  `scratch/parser-convergence-cycle`.
- **Implementation branch:** `scratch/pc08-key-comparator-retirement`.
- **Dependency:** [cycle re-review 4](../reviews/parser-convergence-2026-11-cycle-re-review-4.md)
  passed `b4aa9c6`, closing `BLOCK-44` and `FIX-7`, and was published at `ee3aafa`.

## Owner decision and scope

On 2026-11-28 the owner reiterated that the convergence bookmarklet works and
is the bookmarklet they chose. The key-only bookmarklet was a temporary tool
while the stimulus parser lagged. The owner directed the narrow cleanup: remove
the comparator and its active build, test and documentation references, keeping
the chosen bookmarklet byte-for-byte intact. The read-only preflight confirmed
that neither supported product depends on the comparator. This diff requires no
reinstall; the owner's confirmation is recorded here without claiming a new
device run.

The cleanup touches no supported runtime, cache token, fixture, server contract,
or deployment file. The cycle line keeps its comparator until the independently
reviewed PC08 diff is separately authorized for scratch integration.

## Handoff — 2026-11-28

| Removed file | Base LF lines / bytes | Additions / deletions | Final lines / bytes | Responsibility and direct evidence |
|---|---:|---:|---:|---|
| `src/bookmarklets/key/boot.js` | 12 / 589 | +0 / −12 | absent | Panel handoff; comparator artifact only, not deployed. Base `tests/key-bookmarklet.js` exercised the generated code. |
| `src/bookmarklets/key/entry.js` | 613 / 25,500 | +0 / −613 | absent | Key-only panel and saves; comparator artifact only, not deployed. Same base suite. |
| `src/bookmarklets/key/build.js` | 54 / 1,790 | +0 / −54 | absent | Comparator generator; repo tooling. Base `node src/bookmarklets/key/build.js --check` passed. |

**Excluded generated artifacts.** The deleted `src/bookmarklets/key/bookmarklet.js`
was one LF line, 97,964 bytes, +0/−1. Its exact rollback is available via
`git show ee3aafa:src/bookmarklets/key/bookmarklet.js`, SHA-256
`669607bfc0b011c096d9b07207572e5e9f14764f184a48476b3427c0194caf36`.
`src/bookmarklet.js` is byte-identical at one LF line and 181,588 bytes,
SHA-256 `b1ac149c70f380baca55bdd0eeeaad7afae9e20b26ac8836375274202e81fd3f`.
No supplied snapshot or archive changed. No live-origin production file changed
or needs a line-cap exception.

**Test and documentation scope.** `tests/key-bookmarklet.js` is removed (46
base checks, +0/−1165). `tests/single-source.js` (+55/−70) drops the five
comparator checks and retains all ten stimulus and canonical-source checks.
`tests/unit.js` (+42/−0) carries the V10/V11 image targets and `BLOCK-40`/`BLOCK-42`
form expectations onto `built: true`, which loads the real tracked stimulus
artifact through the UI harness. These reuse the reviewed literals and existing
fixtures. The current build, behavior and workflow references are updated in
`AGENTS.md`, `INTENT.md`, `docs/{AGENTS,BUILD,DECISIONS,SPEC,STATUS}.md`,
`docs/plan/README.md`, and `docs/plan/prompts/{README,phase-map}.md`.

| Acceptance | Result |
|---|---|
| Comparator and executable references removed | Four comparator files and the comparator-only test are absent. No retained source, tool, or test references the old builder or artifact. |
| Supported bytes unchanged | `git show ee3aafa:src/bookmarklet.js \| cmp - src/bookmarklet.js` passes. `git diff --exit-code ee3aafa -- src ocr_helper.js deployed fixtures tools docs/DEPLOYMENT.md ':(exclude)src/bookmarklets/key'` passes. All 20 manifest rows remain valid. |
| Real stimulus build and Load | `node src/build/build.js --check` passes; one LF line, stripped `node --check` passes, no CR or `%HH`. Both new built-artifact groups pass all four Load vectors with zero POSTs. |
| Node baseline | 86 parser fixtures (0 fail/pending/orphan), 214 unit, 46 manual helper, 10 single-source, 10 underline, 7 preview, 26 math tool, 69 JS renderer; all 7 bank slice hashes. |
| PHP baseline | PHP 8.3.32 and 8.5.12: 33 renderer, 8 store, 14 ordering checks, 7/7 lint. The prior exact-runtime CBT staging check is cited in cycle re-review 4; no new HTTP or browser run here. |
| Rollback and diff boundary | Base comparator hash verified directly from Git. `git diff --check ee3aafa` passes. The cycle line is still at the exact base. |

**Commit: deferred.** Publish only the PC08 candidate on owner authorization;
then use `@docs/plan/prompts/review-session.md review phase 8` in a separate
session for its exact pushed ref.

NEXT COMMAND: Commit and push only the PC08 retirement diff on scratch/pc08-key-comparator-retirement for independent review.
