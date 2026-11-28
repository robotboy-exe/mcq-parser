# PC08 — Key Comparator Retirement

- **Status:** done (review-settled and fast-forwarded locally into
  `scratch/parser-convergence-cycle` at `161e774`).
- **Phase:** 8.
- **Package base:** `ee3aafa09d2377f620053f39e16e42b241f5c566` on
  `scratch/parser-convergence-cycle`.
- **Implementation branch:** `scratch/pc08-key-comparator-retirement`.
- **Dependency:** [cycle re-review 4](../reviews/parser-convergence-2026-11-cycle-re-review-4.md)
  passed `b4aa9c6`, closing `BLOCK-44` and `FIX-7`, and was published at `ee3aafa`.
- **Phase 8 review:** [Phase 8 review](../reviews/parser-convergence-2026-11-phase-8.md)
  (`af585c7` over candidate `4b2ad53`) passed all executable and byte-preservation
  checks and recorded `BLOCK-45` (round 1) plus non-blocking `NOTE-10`.
- **Phase 8 re-review:** [Phase 8 re-review](../reviews/parser-convergence-2026-11-phase-8-re-review.md)
  of `3db358d`, published at `161e774`, returned `PASS WITH ACCEPTED FINDINGS`.
  `BLOCK-45` closed in round 2 with no new `BLOCK` or `FIX`.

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
or deployment file. The cycle line kept the comparator until the owner
separately authorized integration of the reviewed PC08 diff.

## Implementation handoff — 2026-11-28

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
| Rollback and diff boundary | Base comparator hash verified directly from Git. `git diff --check ee3aafa` passed. The cycle line was at the exact base at this checkpoint. |

The implementation was subsequently published at `4b2ad53` and reviewed at
`af585c7`.

## Fix handoff — `BLOCK-45` (2026-11-28)

### Reproduction on unfixed `4b2ad53` / `af585c7`

- `git diff --exit-code ee3aafa 4b2ad53 -- README.md` exited `0` (top-level landing
  page unchanged from `ee3aafa`).
- `git grep -n -E 'three separate products|key bookmarklet keeps|legacy (generated )?bookmarklet' 4b2ad53 -- README.md`
  matched `:10` (`legacy bookmarklet is evidence, not a production deliverable`),
  `:54` (`legacy generated bookmarklet artifact`), `:113` (`three separate products share one canonical parser`),
  and `:120` (`the key bookmarklet keeps one shared in-flight save record...` with
  `PC01` `BLOCK-2`/`FIX-3` presented as open).
- `docs/SPEC.md` at `af585c7` labeled stimulus bookmarklet and Auto-Save
  behavior `historical evidence` / `Legacy bookmarklet only` (`:7–8`, `:28`,
  `:35–37`, `:619`, `:687`).

### Frozen closure mapping (`BLOCK-45`, round 1)

| Criterion | Implementation & links | Verification |
|---|---|---|
| `README.md` Architecture (`:6–14`) | Identifies `ocr_helper.js` as the deployed manual helper, `src/bookmarklet.js` as the one supported stimulus-first bookmarklet sharing `src/parser/core.js`, and records the retired comparator rollback (`ee3aafa:src/bookmarklets/key/bookmarklet.js`). | `git grep -n -E 'three separate products\|key bookmarklet keeps\|legacy (generated )?bookmarklet' -- README.md` returns 0 matches. |
| `README.md` Project layout (`:52–61`) | Updates `src/parser/core.js` to shared canonical parser, lists `bookmarklets/stimulus/`, `ui/ui.js`, and `build/build.js`, and identifies `src/bookmarklet.js` as the only supported generated bookmarklet. | Inspected `README.md:52–61`. |
| `README.md` Status (`:115–134`) | Identifies `ocr_helper.js` and `src/bookmarklet.js` as the two supported products, removes stale `PC01` `BLOCK-2`/`FIX-3` open claims, and links to [PC08](pc-08-key-comparator-retirement.md) and its [Phase 8 review](../reviews/parser-convergence-2026-11-phase-8.md). | Inspected `README.md:115–134` and verified relative link targets exist. |
| `docs/SPEC.md` scope, flags, and Auto-Save (`:3–11,27–43,623–628,694–703`) | Identifies `src/bookmarklet.js` as the supported stimulus bookmarklet (and separates its flags, Auto-Save, image-plan, and comprehension/cloze sections from the deployed manual helper `ocr_helper.js`), notes the retired comparator rollback, and removes `historical evidence` / `legacy bookmarklet` labels on those sections. | Inspected `docs/SPEC.md:3–11,27–43,623–628,694–703`. |
| Zero code/asset diff vs. `4b2ad53` & comparator absence | No edits to `src/`, `ocr_helper.js`, `deployed/`, `tests/`, `fixtures/`, `tools/`, `docs/DEPLOYMENT.md`, or `archive/`. | `git diff --exit-code 4b2ad53 -- src ocr_helper.js deployed tests fixtures tools docs/DEPLOYMENT.md archive` exits `0`; `git ls-tree -r --name-only HEAD -- src/bookmarklets/key tests/key-bookmarklet.js` is empty; `ee3aafa:src/bookmarklets/key/bookmarklet.js` SHA-256 unchanged (`669607bf...`). |

