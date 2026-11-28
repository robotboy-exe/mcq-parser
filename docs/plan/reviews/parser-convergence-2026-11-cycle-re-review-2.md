# Parser Convergence 2026-11 — Cycle Re-review 2

**2026-11-28 · Verdict: `BLOCK` · Review complete; not merge-ready.** All six
requested findings close on their frozen contracts: `BLOCK-27`, `BLOCK-29`,
and `BLOCK-38`–`BLOCK-41`. Three distinct, first-round regressions block this
candidate: `BLOCK-42` corrupts options C/D, `BLOCK-43` saves the final question
twice, and `BLOCK-44` copies a stale question's native upload and explanation
onto the next question. The Node/PHP baseline is green.

## Target and authority

- Reviewed exact pushed `scratch/cycle-review-fixes` tip
  **`7f9c4a535a516cd37b00dff29835ebe3d557154d`**, tree
  `e82db3d2e802c87d41e62540155808c9d474a4ec`, in a clean detached worktree.
  `git ls-remote` resolves that tip and the unchanged integration line
  `scratch/parser-convergence-cycle` at `3adf0fec8e53640eb107daa57b8d6634b95dcfdb`.
  `git merge-base` independently confirms the fork at `3adf0fe`, PC07 base
  `9afe4f806e1254ecf74c93f13f5ee73d1c4fd497`, and original cycle base
  `793cb8ffa754740749b05271e8fa4af717fa661a`. `ed2d071..3adf0fe` adds only
  the initial review in the affected scope. The immediate parent `372bd43`
  differs from the unfixed `c5bbbf0` only by the published re-review 1 record.
