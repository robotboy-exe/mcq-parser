# Parser Convergence 2026-11 — Phase 8 independent review

**2026-11-28 · OpenCode · Verdict: `BLOCK`.** The executable retirement and
byte-for-byte preservation checks pass. `BLOCK-45` is a documentation blocker:
the current product descriptions still present the retired path as active and
the supported stimulus path as historical. PC08 is not ready for scratch
integration.

## Exact target and authority

- Initial review of [PC08](../parser-convergence/pc-08-key-comparator-retirement.md),
  marked implementation `done` in the coordinator and phase map. The dedicated
  `ocr-parser-parser-convergence` worktree started clean at
  `4b2ad53896db76504140afd315503e044abde998` (tree
  `ec92559823c5e906331920350ff88a22c8206b45`), on
  `scratch/pc08-key-comparator-retirement`. No earlier Phase 8 record exists.
- `git ls-remote --exit-code origin` for the two scratch refs agrees with the
  local upstreams. `HEAD^` and `git merge-base HEAD origin/scratch/parser-convergence-cycle`
  both give the pushed cycle tip `ee3aafa09d2377f620053f39e16e42b241f5c566`.
  The range contains one commit. The [published cycle re-review](parser-convergence-2026-11-cycle-re-review-4.md)
  passed `b4aa9c6`, closing `BLOCK-44` and `FIX-7`.
- PC08 `:13–24`, `INTENT.md:39–59` and `docs/DECISIONS.md:1964–1967` record
  the owner's selection and narrow retirement authority. The device statement
  is the recorded owner confirmation; this review did not repeat a device
  install. There is no live-origin increase or new module requiring a Gate 1
  exception.

## Findings

### BLOCK-45 — Active product documentation has not retired the comparator

**Rule:** PC08 `:15–17` directs “remove the comparator and its active build,
test and documentation references, keeping the chosen bookmarklet byte-for-byte
intact.” `INTENT.md:41–55` defines “two supported products” and calls
`src/bookmarklet.js` “one supported stimulus-first bookmarklet.” This is an
explicit part of the retirement scope, even though it has no runtime effect.

**Reproduction:** Open the top-level `README.md` as the current usage guide for
`4b2ad53`. Its Architecture and Project layout (`:6–10,48–55`) call the tracked
`src/bookmarklet.js` a legacy artifact. Its current Status (`:108–124`) says
“three separate products” and presents the key bookmarklet's unfinished PC01
work and open `BLOCK-2`/`FIX-3` as the active gate. The latter had already
settled; the key files and their test are absent at this tip. The README is
unchanged from `ee3aafa`, so the omission is reproducible by `git diff
--exit-code ee3aafa 4b2ad53 -- README.md` and `git grep -n -E 'three separate
products|key bookmarklet keeps|legacy (generated )?bookmarklet' 4b2ad53 --
README.md`. The current spec likewise calls its bookmarklet behavior
“historical evidence” (`docs/SPEC.md:3–8,24–37`) and labels the flag and
Auto-Save sections legacy-only (`:617–619,685–692`), although `:200–207` already
names the supported stimulus contract. A reader following the current docs
does not get the retirement described by the package.

**Frozen closure, round 1.** Preconditions: read the current landing page and
behavior spec from the pushed PC08 retirement tree. Correct only the cited
active descriptions in `README.md` (Architecture, Project layout, Status) and
`docs/SPEC.md` (scope and bookmarklet labels). The landing page must identify
`ocr_helper.js` as the deployed manual helper, `src/bookmarklet.js` as the only
supported bookmarklet, point to the current PC08 gate or its review record, and
stop presenting PC01's closed findings as open or the comparator as current.
The spec must identify the applicable flags and Auto-Save behavior as stimulus
bookmarklet behavior and keep it separate from the deployed helper. A link to
the historical comparator or its pinned Git rollback is allowed. Required
evidence: show the failing candidate excerpts above, the corresponding
corrected excerpts and link targets on the fix ref, and a zero diff against
`4b2ad53` for supported sources, generated output, helper, PHP, tests,
fixtures and tools. Recheck the comparator is still absent and its `ee3aafa`
Git blob unchanged. Non-goals: rewriting dated history, changing the parser or
save contract, installing a bookmarklet, or retesting on the live site.

### NOTE-10 — The pre-publication workflow summary has aged

`docs/plan/README.md:669` requires “current-facing docs match implemented
behavior.” Its Phase 8 checkpoint and current stop (`:517,541–548`) and
`docs/plan/prompts/phase-map.md:20–24` still say the candidate has not been
published or is uncommitted. The branch is verifiably pushed at `4b2ad53`.
This is a workflow-text note: the handoff names an unambiguous ref and the
review target and working tree agree with GitHub, so neither the gate nor the
retirement behavior depends on that stale line. Refresh the current summary at
the next authorized handoff; the dated pre-publication handoff is evidence.