### Cumulative measurements from package base `ee3aafa`

| Production/tool file | Base LF / bytes | Cumulative +/− | Final LF / bytes | Responsibility, deployment, and direct evidence |
|---|---:|---:|---:|---|
| `src/bookmarklets/key/boot.js` | 12 / 589 | +0 / −12 | absent | Retired comparator handover; removed from repo (verified absent). |
| `src/bookmarklets/key/entry.js` | 613 / 25,500 | +0 / −613 | absent | Retired comparator UI/save; removed from repo (verified absent). |
| `src/bookmarklets/key/build.js` | 54 / 1,790 | +0 / −54 | absent | Retired comparator builder; removed from repo (verified absent). |

- **Documentation files updated in this fix:** `README.md`, `docs/SPEC.md`,
  `docs/plan/parser-convergence/pc-08-key-comparator-retirement.md`,
  `docs/plan/README.md`, `docs/STATUS.md`, `docs/plan/prompts/phase-map.md`.
- **Live-origin additions:** `0` across all live-origin production files.
- **Excluded artifacts (unchanged from `4b2ad53`):** deleted
  `src/bookmarklets/key/bookmarklet.js` (1 LF / 97,964 B at `ee3aafa`, +0 / −1;
  Git rollback SHA-256
  `669607bfc0b011c096d9b07207572e5e9f14764f184a48476b3427c0194caf36`); retained
  `src/bookmarklet.js` (1 LF / 181,588 B, +0 / −0, SHA-256
  `b1ac149c70f380baca55bdd0eeeaad7afae9e20b26ac8836375274202e81fd3f`); `archive/`
  and supplied SQL/PHP snapshots (+0 / −0).

**Verification:** `node src/build/build.js --check` passes (`181587` bytes),
`git diff --exit-code 4b2ad53 -- src ocr_helper.js deployed tests fixtures tools docs/DEPLOYMENT.md archive`
passes, `git diff --check ee3aafa` passes, and `NOTE-10`'s pre-publication
workflow wording is refreshed in the current-facing plan/status docs.

The fix was published at `3db358d` on `scratch/pc08-key-comparator-retirement`
and independently re-reviewed before integration.

## Scratch integration handoff — 2026-11-28

The owner authorized the fast-forward of `scratch/parser-convergence-cycle`
from `ee3aafa09d2377f620053f39e16e42b241f5c566` to
`161e774b7388b2a911323d76161661c92b9592d9`. The local branch was clean, the
start ref was an ancestor of the published package tip, and
`git merge --ff-only 161e774` advanced it by four commits to the exact target.
`161e774` adds only the re-review record to reviewed commit `3db358d`. The
remote scratch cycle line is still at `ee3aafa`.

- **Post-integration checks:** `node src/build/build.js --check` matched the
  tracked artifact; `node tests/single-source.js` passed 10 checks and
  `node tests/unit.js` passed 214, including all four built Load cases.
- **Retirement boundary:** Git confirmed the comparator files and
  `tests/key-bookmarklet.js` are absent. The supported source, deployment
  files and manifest, fixtures, tools, and archives match `ee3aafa` outside the
  comparator deletion; live-origin additions remain zero. The stimulus artifact
  matched `ee3aafa:src/bookmarklet.js` with `cmp`, and the comparator rollback
  at `ee3aafa:src/bookmarklets/key/bookmarklet.js` matched the SHA-256 above.
- **Workflow:** `NOTE-10` is reconciled in the handoff, coordinator, active
  map, status page, landing page, and project instructions. The
  [cycle-close handoff](../README.md#cycle-close-handoff) is complete, including
  the owner acceptance of the retained bookmarklet. The cycle remains active.

**Commit: deferred.** The handoff edits are in the local worktree.

NEXT COMMAND: Commit only the cycle-close documentation listed in docs/plan/README.md on scratch/parser-convergence-cycle.
