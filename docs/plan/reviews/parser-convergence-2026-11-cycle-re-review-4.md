# Parser Convergence 2026-11 — Cycle Re-review 4

**2026-11-28 · Verdict: `PASS` · Review complete.** `BLOCK-44` closes in
round 3 and `FIX-7` closes in round 2. No new findings. The reviewed fixes are
ready for owner-authorized integration into the scratch cycle line after this
record is published.

## Target and authority

- Reviewed pushed `scratch/cycle-review-fixes` at
  `b4aa9c6d269405f7cb8fb1e5537604da317a68fc` (tree
  `e9c81e91dfba916a60a0ba644abb95101adc07b6`) in the initially clean detached
  `ocr-cycle-rereview4-b4aa9c6` worktree. `git ls-remote` agreed before and after
  testing. The object fetch did not update branch refs.
- `git log d5beaaa..b4aa9c6` identifies one fix commit. Its parent `d5beaaa`
  differs from unfixed `dd3c39a` only by the published cycle re-review 3 record.
  Independent `git merge-base` checks give scratch integration tip `3adf0fe`,
  PC07 base `9afe4f8`, and cycle base `793cb8f`. The cycle line is still at
  `3adf0fe`. PC01–PC03 and PC07 are done; this review covers the two named
  cycle findings on the fix branch, with prior dispositions carried forward.