## Acceptance and executable evidence

| PC08 acceptance (`:53–60`) | Independent result |
|---|---|
| Comparator and executable references removed | **Pass.** `git diff --name-status ee3aafa HEAD`, `git ls-tree -r --name-only HEAD -- src/bookmarklets/key tests/key-bookmarklet.js` (empty), and a tracked non-Markdown/non-archive `git grep` for `bookmarklets[/\\]key`, `experiments[/\\]key-bookmarklet`, `key-bookmarklet\.js`, `KEY_(BUILD\|OUT)` and `__ocrKey` (no matches). At the base those executable references are in the comparator itself and `tests/{key-bookmarklet,single-source}.js`. On the candidate, the old `boot.js`, `entry.js`, `build.js`, and `bookmarklet.js` URLs all returned 404 in staging; admin, Load, and its generated stimulus activation requested none. The additional active-doc scope fails as above; dated PC01–PC07 records, the D-110 and D-113 history, and the pinned rollback command are evidence. |
| Supported bytes unchanged | **Pass.** `git show ee3aafa:src/bookmarklet.js \| cmp - src/bookmarklet.js`. `git diff --exit-code ee3aafa -- src ocr_helper.js deployed fixtures tools docs/DEPLOYMENT.md archive ':(exclude)src/bookmarklets/key'` was empty. The admin output loads core `2.5.11` followed once by helper `2.4.14`; both HTTP asset bodies and `src/bookmarklet.js` match their Git blobs. All 20 manifest rows independently match LF count, byte count and SHA-256 in both Git and the working tree (paths below). |
| Real stimulus build and Load | **Pass.** `node src/build/build.js --check` confirms the 181,587-byte URL matches sources. `wc -l` gives 1; stripped `node --check`, no CR and no `%HH` pass. Both new test groups execute the real tracked artifact via `tests/ui-harness.js:427–429`. Independent Chromium replay of all four vectors passed with no question POSTs. |
| Node baseline | **Pass.** Node 26.13.0: `node tests/runner.js` 86 (0 fail, pending or orphan), `unit.js` 214, `ocr-helper.js` 46, `single-source.js` 10, `underline-toolbar.js` 10, `question-preview.js` 7, `math-tool.js` 26, `render-markup.js` 69. `node tools/extract-bank.js --check`: all 7 slices/hashes, 2021–2026 and pre-2026. |
| PHP baseline | **Pass.** `php tests/php-render.php` 33, `php tests/admin-question-store.php` 8, `php tests/cbt-question-order.php` 14, and `php -l` on `deployed/*.php` 7/7, on each of PHP 8.5.12 and `$HOME/tmp/php83-review/php` (8.3.32). That 8.3.32 CLI also ran `tests/cbt-staging.php` with `EL01_STAGING_URL=http://127.0.0.1:18164` and its disposable SQLite `EL01_STAGING_DB`: 7/7. |
| Rollback and diff boundary | **Pass.** `git show ee3aafa:src/bookmarklets/key/bookmarklet.js \| sha256sum` matches the handoff. Stripped syntax and CR/`%HH` scan pass for the rollback too. The base comparator builder `--check`, its 46-vector suite, and the base 15-check single-source suite passed in the existing clean `ee3aafa` control worktree. The base suite exercises its own builder and reproduced identical bytes. `git diff --check ee3aafa HEAD` was clean and the remote cycle ref was still `ee3aafa` after testing. |

**Manifest enumeration:** `deployed/{admin_questions,admin_question_store,cbt,cbt_question_order,subject_display,answer_details,render}.php`;
`ocr_helper.js`; `src/{parser/core.js,underline-toolbar.js,question-preview.js,question-preview.css,math-tool.js,math-tool.css,owner-tool/render.js}`;
`deployed/sql/{01-constant-text.sql,02-constant-text-rollback.sql,03-english-lexis-structure.sql,04-english-lexis-structure-rollback.sql,README.md}`.
Each named row was compared to its digest in the unchanged `docs/DEPLOYMENT.md`
and checked byte-for-byte against both revisions.

**Test inventory and provenance.** `tests/single-source.js:86–225` keeps ten
checks from the base: canonical definition scan; core/facade export identity;
named autosave facade additions; no facade parser; autosave policy boundary;
stimulus module assembly; one line/syntax/one current core; no percent escape;
artifact/core parser parity on the same inputs; and stimulus builder `--check`.
The five removed checks address the **key artifact only**: current core inlining,
one-line/syntax/current-core shape, percent escapes, parity, and key builder
`--check`. No fixture or expected JSON changed. PC08 makes no claim that the
retired suite's 46 checks were all ported.