- Used the frozen contracts in [cycle re-review 1](parser-convergence-2026-11-cycle-re-review.md#disposition-of-the-frozen-findings)
  and the [initial cycle review](parser-convergence-2026-11-cycle-review.md#findings-and-finite-closure-contracts),
  with the [PC07 fix handoff](../parser-convergence/pc-07-stimulus-first.md)
  (`:429–568`, `go, approve d1 d2`; no `NOT REPRODUCED`). Focused on the six
  requests and their changed paths; the three new findings do not repurpose
  prior IDs. The earlier twelve closures stay settled.
- Used `tools/start-phone-staging.sh` on `127.0.0.1:18139` (candidate) and
  `:18140` (parent), distinct disposable SQLite databases, PHP 8.5.12, and
  Chromium 157.0.8103.38 via Playwright CDP. Logged in over disposable HTTP,
  ran the actual helper and both tracked `javascript:` artifacts, and read
  SQLite with `mode=ro`. For held submissions, CDP delayed the original request
  before PHP and then continued it. IDs below are staging IDs; comparisons
  identified rows by their `RR2-` / `RR2B-` stems and metadata. Uploaded bytes
  were read over HTTP and checked against the staged files. All writes in the
  probes went to loopback staging.

## Frozen dispositions

| Finding | Disposition and evidence |
|---|---|
| `BLOCK-27` | **Closed (round 3).** Q1/A, Accounting/JAMB/2076, draft confirmed in A; B's real key-only Load kept the batch and `i=0`, stored D, ticked D and cleared B's confirmation. A's Start with radio A sent zero; hand-ticking D and retrying still sent zero with confirmation unchecked. Renewing Draft confirmation sent exactly one multipart D (`correct_option=3`, `autosave=1`, absent `is_active`); HTTP 302 and SQLite `#3004` verify D/inactive. Parent posted D before renewing (`#102`). Same-tab A→C cleared confirmation and sent zero. A separate unbatched manual load left that C inert; deliberate D handover set `how:'key-paste'` and Start refused for lack of batch identity, zero POSTs. `src/ui/ui.js:243–312,975–998`. |
| `BLOCK-29` | **Closed (round 3).** Both literal plain/table `[missing text]` captions have one leading block (`sourceNum:null`, `[20,21]`), exact clean Q20/Q21 fields and the advisory on both members in core and the stimulus build. The deployed helper showed the advisory on Q20 and after Skip on Q21, left the two-paragraph Constant Text sentinel unchanged and the radios unticked, and had only `ocrMeta`/`ocrQueue` after Load. The parent adapter lacks both advisories. Real native Save of the flagged Q21 after selecting B sent one POST; `#3005` active with clean D and the exact sentinel, PRG advanced to `i=2` and consumed its marker. In stimulus, the PNG was `Ready` at `20-21` in both missing variants; Start gave **0** POSTs and no rows. The plain no-placeholder control sent two multipart POSTs (302/302), scored A/B inactive in `#3022–#3023`, with the exact selected 93 B PNG on both (HTTP 200, SHA-256 `c368424860e9ac2ee0cc935a9f869168184f08a2f3d341b2229a6e3e423a1565`). `ocr_helper.js:20–25,92–115`; `core.js:1286–1309,1346–1397`. |
| `BLOCK-38` | **Closed on the literal media-free replay (round 2).** Stop with A's real Draft Q1 pending, release → only `#3006` (Q1/A inactive), log Q1, `i=1`, no lock/marker. B still showed Q1 (headless bring-forward produced no visibility event). Its native Save sent 0 POSTs, refused with “The list moved on”, filled Q2/C, and kept the pointer at 1. A newly opened tab also filled pending Q2/C. Only a second explicit Save from B submitted Q2/C (`#3007`, active manual), then `i=2` and log `[1,2]`. Parent instead submitted Q1/C as Q2, `#104` following `#103`. Single-item completed-batch Start control: only `#3024`; stale Start and reopen both sent zero, reopen `COMPLETE`. In the refusal path the OCR status still says book number 1 even after the native stem refreshes; the separate wrong-media regression is `BLOCK-44`. `src/ui/ui.js:243–287,1236–1261`; `save-flight.js:104–134`. |
| `BLOCK-39` | **Closed on the requested two-item replay (round 2).** Native Save Q1/A → `#3013`; actual Go to prompt `1` → Q1 and `i=0`; attempted Save sent zero additional POSTs, log stayed `[1,#3013]`, no marker, and it displayed `Saved as question #3013.` with enabled Save and correct Q2/`i=1`. Q2/C saved once through the real button without reload (`#3014`, active, 302; `i=2`). The same short circuit's terminal-item variant is a new `BLOCK-43`. `save-flight.js:121–165,380–387`; `ui.js:1061–1080,1250–1261`. |
| `BLOCK-40` | **Closed on exact input and controls (round 2).** Core, exported helper, and all three real Loads return `Which word order is correct?` / `Ninety / Eighty / Seventy / The notation D ) stays in Option D`, no duplicate or other flag. The parent returns `Seventy D) The notation / stays in Option D`. All three Loads also get the original `BLOCK-36` mention inside A, no-mention and mention-after-D variants (with `[20,21]`), true out-of-order physical `A/D/B/C`, and the literal D-91 `A )` repeat right. Existing mixed-case/selected-letter controls pass. Moving the in-text mention into C is separate `BLOCK-42`. `core.js:593–627`; `fixtures/{inputs,expected}/wrapped-option-d-repeat.*`. |
| `BLOCK-41` | **Closed (round 2).** Held native-button stimulus POST from unbatched Q1, 2085, option A; B's real helper Clear + Load installed the same fields at printed Q2/2084 with `i=0`. After release the one POST/302/row was Q1/2085 (`#3017`, active manual); only Q1 in the log; new Q2 stayed `i=0` and filled after reopen. Parent advanced replacement Q2 to `1` after saving only old Q1 (`#109`). Different-text, same-number control preserved replacement at zero (`#3018` original only); unchanged list advanced once (`#3019`). No replacement row persisted. Reopen displays 2085 from shared metadata, a previously specified non-goal, not used to establish identity. `save-flight.js:89–93,279–309`. |

## New blockers — first round

### `BLOCK-42` — A mention in Option C takes over the real D boundary

**Rule.** `docs/DECISIONS.md:1883–1891` says an option-body mention such as
`(see D. note)` “neither hides the real boundary nor re-orders the set.”
`docs/SPEC.md:224,237` requires that each option contain its own text. This is
new misparsing of an ordinary wrapped item that passed at `372bd43`.

**Reproduce.** Use the exact block below followed by complete Q20/Q21. The
real Load probes use `What is recorded on the invoice?` and `What happened at
the port?` with `Five / Six / Seven / Eight` on each. The standalone Q19 also
reproduces in core and `parseAll`.

```text
19. What was agreed in A. D.
A.
Ninety
B. Eighty
C. Seventy (see D. note)
D. Sixty
Use the diagram below to answer questions 20 and 21.
[diagram]
```

2.5.9 returns C=`Seventy (see D. note)`, D=`Sixty`. 2.5.10 returns
C=`Seventy (see`, D=`note) D. Sixty`, still with no flags, in core, exported
helper, and each real Load. The Q19 stem, A/B and the range `[20,21]` still
match, so a range check alone would miss it. The new exemption in
`src/parser/core.js:593–614` keeps the chosen D merely because C and the
mention are on the same physical line; the later real `D.` loses.

**Finite closure.** On this literal paste require the five exact native fields,
flags empty, one Q19 block and exact `[20,21]` in the full-paste case. Run
canonical core, exported helper, and real manual/stimulus/comparator Loads.
Require a failing-first direct regression plus the exact `BLOCK-40` inline
`D)`/later `D )` repeat, original `BLOCK-36` mention in A, and the no-mention,
mention-after-D and out-of-order controls. **Non-goals:** broader inline or
bracket grammar changes, or changing the accepted PC03 residuals.

### `BLOCK-43` — Revisiting the last saved item leaves it ready to save twice

**Rule.** `docs/SPEC.md:600–605` specifies advancing or `form.reset()` on
success; `:792–795` clears item-specific form state on settlement. The fix
releases the busy control but reports a completed queue with the saved item
still loaded and accepted as a new manual POST.

**Reproduce.** Fresh real Add page and current stimulus artifact. Load a
single keyed Q1/A, `RR2B-FinalGo First question about audit procedure?`,
Accounting/JAMB/2089 and `One unit / Two units / Three units / Four units`.
Native Save returns 302 and `#3015`, resets the text and leaves `i=1`. Go to
book number 1, then Save: zero POSTs, `Saved as question #3015.`, `All 1
questions done.`, `i=1`, one log entry and no marker. Yet Q1 and its metadata
remain filled and Save is enabled. Press the same button again without edits:
identical multipart Q1/A/active, 302, SQLite duplicate `#3016`, log
`[[1,3015],[null,3016]]`. Parent stops at the known `Saving...` busy failure
(`#108` only), so this duplicate path is new. The exact two-item control is
clean (`#3013–#3014`).

**Finite closure.** `src/bookmarklets/stimulus/save-flight.js:135–163` calls
`showOCR` after moving to the end; `src/ui/ui.js:800–804` only fills when an
item exists, and a subsequent `save-flight.js:115–120,135,184,218` treats the
retained form as unnumbered. On this literal single-item sequence require one
row and one Q1 log, no second POST after revisiting and trying Save again,
honest done/reset or explicit refusal, and no stuck busy state or uncertainty.
Keep the two-item `BLOCK-39` control and intentional fresh manual entry working.
Require a built-artifact regression and real Go to/native button/SQLite replay.
**Non-goals:** banning freshly authored manual saves or adding server idempotency.

### `BLOCK-44` — A stale tab attaches Q1's native media and explanation to Q2

**Rule.** PC01 `pc-01-product-separation.md:36–38` requires the product to
“refuse or safely reset stale incompatible state.” `docs/SPEC.md:792–795`
specifies clearing media and explanation when advancing. The supported native
media workflow must keep that state with the item the uploader selected.

**Reproduce.** Repeat the `BLOCK-38` two-tab batch, using `RR2B-Media` on the
same two stems, Accounting/JAMB/2088, key A/C. While B visibly shows Q1, select
`rr2-q1-only.png` (valid 2×2 red PNG) in the native `question_image` input and
type `Only Q1 uses this explanation.` into `answer_explanation`. A starts Draft
Q1, Stop while its POST is held, then release it. While pending, B's native Save
was refused as unconfirmed, no POST. After A saves Q1 (`#3020`, A/inactive, no
media), B's first stale Save sends zero, shows the “list moved on” refusal,
and fills Q2; the native PNG and explanation stay selected. The subsequent
button click saves Q2/C active as `#3021` with that exact explanation and the
Q1 PNG (HTTP 200, 93 B, SHA-256
`fa3d40ea4228c85959a080701aa87c3ca4c366d071218da41cadc57f5f8c0ad0`). This is
wrong ancillary data on an otherwise correct new item, distinct from the
literal wrong-item advance in `BLOCK-38`. CDP did not supply a decodable full
file multipart body; the exact explanation and upload are verified in the row
and served artifact, not inferred from the flash.

**Finite closure.** `src/ui/ui.js:98–135,258–265` refills only core form fields;
`src/bookmarklets/stimulus/save-flight.js:95–102,129–133,183–206` leaves old
native media preferred over the new item's plan. For the exact two-tab replay,
keep Q1's one correct row, refuse the stale action and do not transfer its PNG
or explanation to Q2. On the next valid action Q2's stem/status must describe
the pending item, and Q2 must have no old upload/explanation unless the user
explicitly sets those fields for Q2. Check actual row, served bytes on a fresh
Q2 attachment control, and zero stale POSTs; keep the media-free `BLOCK-38`
and current-item manual upload controls. Require real two-tab and generated
artifact regression evidence. **Non-goals:** cross-process locking, banning
native uploads, or deleting correctly associated in-memory plan attachments.

## Affected state and action matrix

**E** = real Chromium/PHP, **H** = direct source or generated-artifact harness,
**I** = inspected, **U** = unverified. The shared queue/index, key/batch/conflicts
and saved log are read from `localStorage`; confirmation, displayed fields,
native files and the RAM image plan belong to the tab. `ocrSaving` and
`autoLock` are shared; `owner.inFlight` is scoped to the form generation. The
server commits the multipart form, while queue advancement is a separate
client settlement step. The highest-risk transitions are recorded here.

| Action/boundary | Current / idle | Request pending | After settlement / stale or foreign |
|---|---|---|---|
| Key-only Load, radio change, confirmation, Start | E: same-tab correction, clear and re-confirm | I: already captured payload cannot be changed; per-item gate reevaluates before the next auto POST | E: real cross-tab D, old answer/consent refused, one renewed D; manual inherited key inert and deliberate unbatched key still gated. H: visibility-listener adoption. |
| Manual Save versus shared forward pointer | E: fresh Q2 and reopened Q2 fields | E: Stop while real Q1 held; B's manual Save refused against shared marker | E: plain stale click refused, explicit second click posted Q2; image/explanation carryover `BLOCK-44`. E: completed/reopened Start made zero POSTs. |
| Go to logged Q1 and Save | E: two-item and one-item, one log at retry | I: Go to guarded by same form's in-flight state | E: Q2 immediately savable after zero-POST skip; terminal stale form resaves (`BLOCK-43`); H: real bundle short-circuit regression. |
| Manual helper replacement during in-place save | E: unchanged queue advances | E: hold old Q1 multipart while another tab installs equal-text Q2 or same-number different text | E: read-only rows/log and reopened pending pointer; historical metadata refresh reproduced and not used as an identity check. |
| Caption / option Load, Attach, and save | E/H: two captions and flags, repeat and exact controls, new in-C regression | E: actual PNG attachment and clean two-row draft; I: loaded bytes captured in existing save transport | E: both missing variants zero auto POST with a `Ready` image, native flagged Save retains advisory-only behavior. H: carried wrap, key and parser controls. |

U/deferred: real bookmark-manager installation, owner Brave/Android behavior
(including physical tab hide and file lifetime), simultaneous arbitration in
separate processes, and live/target MySQL behavior. Headless `bringToFront()`
did not emit a visibility event on the literal stale Save case; the UI harness
separately executed the visibility-listener path in the generated artifact.

## Baseline, provenance, and externalize-first

| Command / path | Independent result |
|---|---|
| `node tests/runner.js`, `node tests/unit.js`, `node tests/ocr-helper.js`, `node tests/key-bookmarklet.js`, `node tests/single-source.js` | Node v26.13.0: **85** fixtures (0 fail/pending/orphan), **209 / 45 / 45 / 15**. The fixture runner invokes the canonical parser; the helper vectors at `tests/ocr-helper.js:785–812` call actual exported `parseAll`; the key vector at `tests/key-bookmarklet.js:1129–1140` runs the tracked bundle. |
| In-memory built-artifact red/green replay | Loaded `tests/unit.js:3658–3840` (the five appended async tests) using `Module._compile` at each real worktree's `tests/unit.js` path, cleared only earlier async test registrations with `asyncTests.length = 0`, and set `built:true` on the new tests' `uiHarness.createUI` options. Parent **151 pass / 5 fail**; candidate **156 pass / 0 fail**. This executes the actual old/new stimulus artifacts plus the harness doubles; the HTTP/SQLite checks above independently exercise the real form and server. Direct parent/candidate core and helper expectations also go red/green for `BLOCK-29`/`BLOCK-40`. |
| `node tests/underline-toolbar.js`, `node tests/question-preview.js`, `node tests/math-tool.js`, `node tests/render-markup.js`, `node tools/extract-bank.js --check` | **10 / 7 / 26 / 69**, all **7** bank output hashes. |
| `php tests/php-render.php`, `php tests/admin-question-store.php`, `php tests/cbt-question-order.php`, `php -l` over `deployed/*.php` | **33 / 8 / 14**, **7/7** lint on PHP **8.5.12** and target-series **8.3.32**. |
| After a GET of local `cbt.php` initialized SQLite: `EL01_STAGING_DB=<candidate SQLite path> EL01_STAGING_URL=http://127.0.0.1:18139 "$HOME/tmp/php83-review/php" tests/cbt-staging.php` | **7/7** against the real disposable route. The test and `deployed/cbt.php` have no latest-round delta. |
| `node src/build/build.js --check`, `node src/bookmarklets/key/build.js --check`, `wc -l`, stripped-body `node --check`, CR/`%HH` scan | Both bundles current, syntax-valid, one LF line apiece, no CR or `%HH`. Loopback HTTP GET bytes of both bundles, the core, and the helper from both staged revisions match `git show`. |
| `git ls-remote`, `git merge-base`, `git rev-parse`, `git diff --check` and `git diff --numstat --no-renames` | Exact target, no unrelated worktree changes, and clean fix/cumulative whitespace checks. Read-only `SELECT` and HTTP GET verified the rows and media above. |

**Provenance and approval.** D1 covers evidence and one new pair, `wrapped-option-d-repeat`
(`CONFIRMED`, `input_origin: doc`). The six lines in its input match the prior
review's literal paste; C/D and empty flags are transcribed from its expected
behavior. The parent reproduces the wrong C/D both directly and on all three
real Loads. The `question` fixture's low-level direct chunk includes `19.`;
all three native Loads exclude it. `git diff 372bd43..HEAD -- tests fixtures`
contains only that pair, two appended `tests/ocr-helper.js` checks, one appended
`tests/key-bookmarklet.js` check and the five appended `tests/unit.js` checks
(including a second `BLOCK-38` refusal test). No pre-existing assertion or
input was modified. D2 covers the core/helper/comparator pins and both rebuilds.

**`NOTE-9` — Handoff overstates the committed bundle test wiring.**
`docs/plan/README.md:338–339` (Externalize-first contract) requires “direct
production-path test” evidence; the fix handoff at
`pc-07-stimulus-first.md:505` says `unit (built: true)` for the save-flight
delta, but none of the five appended calls selects that mode in
`tests/unit.js:3658–3840`. They drive real source modules through mocks, and
earlier `built:true` cases still exist. Non-blocking because the explicit
in-memory artifact replay and actual staged artifact checks above directly
verify the frozen paths; no copied control flow was accepted in their place.
Distinguish those runs from the committed source-mode tests when handing off.

Readable production-file measurements below are LF lines/bytes from `git show`;
addition/deletion counts are from `git diff --numstat --no-renames`. The first
fix round is included in the cumulative counts.

| Path | Cycle base `793cb8f` LF/B | Parent `372bd43` LF/B | Candidate LF/B | This fix +/−; cumulative +/− | Responsibility, delivery, direct evidence |
|---|---:|---:|---:|---|---|
| `deployed/admin_questions.php` | 1057/62877 | 1057/62878 | 1057/62879 | 2/2; 2/2 | Site-root native page; only two token replacements at `:1050–1051`; lint, actual login/Add/native and in-place POSTs. |
| `ocr_helper.js` | 427/17473 | 127/4917 | 131/5221 | 6/2; 22/318 | Site-root manual adapter and panel; canonical advisory composition, no form Constant Text write or key/auto controls; helper suite and real Load/PRG. |
| `src/parser/core.js` | 1733/60722 | 2426/91154 | 2432/91574 | 8/2; 764/65 | Pure parser in both bundles and site asset; fixtures/direct core and real three-surface Load. |
| `src/ui/ui.js` | 1431/61701 | 1306/55061 | 1323/56002 | 19/2; 385/493 | Stimulus form/queue adoption, DOM and loop wiring; built harness and real two-tab actions. |
| `src/bookmarklets/stimulus/save-flight.js` | — | 403/17618 | 416/18647 | 44/31; 416/0 | Single-flight transport, marker/settlement/identity; stimulus build; real held/multipart saves and built test replay. |
| `src/bookmarklets/key/entry.js` | — | 613/25499 | 613/25500 | 1/1; 613/0 | Existing comparator key UI and transport, pin only in this round; key build and built Load. |
| `src/parser/parser.js` | 1337/50419 | 7/363 | 7/363 | 0/0; 6/1336 | Node facade only, identity suite, not inlined. |
| `src/build/build.js` | 258/7232 | 276/8377 | 276/8377 | 0/0; 25/7 | Stimulus build, not a deployed asset; direct check and single-source suite. |
| `src/bookmarklets/stimulus/autosave.js` | — | 603/25760 | 603/25760 | 0/0; 603/0 | Pure save/blocker/log policy, stimulus build and facade; direct unit and Start. |
| `src/bookmarklets/stimulus/image-plan.js` | — | 394/14990 | 394/14990 | 0/0; 394/0 | In-RAM pick/attach and image policy; stimulus build; real Attach and persisted PNGs. |
| `src/bookmarklets/key/boot.js` | — | 12/589 | 12/589 | 0/0; 12/0 | Comparator panel handover, key bundle only; actual activation and key suite. |
| `src/bookmarklets/key/build.js` | — | 54/1790 | 54/1790 | 0/0; 54/0 | Comparator assembly; direct check and single-source suite. |
| `experiments/key-bookmarklet/{boot.js,build.js}` | 12/599; 44/1372 | — | — | 0/0; 0/12 and 0/44 | Earlier experimental coupling removed by PC02, no deployment. |

Live-origin additions/deletions (`git diff --no-index --numstat` against the
dated source under `archive/live-sources/`): admin `96/85`, CBT `78/37`, answer
details `21/3`, OCR helper `55/45` (alternate `ocr_helper-2026-11-01.js`
`55/47`, `ocr_helper_deployed.js` `55/45`). All are within the 100-addition cap;
no exception is needed and no new module was introduced. Verified unchanged PHP
CSRF, PRG, option fields, flash, upload and schema by delta; no new storage key
or top-level queue shape. The manual adapter now carries pre-existing canonical
stimulus item metadata to generate advisory flags, with no control/transport
policy in core. The stimulus build inlines core → autosave → image plan → save
flight → UI; comparator inlines core → boot → entry.

**Manifest and excluded files.** All 20 paths' LF count, byte count and
SHA-256 match `docs/DEPLOYMENT.md:61–80`: seven deployed PHP files (`admin_questions`,
`admin_question_store`, `cbt`, `cbt_question_order`, `subject_display`,
`answer_details`, `render`); `ocr_helper.js`; `src/parser/core.js`;
`src/underline-toolbar.js`; `src/question-preview.{js,css}`;
`src/math-tool.{js,css}`; `src/owner-tool/render.js`; and
`deployed/sql/{01-constant-text.sql,02-constant-text-rollback.sql,03-english-lexis-structure.sql,04-english-lexis-structure-rollback.sql,README.md}`.
Chromium sees `core.js?v=2.5.10` before `ocr_helper.js?v=2.4.13`; HTTP hashes
match the manifest and both consumers pin core `2.5.10`.

- Generated `src/bookmarklet.js`: +1/−1, 178214 → 179171 LF bytes;
  SHA-256 `cbc3d8e07d1be1a8bc5d23f2ad2bd612cb72452b6ede03addb675082160a897e`,
  179170-byte URL hash `466c2b0e16cfde787e45036f9c63bea73de4d212bd81e2bc7fac473be73aaec5`.
- Generated `src/bookmarklets/key/bookmarklet.js`: +1/−1, 97287 → 97403 LF
  bytes; SHA-256 `56be7edb0caf9f35de06c6afc738d17c2c68a5c6983a6b502f33fd27c8b432a2`,
  97402-byte URL hash `dac0523caf50c4e7191b3ca40bac79e5cb87fbdb78ef1fd2bc9d43d7e5d01889`.
- Historical generated evidence: `793cb8f:experiments/key-bookmarklet/bookmarklet.js`
  (67469 B; removed), `ed96b11:src/bookmarklet.js` (119555 B; donor), and
  `9afe4f8:src/bookmarklets/key/bookmarklet.js` (75102 B; frozen rollback,
  SHA-256 `8660fe2c569748922c5ba0f5fb0d3849a77fc83f34df57f858ff157ff305acfd`).
- No change to archived migration sources, derived or supplied SQL, staging
  tools, or the raw root `admin_questions.php`, `answer_details.php`, `cbt.php`,
  and `cbt_practice.php` snapshots. No tracked `src/bookmarklet.min.js`.

## Handoff

**Review status:** complete, blocked on `BLOCK-42`, `BLOCK-43`, `BLOCK-44`
(round 1). **Commit readiness:** no; only this immutable review record may be
published to the fix branch on a separate explicit request before the VM fix
session. **Commit:** deferred. Desktop/Brave acceptance and the separate
reviewed key-only retirement diff remain external gates after settlement.
Both staging servers and Chromium were stopped after collecting evidence.

NEXT COMMAND: @docs/plan/prompts/fix-session.md fix cycle parser-convergence-2026-11 against 7f9c4a5 on scratch/cycle-review-fixes from docs/plan/reviews/parser-convergence-2026-11-cycle-re-review-2.md BLOCK-42 BLOCK-43 BLOCK-44
