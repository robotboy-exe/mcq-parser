# Current Phase Map

Current cycle: `parser-convergence-2026-11`
Updated: 2026-11-28

`phase N` means phase N of this cycle. Status lives in
`docs/plan/README.md`; this file only maps phase numbers to packages.

| Phase | Package | Status |
|---|---|---|
| 1 | `PC01` — `parser-convergence/pc-01-product-separation.md` | done (merged at `e6f34f8`) |
| 2 | `PC02` — `parser-convergence/pc-02-single-parser-source.md` | done (merged at `55afe15`) |
| 3 | `PC03` — `parser-convergence/pc-03-spaced-initialisms.md` | done (merged at `a4c6d53`) |
| 4 | `PC04` — `parser-convergence/pc-04-marker-range.md` | superseded by `PC07` (`BLOCK-10` & `BLOCK-11` carried open into Phase 7) |
| 5 | `PC05` — `parser-convergence/pc-05-stimulus-boundaries.md` | superseded by `PC07` |
| 6 | `PC06` — `parser-convergence/pc-06-bookmarklet-policy-release.md` | superseded by `PC07` |
| 7 | `PC07` — `parser-convergence/pc-07-stimulus-first.md` | done (settled by Phase 7 re-review 3 of `984b2f0` at `3647783`; merged into `scratch/parser-convergence-cycle` from `9afe4f8`) |
| 8 | `PC08` — `parser-convergence/pc-08-key-comparator-retirement.md` | in progress (`4b2ad53` reviewed at `af585c7`; `BLOCK-45` fixed uncommitted, re-review pending) |

Current gate: the [cycle re-review](../reviews/parser-convergence-2026-11-cycle-re-review-4.md)
passed `b4aa9c6` and was published at `ee3aafa` on
`scratch/parser-convergence-cycle`. The separate PC08 candidate `4b2ad53` on
`scratch/pc08-key-comparator-retirement` passed all executable checks in the
[Phase 8 review](../reviews/parser-convergence-2026-11-phase-8.md) (`af585c7`),
which raised documentation blocker `BLOCK-45` (round 1) and non-blocking
`NOTE-10`. The `BLOCK-45` fix is applied uncommitted (`Commit: deferred`) and
needs independent Phase 8 re-review before PC08 can join the scratch cycle line.

## Starting a new cycle

See `cycles/README.md`.