| Added stimulus Load vector | Independent expectation and result |
|---|---|
| `V10` (`tests/unit.js:2524–2545`) | PC07 `:24` and its [original review](parser-convergence-2026-11-phase-7.md#carried-pc04-findings-frozen-scope): `25 in the table is the cash deposit.` excludes Q25. Exact Q19 stem and `one/two/three/four`, no flags, `[20,21,22]` for the block and `needsImage`, displayed `20-22`. |
| `V11` (same group) | PC07 `:25`: `25 in the same section.` includes Q25. Same Q19 fields/no flags; `[20,21,22,25]` for the block and `needsImage`, displayed `20, 21, 22, 25`. |
| `BLOCK-40` (`tests/unit.js:3935–3951`) | `fixtures/{inputs,expected}/wrapped-option-d-repeat.{txt,json}` (doc transcription from cycle re-review 1): `Which word order is correct?` / `Ninety`, `Eighty`, `Seventy`, `The notation D ) stays in Option D`; no flags. |
| `BLOCK-42` (same group) | `fixtures/{inputs,expected}/wrapped-option-c-mention.{txt,json}` (doc transcription from cycle re-review 2): `What was agreed in A. D.` / `Ninety`, `Eighty`, `Seventy (see D. note)`, `Sixty`; no flags. |

The V10/V11 inputs use the same intro literals and targets as
`ee3aafa:tests/key-bookmarklet.js:1078–1104`; the new range probes omit that
suite's key footer. The field literals are manually stated, not obtained from a
parser to serve as expectations. The independent Chromium checks clicked the
actual Load controls from the served `javascript:` URL body. All four kept
`i=0`, no answer tick and zero POSTs; the helper's independent `BLOCK-40`
Load preserved a manually supplied Constant Text sentinel.

## Externalize-first measurements

Independent `git diff --numstat --no-renames ee3aafa HEAD` and LF/byte counts
from `git show <ref>:<path>`. The three readable production/tool paths below
are the entire non-generated production delta. No new module or entry-point
wiring was added.

| Path | Base LF / bytes → final | +/− | Responsibility, deployment and direct evidence |
|---|---:|---:|---|
| `src/bookmarklets/key/boot.js` | 12 / 589 → absent | 0/12 | Former panel handover, in the comparator only; real base artifact suite and rollback activation. |
| `src/bookmarklets/key/build.js` | 54 / 1,790 → absent | 0/54 | Former assembler, repo-only; real base `--check`. |
| `src/bookmarklets/key/entry.js` | 613 / 25,500 → absent | 0/613 | Former key UI, queue and save behavior, bundled only; base artifact suite and staged Load. |

The other executable delta is test-only: `tests/key-bookmarklet.js` 1165/55591
→ absent (0/1165); `tests/single-source.js` 243/12211 → 228/11418 (55/70);
`tests/unit.js` 4030/183950 → 4072/186221 (42/0). The 11 Markdown changes are
`AGENTS.md`, `INTENT.md`, `docs/{AGENTS,BUILD,DECISIONS,SPEC,STATUS}.md`,
`docs/plan/README.md`, the PC08 handoff, and `docs/plan/prompts/{README,phase-map}.md`.
No unrelated diff was present in the candidate or review worktree.

Unchanged boundary: `src/build/build.js:4–10,223–246` assembles core (2451/92511),
autosave policy (603/25760), RAM image plan (394/14990), save transport and
settlement (424/19200), then UI (1372/58294); its own size is 276/8377. The
7/363 Node facade is excluded from that build. Root helper (131/5221) is the
manual adapter serving `deployed/admin_questions.php` (1057/62879). The staged
runtime and the real artifact checks above execute those paths. With identical
retained blobs, PHP CSRF/field names, four-option validation, PRG and success
text, asset pins, and browser storage schemas are unchanged. `git diff --no-index
--numstat` against the live-origin admin, CBT, detail and helper snapshots gives
96/85, 78/37, 21/3 and 55/45 respectively (helper alternatives 55/47 and
55/45); all are unchanged and within the cap.

**Excluded artifacts:**

- Removed generated `src/bookmarklets/key/bookmarklet.js`: 1 LF / 97,964 B →
  absent (0/1); Git rollback SHA-256
  `669607bfc0b011c096d9b07207572e5e9f14764f184a48476b3427c0194caf36`.
- Retained generated `src/bookmarklet.js`: 1 LF / 181,588 B (0/0); SHA-256
  `b1ac149c70f380baca55bdd0eeeaad7afae9e20b26ac8836375274202e81fd3f`.
  `src/bookmarklet.min.js` is not tracked and was not used.
- `archive/` (including the four live-origin snapshot families and archived
  migration sources), supplied root PHP snapshots and SQL dumps: no diff.

## Independent boundary probe and scenario matrix

Chromium 157.0.8103.38 via CDP, actual logged-in admin page (HTTP login),
PHP 8.5.12 and disposable SQLite via `tools/start-phone-staging.sh` on loopback
`:18164`. The base artifact came from `:18165`; both HTTP copies matched the
Git objects before activation. No browser/runtime behavior was reimplemented.
`ocrQueue` and `ocrMeta` are shared across page loads; the manual adapter
reads the pointer and ignores key storage (`ocr_helper.js:59–74,89–130`). The
old comparator wrote `ocrPaste` in session storage, `ansKey` and unbatched
queue `how` (`ee3aafa:src/bookmarklets/key/entry.js:67–74,508–542`). The
stimulus uses `batchId`/`ansKeyBatch` or deliberate unbatched `how: 'key-paste'`
for ticking and keeps DOM and save-flight ownership on the live form. An
in-place save logs and advances only after settlement (`src/ui/ui.js:19–23,93–97,
162–175,997–1064,1204–1250,1270–1369`; `save-flight.js:174–226,258–332`).

**Highest-risk retirement interaction:** a valid key and queue from the old
product coexist with the new panel. In the exact Git rollback artifact, loaded
book Q7/Q8 with key B/D and skipped to `i=1`. After a fresh page load the
helper still showed Q8 with no radio selected. On stimulus activation the same
unbatched queue (`how:'divider'`) and stored key survived; the panel said the
key belonged to another list, did not tick D, and Start refused with “This
queue has no batch identity. Paste the questions again.” A deliberate key-only
paste `7. C / 8. A` (one line per answer) kept `i=1`, ticked A for Q8, set
`how:'key-paste'` without creating a batch, and left automatic save blocked.
A second activation kept one panel, Q8/A and the same pointer. There were zero
POSTs through this sequence.

| Action | Idle/current | Pending request | After failure or settlement | State from another product/session |
|---|---|---|---|---|
| Resolve/build or recover artifact | **Executed:** sole current builder, four absent candidate URLs, exact Git rollback built and run. | **Unreachable:** Git and `--check` do not run in the page. | **Inspected:** `--check` compares bytes and exits on a stale output. | **Executed:** base and candidate stimulus URLs compare equal; rollback runs separately from the supported install. |
| Activate/re-enter stimulus | **Executed:** manual panel → chosen URL; same-page repeated stimulus activation. | **Executed:** reactivated during held retry, original `ocrSaving.num=11`, one flight, Start and Save disabled. | **Executed:** retry adopted; Q12/C displayed, one Q11 log entry and pointer advance. | **Executed:** old comparator → page reload → stimulus, restoring Q8 with no foreign radio tick. |
| Manual Load/Clear or stimulus full/key-only Load, Dry/Start | **Executed:** manual clear/load; four stimulus full Loads and automatic dry outcomes. | **Inspected:** stimulus Load/Reset/Skip guard `busySaving()`; checked Start disabled in flight. Native PRG leaves the old document. | **Executed:** key-only Load after the no-batch refusal; **harness:** dry invalidation and Load during the post-save wait. | **Executed:** stale-but-valid old key, then deliberate correction; separate manual reload and Load ignoring a complete stimulus key at the same printed numbers. |
| Save with the supported products | **Executed:** native PRG `302`, exact `#3006` success flash and `i=1` for Q12 after reload. | **Executed:** original in-place retry held then forwarded once; no extra POST on re-entry. | **Executed:** bad PNG real PHP `200` rejection stayed at Q11 with no saved log or marker. Corrected retry `302` saved `#3005` once and cleared marker; Q12/C was ready. | **Executed:** after explicit key correction, in-place save of inherited Q8/A settled as `#3004`, `i=2`, with no stale media. |

Read-only SQLite query for `PC08 %` verified exactly `#3004` (2087/Q8/A),
`#3005` (2086/Q11/B), and `#3006` (2085/Q11/C), all active, Accounting (16) /
JAMB (3), exact four `One unit`–`Four units` options, no uploaded media or
explanation. Only the native row stored its hand-entered Constant Text. The
rejection and the released retry were separate wire requests, and only the
retry persisted. Both staging servers and the review Chromium profile were
stopped. Physical bookmark-manager installation and owner Brave/Android, live
deployment, auto-upload replay, and deliberately running the retired and
supported bookmarklets concurrently in the same document were not tested here.

## Handoff

**Review status:** complete; `BLOCK-45` is open in round 1; `NOTE-10` is
non-blocking. **Commit readiness:** hold PC08 scratch integration pending the
documentation fix and independent re-review. **Commit:** deferred; only this
review record is new. Publish this record separately to the package branch so
the VM can pull the evidence, then run the focused fix session below.

NEXT COMMAND: @docs/plan/prompts/fix-session.md phase 8 BLOCK-45