- Frozen scope: [cycle re-review 2](parser-convergence-2026-11-cycle-re-review-2.md#block-44--a-stale-tab-attaches-q1s-native-media-and-explanation-to-q2)
  `:118–151`, [cycle re-review 3](parser-convergence-2026-11-cycle-re-review-3.md)
  `:90–174`, and the [fix-session-5 handoff](../parser-convergence/pc-07-stimulus-first.md#fix-session-5--cycle-re-review-3-block-44-fix-7)
  `:691–799`. The handoff records Gate 1 `go, approve D1`, with D1 covering
  the additional built-artifact assertions. Neither finding was reported
  `NOT REPRODUCED`.
- Browser method: Chromium 157.0.8103.38 via Playwright CDP, actual admin
  page and served bookmarklet body on disposable PHP 8.5.12/SQLite from
  `tools/start-phone-staging.sh` (`127.0.0.1:18162` candidate, `:18163`
  unfixed control). Logged in through the real HTTP endpoint, opened each
  two-tab case in a fresh shared browser context, clicked the real controls,
  and held and continued the original multipart requests before PHP. SQLite
  row inspection used `mode=ro`; row IDs below are local to each port.

## 1. `BLOCK-44` — Closed

**Required:** PC01 `pc-01-product-separation.md:36–38` requires each product
to “refuse or safely reset stale incompatible state”; `docs/SPEC.md:792–795`
requires clearing the prior media/explanation and ticking the next answer.
The frozen two-tab replay also requires that “on the next valid action Q2's
stem/status must describe the pending item” (cycle re-review 2 `:141–150`).

**Literal replay.** Loaded `RR2B-Media`, Accounting / JAMB / 2088, Q1/A and
Q2/C, with `One unit / Two units / Three units / Four units` on each. B chose
`rr2-q1-only.png` (2×2 red, 93 bytes, SHA-256
`234506950cd0fc1c7329553a511b9fc1aa8f4cc6ae2a37a380e035504ca465b5`) and
typed `Only Q1 uses this explanation.` A ran **Draft Start → Stop while Q1's
POST was held**. This matches the frozen precondition; the handoff's browser
run used a native Q1 Save.

| Step | Independently observed |
|---|---|
| A held, B clicks Save | B reports the unconfirmed save and sends zero POSTs. B still shows the Q1 stem, heading and A, with its native fields intact. A's request is Q1/A, `autosave=1`, no `is_active`, native file or explanation. |
| A released | One HTTP 302 and SQLite `:18162 #3004` (exact Q1/A, inactive, no media/explanation). Shared `i=1`, one verified draft log, no marker or lock; B still shows Q1. |
| B's first post-settlement Save | “The list moved on” refusal, zero additional POSTs. B fills exact Q2 stem/options and ticks C, clears both native file inputs and explanation, keeps `i=1`, and displays `Question 2 of 2 (book number 2)` and `Question 2: ticked Option C from the answer key. Check it before saving.` Fresh tab C independently shows the same pending item without a POST. |
| B's next valid Save, held | `Saving...`, `ocrSaving.num=2`, both Q2 labels and Q2/C remain on-screen. Exactly one new multipart with exact Q2 fields, `correct_option=2`, `is_active=1`, no `autosave`, no stale filename or explanation. |
| B released | HTTP 302 and SQLite `:18162 #3005` (exact Q2/C active; image, answer illustration, explanation all `NULL`). Shared log `[[1,3004],[2,3005]]`, `i=2`, no marker or lock, Save enabled and `All 2 questions done.` Both rows retain Accounting ID 16/category ID 3/year 2088 and the four expected options. |

**Unfixed control:** `:18163 #102–#103` produced the same correct two rows
and no stale uploads, but B's heading was `Question 1 of 2 (book number 1)`
after adoption and while Q2 was posting. Its answer line had already moved
to Q2/C in this run (the existing poll can tick it separately); the heading
failure independently reproduces the remaining defect.

**Controls and adversarial probe.** The media-free `BLOCK-38` replay (2077,
unprefixed stems, `:18162 #3006–#3007`) preserved both zero-POST refusals and
the correct A/inactive and C/active rows. The fresh-attachment probe used
book Q7/Q8 (`RR4B-Fresh`, `:18162 #3008–#3009`) so a queue-position label could
not masquerade as a book number. The stale tab kept its Q7 image, answer
illustration and explanation while Q7 was held, then cleared all three as
it adopted Q8. After the user picked two distinct Q8 PNGs and supplied
`Only book question 8 uses this explanation.`, the held request showed
`Question 2 of 2 (book number 8)`, answer line Q8/C and `ocrSaving.num=8`.
Only #3009 carried those fields. Both uploads returned HTTP 200 and matched
the selected and staged bytes: blue question image, 94 B, SHA-256
`2e106cf1c397d9e7b8e7075fb84ee7ca6b639296d38ea135e2c456b635bf9382`; green
answer illustration, 91 B, SHA-256
`f5fdbb26a83392abbb85b7bbfb680d15d396d9d24648a13becc165c1c46d03fe`. The two
files were the only persisted media files in the candidate staging tree.

The two-item `BLOCK-39` control used real **Go to → 1** after saving Q1. The
next click sent zero POSTs, showed the saved ID and returned to Q2/C with
Save enabled. Reactivation while the actual next Q2 POST was held kept the
Q2 heading and one in-flight request, then settled once. A final click at
the end sent zero. SQLite `:18162 #3010–#3011` held exactly the two distinct
manual A/C active rows, no ancillary data. Each of the three candidate
two-tab cases met 18 browser assertions, with the SQL and upload checks
independent of the browser assertions.

**Code and generated regression.** `src/ui/ui.js:269–317` requires matching
batch and item numbers/stems before advancing. It now calls `renderOCR()`
and `tick()` at `:291–295` after the refill and confirmation clear. The
existing renderers (`:816–828,1215–1250`) own the heading/answer line;
`fillForm` and `save-flight.js:95–102` own native-field clearing. The unchanged
transport (`save-flight.js:115–134,174–226,285–332`) refuses the stale click
before setting a marker/building the POST, then logs and advances only on
verified settlement. The added rendering has no new request or storage write;
the confirmation clear precedes rendering, so the Start gate short-circuits
its shared-state read during that redraw. D-114 records this boundary in
`docs/DECISIONS.md:1964–1994`.

`tests/unit.js:3951–4014` uses `built: true` on both tabs;
`tests/ui-harness.js:427–429` loads the actual tracked artifact into the VM.
The regression checks the heading/answer after the zero-POST refusal and
while Q2's fetch is held, then checks the payload and log. Loading the exact
candidate `tests/unit.js` with `git show` and `Module._compile` at the parent
worktree test path gave **211 PASS / 1 FAIL** (`the adopted heading names the
pending question`); the candidate gives **212 PASS / 0 FAIL**. That harness
doubles the DOM/transport; the Chromium/PHP evidence supplies the real path.

### Focused state matrix

E = executed in Chromium/PHP, H = executed in the harness, I = inspected.
The shared store owns queue pointer, key provenance, marker, lock and saved
log. The visible form and file inputs are per tab; `owner.inFlight` owns
local settlement. Highest-risk interaction: crossing the shared pointer with
old native fields, then presenting honest item status while the next multipart
is in flight.

| Action | Idle / current | Save pending | After refusal, foreign advance or settlement |
|---|---|---|---|
| Load and activate | E: paste in A; B activates on Q1; fresh C opens on Q2 | E: repeat activation on held Q2 keeps the same flight; I: Load checks busy | E: current/reopened tab, no duplicate; H: in-flight reinjection and refusal regressions |
| Draft Start → Stop, B native Save | E: Draft confirmed on exact Q1; same-item B fields set | E: Stop on held Q1; B's pending refusal sends zero | E/H: stale click refreshes the pending item, sends zero, leaves Save usable; E: next valid Q2 request has the matching heading and answer until settlement |
| Keep or replace native media | E: red file and explanation on Q1, plus answer illustration in Q7 control | E: pending B refusal retains Q1 fields; Q8 request holds only the newly selected files | E: no leakage on Q2, fresh Q8 upload bytes verified. I/H: in-RAM plan rows are independent of native-field clearing; unit Ready/attach controls pass |
| Revisit logged item / try final Save | E: Go to logged Q1 and click Save | I: Go to refuses a tab-local in-flight operation | E/H: zero POST on logged item, next pending item savable; E: terminal refusal after Q2, no extra POST |

Unverified here: physical tab hiding/file lifetimes, cross-process arbitration,
and a forced PHP rejection during the literal replay (baseline rejection and
ambiguity harness controls pass). Those are outside this frozen success/refusal
sequence. Desktop bookmark-manager and owner Brave/Android acceptance, and
the separately reviewed comparator retirement, remain deferred.

## 2. `FIX-7` — Closed

`docs/plan/prompts/cycle-close.md:18–19` requires verifying the deployment
manifest. Independently parsed its 20 rows, read each LF-normalized worktree
file and its `git show HEAD:<path>` blob, and checked LF line count, byte count
and SHA-256 in Python. All 20 match; the same verifier on `dd3c39a` fails
exactly the admin PHP, helper and core rows. Full digests are in the verified
manifest, and the file-by-file coverage is:

| Manifest path | Matching LF lines / bytes |
|---|---:|
| `deployed/admin_questions.php` | 1057 / 62879 |
| `deployed/admin_question_store.php` | 113 / 4918 |
| `deployed/cbt.php` | 1085 / 47093 |
| `deployed/cbt_question_order.php` | 56 / 1444 |
| `deployed/subject_display.php` | 12 / 386 |
| `deployed/answer_details.php` | 268 / 13672 |
| `deployed/render.php` | 311 / 10208 |
| `ocr_helper.js` | 131 / 5221 |
| `src/parser/core.js` | 2451 / 92511 |
| `src/underline-toolbar.js` | 136 / 4288 |
| `src/question-preview.js` | 104 / 3759 |
| `src/question-preview.css` | 117 / 2070 |
| `src/math-tool.js` | 660 / 21427 |
| `src/math-tool.css` | 255 / 4118 |
| `src/owner-tool/render.js` | 449 / 15377 |
| `deployed/sql/01-constant-text.sql` | 49 / 1719 |
| `deployed/sql/02-constant-text-rollback.sql` | 38 / 1169 |
| `deployed/sql/03-english-lexis-structure.sql` | 82 / 2728 |
| `deployed/sql/04-english-lexis-structure-rollback.sql` | 69 / 2204 |
| `deployed/sql/README.md` | 125 / 5103 |

`docs/DEPLOYMENT.md:62,69–70,100–101,190,245–246` now uses current core
`2.5.11`/helper `2.4.14`. The previous tokens occur there only as stale-range
endpoints in the smoke row (core `2.5.0`–`2.5.10`, plus `2.4.0`; helper
`2.4.5`–`2.4.13`). The actual logged-in response loads each current script
exactly once, core before helper, with no stale core/helper script. Chromium
reports core version `2.5.11`. All seven staged PHP copies equal their Git
blobs. Loopback HTTP 200 bytes also equal the ten Git blobs requested:
core, helper, underline JS, preview JS and CSS, math JS and CSS, renderer JS,
stimulus artifact and comparator artifact. The fix adjusts the manifest to
the staged assets; the three PHP/helper/core files and all SQL ops are
byte-identical to the unfixed control. No production deploy was exercised.

## Baseline and externalize-first evidence

| Commands | Result |
|---|---|
| `node tests/runner.js`, `node tests/unit.js`, `node tests/ocr-helper.js`, `node tests/key-bookmarklet.js`, `node tests/single-source.js` | Node 26.13.0: **86** parser fixtures (0 fail, pending or orphan), **212 / 46 / 46 / 15**. The helper suite runs real `parseAll`/Load; the key suite runs the real generated comparator. |
| `node tests/underline-toolbar.js`, `node tests/question-preview.js`, `node tests/math-tool.js`, `node tests/render-markup.js`, `node tools/extract-bank.js --check` | **10 / 7 / 26 / 69**, plus all **7** bank slices/hashes (2021–2026 and pre-2026). |
| `php tests/php-render.php`, `php tests/admin-question-store.php`, `php tests/cbt-question-order.php`, `php -l deployed/*.php` | **33 / 8 / 14**, **7/7** lint on PHP 8.5.12 and target-series PHP 8.3.32. |
| `EL01_STAGING_DB=<:18162 disposable SQLite database> EL01_STAGING_URL=http://127.0.0.1:18162 "$HOME/tmp/php83-review/php" tests/cbt-staging.php` | **7/7**, real HTTP route against the candidate staging instance. |
| `node src/build/build.js --check`, `node src/bookmarklets/key/build.js --check`, `wc -l`, stripped-body `node --check`, CR/`%HH` scan | Both outputs current, one LF line each, syntax-valid and free of CR/`%HH`. |
| `git diff --check dd3c39a HEAD`, `git diff --numstat --no-renames`, `git diff --no-index --numstat`, `git status --porcelain` | No whitespace errors; verified exact scope and measurements below. |

No fixture or old expected value changed in this fix. The new display
expectations are literal strings taken from the frozen two-tab replay, not
derived from the parser. D1 permits the existing built test extension
(`tests/unit.js`, +20/−1, 4011/182681 → 4030/183950 LF lines/bytes).
`docs/DEPLOYMENT.md`, +9/−8, 299/26090 → 300/26186, is documentation.
The other tracked edits are the D-114 note, status, coordinator, PC07 handoff
and phase-map updates. Prior settled PC acceptance evidence remains in the
package and earlier reviews; the tests and real probes above cover this fix's
production boundary.

LF lines/bytes measured from Git; additions/deletions use `--numstat
--no-renames`. The cycle inventory follows the same paths as cycle re-review 3;
the only readable production change in this round is `src/ui/ui.js` (+4/−0).

| Production path | Cycle base | PC07 base | `dd3c39a` | `b4aa9c6` | +/− cycle · PC07 · round | Responsibility, inclusion, direct evidence |
|---|---:|---:|---:|---:|---|---|
| `deployed/admin_questions.php` | 1057/62877 | 1057/62877 | 1057/62879 | 1057/62879 | 2/2 · 2/2 · 0/0 | Site-root native form/PRG, cycle diff only asset pins; actual HTTP saves and lint. |
| `ocr_helper.js` | 427/17473 | 127/4917 | 131/5221 | 131/5221 | 22/318 · 6/2 · 0/0 | Site-root manual adapter; served bytes and helper Load. |
| `src/parser/core.js` | 1733/60722 | 1855/65965 | 2451/92511 | 2451/92511 | 783/65 · 661/65 · 0/0 | Pure parser/metadata; deployed and in both builds; fixtures and Load. |
| `src/ui/ui.js` | 1431/61701 | 1431/61701 | 1368/58092 | 1372/58294 | 435/494 · 435/494 · 4/0 | Form and panel wiring, in stimulus artifact; real adoption/held multipart and built regression. |
| `src/bookmarklets/stimulus/save-flight.js` | — | — | 424/19200 | 424/19200 | 424/0 · 424/0 · 0/0 | Single-flight transport and settlement; stimulus build; real multipart/PRG. |
| `src/bookmarklets/stimulus/autosave.js` | — | 592/24853 | 603/25760 | 603/25760 | 603/0 · 23/12 · 0/0 | Save/blocker policy; stimulus build and facade; unit and actual Draft Start. |
| `src/bookmarklets/stimulus/image-plan.js` | — | — | 394/14990 | 394/14990 | 394/0 · 394/0 · 0/0 | RAM attachments and image policy; stimulus build; real Ready/attach code in the harness. |
| `src/bookmarklets/key/entry.js` | — | 596/24700 | 613/25500 | 613/25500 | 613/0 · 18/1 · 0/0 | Retained comparator UI/save path; key build and generated-artifact suite. |
| `src/bookmarklets/key/boot.js` | — | 12/589 | 12/589 | 12/589 | 12/0 · 0/0 · 0/0 | Comparator panel handover; key build and its real artifact test. |
| `src/bookmarklets/key/build.js` | — | 54/1790 | 54/1790 | 54/1790 | 54/0 · 0/0 · 0/0 | Comparator builder, tooling; `--check` and single-source checks. |
| `src/build/build.js` | 258/7232 | 272/8028 | 276/8377 | 276/8377 | 25/7 · 5/1 · 0/0 | Stimulus builder, tooling; `--check` and single-source checks. |
| `src/parser/parser.js` | 1337/50419 | 7/363 | 7/363 | 7/363 | 6/1336 · 0/0 · 0/0 | Node facade, not inlined; identity suite. |
| `experiments/key-bookmarklet/boot.js` | 12/599 | — | — | — | 0/12 · 0/0 · 0/0 | Removed by PC02; no deployment path. |
| `experiments/key-bookmarklet/build.js` | 44/1372 | — | — | — | 0/44 · 0/0 · 0/0 | Removed by PC02; no deployment path. |

Live-origin cumulative `+/−` from `archive/live-sources/`: admin from
`admin_questions-2026-10-31.php` **96/85**; CBT from `cbt-2026-10-31.php`
**78/37**; detail from `answer_details-2026-11-02.php` **21/3**; helper from
`ocr_helper.js` **55/45** (alternate `ocr_helper-2026-11-01.js` **55/47**,
`ocr_helper_deployed.js` **55/45**). No live-origin exception needed; no new
module this round. Stimulus assembly is core → autosave → image plan → save
flight → UI; comparator assembly is core → boot → entry. Both adapter pins
remain `2.5.11`. No change to PHP form field names, CSRF, PRG, flash, schema,
storage key names or persisted queue/log shapes in this round.

**Excluded artifacts and supplied snapshots:**

- `src/bookmarklet.js`, +1/−1 from `dd3c39a`, 181567 → 181588 B, one line;
  SHA-256 `b1ac149c70f380baca55bdd0eeeaad7afae9e20b26ac8836375274202e81fd3f`.
  The 181587-byte URL hashes to
  `9a1f95bddf92191277be4466f9af1b4dd2d2f70927f15750bd780259e0156ee3`.
- `src/bookmarklets/key/bookmarklet.js`, unchanged, 97964 B, one line;
  SHA-256 `669607bfc0b011c096d9b07207572e5e9f14764f184a48476b3427c0194caf36` is
  checked against the served bytes and the build.
- Historical generated references: `793cb8f:experiments/key-bookmarklet/bookmarklet.js`
  (removed), `ed96b11:src/bookmarklet.js` (donor), and
  `9afe4f8:src/bookmarklets/key/bookmarklet.js` (pinned rollback). No tracked
  `src/bookmarklet.min.js`. The live snapshots listed above and the supplied
  root `admin_questions.php`, `cbt.php`, `cbt_practice.php`, `answer_details.php`
  are evidence; none is a release file. No cycle diff under `archive/`,
  `deployed/sql/` or `tools/`.

## Handoff

**Review status:** complete; both requested IDs settled. Prior non-blocking
documentation notes carry forward with their previous dispositions.
**Commit readiness:** ready for scratch integration on separate owner
authorization; device acceptance and comparator retirement still gate further
release work. **Commit:** deferred. This uncommitted record is the sole
worktree change. Both staging servers and the Chromium profile were stopped.
Publish this record only, then consider the separate scratch integration.

NEXT COMMAND: Commit and push only docs/plan/reviews/parser-convergence-2026-11-cycle-re-review-4.md from the detached review at b4aa9c6 to scratch/cycle-review-fixes.
