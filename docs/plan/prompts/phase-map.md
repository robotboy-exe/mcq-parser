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
| 8 | `PC08` — `parser-convergence/pc-08-key-comparator-retirement.md` | done (implementation from `ee3aafa`; separate candidate review pending) |

Current gate: the [cycle re-review](../reviews/parser-convergence-2026-11-cycle-re-review-4.md)
passed `b4aa9c6` and was published at `ee3aafa` on
`scratch/parser-convergence-cycle`. The separate PC08 diff is uncommitted on
`scratch/pc08-key-comparator-retirement`. Its exact pushed candidate needs
independent Phase 8 review before it can join the scratch cycle line.

## Starting a new cycle

See `cycles/README.md`.
