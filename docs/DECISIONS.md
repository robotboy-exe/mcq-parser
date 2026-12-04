# Decisions

Why the unusual implementation choices exist. Each entry is evidence-based
(`archive/migration-docs/*.md`, `src/parser/parser.js`, `src/ui/ui.js`); no
new rationale is invented. Where sources disagree, the disagreement is stated.

## D-01 — Reuse the existing form instead of a separate importer

**Choice.** Inject a UI into `admin_questions.php` and save through its form.
**Why.** The documented project is a paste-and-fill helper on the existing
Add-a-New-Question page. The migration docs repeatedly state not to change the
PHP or field names.
**Risk.** Depends on page classes (`admin-field`, `admin-btn`, `admin-alert`,
`admin-error`), the `save_question` action, `correct_option` radios, and the
exact success flash text.

## D-02 — Remove the live helper and legacy panels first

**Choice.** Remove `script[src*="ocr_helper.js"]`, the old `#ocr_input` panel,
and `#ans_panel` on injection.
**Why.** This lets the bookmarklet override the deployed helper without
redeploying server files (qwen-2 D01).
**Risk.** Removing the script tag does not unregister listeners it already
attached; repeated injection can create another interval and DOM (claude §8
issue 9; qwen-2 R12).

## D-03 — Refuse `edit=` pages

**Choice.** Alert and return unless the add form exists and the URL has no
`edit=`.
**Why.** Automation targets only `save_question`; editing existing records is
out of scope (qwen-2 D02).
**Risk.** None documented beyond the tool being unavailable for edits.

## D-04 — Keep the option regex permissive instead of a lookbehind

**Choice.** `OPTION = /(?:^|\n|\s)([A-F])[^\S\n]*[.)][^\S\n]*|\n\s*([A-F])\s+(?=\d)/g`
with dual capture groups.
**Why.** A lookbehind version produced false positives on prose letters
(`A 5 year old`, `A good example`). The strict newline-only dotless branch
stops leading articles becoming options (qwen-2 D03, D07). Branch 1 keeps
inline options working after an initial over-strict version broke them
(qwen-2 D06).
**Risk.** The dotless exception is newline-only and digit-only. Adding `^`
back to that branch previously caused the duplicate-A regression; removing the
whitespace-prefixed dotted branch breaks inline questions. The trailing
whitespace-consumption interaction is the mechanism behind blank-`C.`
absorption (qwen-2 R01).

## D-05 — Preserve newlines in `raw`

**Choice.** Normalize line endings and horizontal runs but do not collapse all
whitespace before option matching: `raw = text.replace(/\r\n?/g,'\n')
.replace(/[^\S\n]+/g,' ').replace(/\n{3,}/g,'\n\n')`.
**Why.** The dotless branch depends on a newline. A blanket `\s+ → ' '` before
matching previously broke it (qwen-2 D05, R03; INV-09).
**Risk.** Extracted slices are still collapsed later by `clean`, so newlines
inside option text are lost.

## D-06 — `[^\S\n]*` after the option label

**Choice.** Consume horizontal whitespace, not line breaks, after a label.
**Why.** With `\s*`, a blank `C.` line swallowed the following `D.` label,
producing a misleading "option D missing" (claude §5.2, §9).
**Risk.** Option text on the following line only attaches because slicing runs
to the next marker; changing this interaction can resurrect the blank-option
bug.

## D-07 — No absorbed-option post-processor

**Choice.** The baseline C has only the `[^\S\n]*` regex; the earlier
post-processor is absent.
**Why.** It was removed because it barely matched with its escaping and would
have split `Vitamin C.` incorrectly if fixed. The main splitter already handles
A–F, and `[^\S\n]*` fixes the blank-`C.` case (claude §5.4, §9).
**Risk.** Arbitrary absorbed-label repair is intentionally given up. A
reintroduced post-processor must be rewritten with correct escaping and tested
against `Vitamin C.` and `Vitamin B-12` (INV-22, INV-25).

## D-08 — Loose E/F fallback

**Choice.** If E is missing and D exists, accept a line after D that starts
with lone `E` + whitespace + text; F similarly after E.
**Why.** OCR often writes `E Abraham` without a dot. Without fallback, D went
blank when the key said E, or the E text stuck to D when the key said A–D
(claude §9).
**Risk.** A continuation line in D starting with `E ` or `F ` (for example
`F = ma`) can be mistaken for a new option. Limited to after D/E, which
reduces but does not remove the risk (claude §5.3).

## D-09 — Always merge E/F into Option D

**Choice.** With a key, E/F replaces D and ticks D. Without a key, E/F is
appended to D as labeled text; nothing is ticked.
**Why.** The page has exactly four option fields and `correct_option` 0–3.
There are no E/F radios (claude §9; qwen-2 D10; INV-27, INV-30). The original
PHP (`admin_questions.php`) confirms the four-option rule and 0–3 range, so this
is recorded as a hard server constraint; the lossy overwrite of D is a side
effect, not the framing.
**Risk.** Lossy: D's original text is overwritten when E/F is the key answer;
appended E/F text can make D exceed 500 characters; `option_d` is a single-line
input, so the `\n\n` separator is stripped (confirmed by the archived form).

## D-10 — Never pre-tick an answer

**Choice.** Clear all `correct_option` radios on every fill; tick only when the
key supplies an answer.
**Why.** The form defaults to Option A. An unkeyed question must be answered
manually, not accidentally saved as A (claude §4; INV-29).
**Risk.** None documented; `tick()` can still override a manual selection when
the queue index changes.

## D-11 — Numbering guard `n > last && n <= last + 5`

**Choice.** Keep a marker only if it advances the sequence by 1–5.
**Why.** OCR text contains years, page numbers, and verse numbers that look
like question markers. The +5 window allows minor OCR numbering errors (qwen-1
gaps §5; qwen-2 D-log).
**Risk.** Real gaps larger than 5, restarts at 1, or OCR digit errors cause
markers to be skipped and text to merge into the previous question. The docs
require gap/repeat *flags*; the code only skips (INV-24, qwen-2 R08).

## D-12 — Section split order: divider → key-only → header → structure → none

**Choice.** Stop at the first matching heuristic; the boundary line is included
only if it is key-like or has ≥2 inline pairs.
**Why.** It covers the observed key layouts: explicit divider, all-key paste,
`ANSWERS`-style header, and a structural run after the last question. It was
judged better than B3's alternative algorithm (claude §9).
**Risk.** The order is fragile. A false divider/header can split a question;
a missed header can leave key lines in the question stream (claude §5.9;
INV-25 is about the post-processor, not this order).

## D-13 — Key is replaced or cleared by each questions paste

**Choice.** A paste with questions replaces the old key; with no detected key
it deletes the old key. A key-only paste keeps the queue.
**Why.** The user's stated rule: an answer key is relevant only in the moment.
Mid-queue correction is supported by pasting only the key (claude §9, §7).
**Risk.** A questions paste with a missed key section silently clears a good
key. Key persistence across reloads is resolved: the key is read from `ansKey`
and survives reloads (user decision, D-25). (INV-32, INV-33.)

## D-14 — Reset Queue leaves the key intact

**Choice.** `queue = { items: [], i: 0 }`; `ansKey` is untouched.
**Why.** This is the implemented behavior and the resolved product decision
(user decision, D-26): Reset is queue-only, and "Clear saved key" remains the
explicit key-clearing action (claude §8 issue 4; INV-34).
**Risk.** A user who expects Reset to clear everything may be surprised; the two
buttons are deliberately separate.

**Superseded by D-30 (Auto-Save).** Reset now also clears `ansKey`,
`ansKeyBatch`, `ansKeyConflicts`, and `queue.batchId`.

## D-15 — Header limited to first 3 lines; first `20\d\d` wins

**Choice.** Join the first 3 lines, uppercase them, take the first `20\d\d`,
and infer the subject from that header.
**Why.** It matches the documented OCR header layout, e.g.
`IMPROVISED C. R. K. QUESTIONS FOR 2021` (qwen-2 D13).
**Risk.** A copyright/reference year in the header can be written as
`exam_year`; a header longer than 3 lines or a typo like `2O21` yields no year.
The UI does not validate the 1900–2100 range (EC-44, EC-61; qwen-2 R14).

**Year range superseded by D-66.** The same first-three-lines rule now accepts
1900–2099; the false-positive risk remains.

## D-16 — Subject fuzzy matching, with a CRK→CRS alias

**Choice.** Try the CRK/`C.R.K.`/`CHRISTIAN RELIGIOUS` alias first; otherwise
score options by containment then word overlap.
**Why.** The paper label and the database subject name differ; the fuzzy path
handles headers that do not use an alias (qwen-2 D13).
**Risk.** Containment/overlap can still pick the wrong subject for names that
share words. On the current list, `English (Oral)` and `English Language`
resolve correctly, and CRK selects `CRS` (id 14); new or renamed subjects can
reintroduce collisions (EC-41/INV-43; qwen-2 R13).

## D-17 — `FIXES` for three OCR typos only

**Choice.** Correct `govemment`, `persidential`, `resposible` in the question
part before parsing.
**Why.** These were recurring OCR errors observed during development
(qwen-2 D-log).
**Risk.** The list is not general. Other misspellings (`convenant`, `Raphel`,
`centirion`, etc.) are deliberately not repaired; adding fixes changes question
text and must be intentional (qwen-2 §7).

## D-18 — Save via `fetch` + success-text match, not a page reload

**Choice.** Intercept submit in the capture phase, POST `FormData(form)` to
`location.href`, and detect success by
`/Question saved successfully \(Question ID: (\d+)\)/`.
**Why.** It keeps the queue state on the page, preserves the CSRF token and
action, and advances automatically (qwen-2 D12; claude §9).
**Risk.** Coupled to the exact flash wording. The archived PHP confirms the PRG
flow: it stores `cbt_admin_flash`, redirects with `Location`, and renders the
flash in the redirected page, so the fetched response does contain the success
text (INV-49 resolved; `admin_questions.php`). Still do not change the detector
without updating the server contract (qwen-2 H07).

## D-19 — 600 ms polling of the queue index

**Choice.** Re-run `tick()` whenever the persisted queue index changes.
**Why.** It re-ticks after Skip/save without requiring an event from the form.
**Risk.** It can overwrite a manual radio choice when the index changes. It
does not clean itself up on repeated injection (claude §9; qwen-2 R12).

## D-20 — Flags are advisory

**Choice.** Show all flags in `#ocr_status` but never block load, queue
advance, or save.
**Why.** Human review is expected; the operator can skip or correct a question
(qwen-2 D09).
**Risk.** A malformed question can be saved if the operator ignores the flag;
server-side validation then decides.

## D-21 — Shared `localStorage` key names

**Choice.** Use `ocrQueue`, `ocrMeta`, and `ansKey` with the documented shapes.
`ocrSubmitted` remains a shared key name but the bookmarklet no longer touches
it (D-22).
**Why.** They enable reload-safe bulk entry and a key keyed by printed book
number (qwen-2 D11).
**Risk.** Storage is origin-wide and shared with the live `ocr_helper.js`;
renaming or reshaping these keys can affect both tools (INV-55; qwen-2 R15).

## D-22 — `ocrSubmitted` is no longer handled

**Choice.** The bookmarklet does not read, write, or delete `ocrSubmitted`.
**Why.** Its writer is not in any supplied code. The deployed helper shares the
same queue storage, so a stale flag could have advanced the bookmarklet's queue
unexpectedly. The user decided the bookmarklet should be self-contained
(D-27).
**Risk.** If the deployed helper relies on the bookmarklet to consume its flag,
that handoff no longer happens. No supplied code writes the flag.

## D-23 — Build produces a single-line `javascript:` URL

**Choice.** Concatenate parser + UI + bootstrap, strip blank lines, trim each
line, join with spaces, wrap in `javascript:(function(){try{...}catch(e){...}})();`.
**Why.** It runs from a bookmark, so it must be one line and contain no `//`
comments that would truncate the URL (claude §10; INV-05).
**Risk.** Trimming lines is only safe because the source has no meaningful
leading/trailing whitespace inside template literals; a future multi-line string
could be altered by the build. Always edit the modules, not the generated file.

## D-24 — Force `is_active` on

**Choice.** Check the `is_active` box in `fillForm` and again immediately before
submit, so every imported question is saved active.
**Why.** User decision: imports should go live immediately rather than depending
on the form's remembered state.
**Risk.** An unreviewed question is visible to students as soon as it is saved.
The server records `is_active` from the checkbox (`admin_questions.php`), so the
forced state is authoritative.

**Superseded by D-31 (Auto-Save) for auto saves and by D-39 for active mode.**
Manual saves remain active; draft auto saves remove `is_active`, active auto
saves set it, and both verify the result.

## D-25 — The key persists across reloads

**Choice.** Read `ansKey` at boot; do not clear it on load.
**Why.** User decision: a reload mid-queue must not lose the key.
**Risk.** A stale key remains until a questions paste replaces it or the user
presses "Clear saved key".

## D-26 — Reset Queue kept the key (superseded by D-30)

**Choice.** Reset clears only the queue; the key stays.
**Why.** User decision: key clearing is the separate "Clear saved key" action.
**Risk.** Users who expect a full reset must use both controls.

**Superseded by D-30 (Auto-Save).** Reset now clears the key and batch identity.

## D-27 — Do not consume the legacy `ocrSubmitted` flag

**Choice.** Remove the boot-time read/delete/advance block.
**Why.** User decision: both tools share queue storage, so an old/stale flag
could skip a question. Nothing in the bookmarklet writes it.
**Risk.** Any external helper that relied on this bookmarklet to consume its
flag no longer gets that behavior.

## D-28 — B1/B2/B3 mapping

**Choice.** Treat the supplied root files as B1 = `first.js`, B2 = `third.js`,
B3 = `second.js`; archive them as `archive/legacy-bookmarklets/b1.js`,
`b2.js`, and `b3.js`.
**Why.** B3 is the only file with `splitCombinedText` and no key-only path; B2
has `splitSections`, "Show paste box", and the Reset bug; B1 has no "Show paste
box" and the weaker `splitCombined` splitter with correctly escaped
option-splitting. The original filenames did not encode this order.
**Risk.** None for the baseline: `trusted-variant-C.js` remains the merged
artifact built from B2, and the archived B files are reference-only.

## D-29 — Numbering-gap flags go on the following question

**Choice.** After parsing, if a kept marker jumps by more than 1, add
`question N missing (numbering gap)` (or a range) to the later question's flags.
**Why.** The operator sees the warning when the queue reaches the question
after the gap, which is where the missing sequence becomes relevant. It keeps
the advisory-only rule: nothing is blocked.
**Risk.** A real restart or OCR digit error can produce a false gap flag; a
repeat, backwards marker, or jump greater than 5 is still silently skipped and
does not produce this flag.

## D-30 — Reset Queue also clears the key and batch identity

**Choice.** Reset sets `queue = {items:[], i:0}`, deletes `ansKey`,
`ansKeyBatch`, and `ansKeyConflicts`, and therefore removes `batchId`.
**Why.** Auto-Save treats a key as relevant only to the batch it was loaded
with. A leftover key with no queue is a legacy state that must not be
auto-saved. Supersedes D-14 and D-26.
**Risk.** A user who expected Reset to preserve the key must re-paste it. The
separate "Clear saved key" action still exists.

## D-31 — Draft auto saves inactive; manual stays active

**Choice.** `fillForm`/`showOCR` tick `is_active` only on the manual path. The
manual submit ensures `is_active=1`. Draft auto deletes `is_active` from the
`FormData`, sets `autosave=1`, and verifies the edit page after a save; active
mode is D-39.
**Why.** Auto-save creates drafts for review; the ordinary manual import remains
immediately active. Supersedes D-24 and the forced-on half of INV-50, and is
superseded in part by D-39 for active mode.
**Risk.** Auto depends on the browser verification to catch a server or form
that changes the state; the verification result can be unknown.

## D-32 — Batch identity and legacy blocking

**Choice.** A questions load creates `queue.batchId` and, when a key is present,
`ansKeyBatch = queue.batchId`. A key-only paste attaches to the current queue's
batch id or deletes `ansKeyBatch`. A queue without `batchId`, or a key whose
`ansKeyBatch` does not match, is legacy: manual use works, auto is blocked.
**Why.** It prevents an old key from being paired with a new queue and gives the
saved log a batch scope.
**Risk.** Existing stored queues become manual-only until the user re-pastes the
questions. Adding `batchId` is additive but changes the `ocrQueue` shape.

## D-33 — Auto-save is opt-in, gated, and never retries

**Choice.** Auto-save starts only from a click after the batch confirmation is
ticked. It re-checks every gate before each save, writes `ocrSaving` before the
request, clears it only on a definite result, and treats an unknown result as
ambiguous and stops.
**Why.** A draft save must not duplicate questions or silently continue after an
uncertain response.
**Risk.** An interrupted save leaves a marker that blocks Start until the user
checks the list and clears it. A hidden tab or a second tab pauses the run.

## D-34 — Duplicate safeguards stop the run

**Choice.** If the question number is already in this batch's saved log, or a
recent table row has the same normalized subject, exam year, category and
question text, auto stops and shows the reason. It does not silently skip. A
long row is the server's first 139 characters plus `…`; a truncated row of at
least 40 characters matches by prefix, an untruncated row only on the full
text. A row with an unreadable year or category is treated as unknown for that
field and falls back to subject and text.
**Why.** The user chose visibility over speed. A silent skip can hide a real
duplicate. Scoping by year and category allows deliberate cross-year and
cross-category copies.
**Risk.** The check only covers this run/log and the loaded 20-row page; it
cannot catch a duplicate saved long ago. A missing row year or category makes
the check broader, not narrower.

## D-35 — Full-line comments, no `%` in the bookmarklet

**Choice.** Full-line `//` comments are allowed in the modules and stripped by
`build.js`. Inline `//` comments remain forbidden. The build fails if the final
bookmarklet contains `%`; the one inline `width:100%` was removed because the
admin page CSS already sets it.
**Why.** The spec asks for readable commented source, but `//` truncates a
`javascript:` URL and `%` can be decoded by a bookmark manager.
**Risk.** A future template literal with a line starting `//` would be stripped;
keep template literals single-line or avoid a leading `//`.

## D-36 — `parseKeyDetailed` shares the key matcher

**Choice.** Add `parseKeyDetailed(text)` returning `{key, conflicts}`. `parseKey`
returns only `key`, built by the same matcher. Conflicts are repeated numbers
with differing letters; identical repeats are not conflicts.
**Why.** Existing readers and fixtures keep the plain map, while auto-save can
block an ambiguous key.
**Risk.** Conflicts are cached in `ansKeyConflicts` so a reload cannot hide
them; that is an additive storage key.

## D-37 — Parser flags E/F options

**Choice.** `parseQuestion` adds `E/F options present` when `q.e` or `q.f` is
non-empty.
**Why.** Auto-save must not send an E/F question through the four-option form;
the flag makes the reason visible to the user and lets the gate block it.
**Risk.** Every E/F question now shows an advisory flag in manual mode. The
existing E/F fixtures must expect it.

## D-38 — The uploader owns the media decision

**Choice.** Remove the `NEEDS_PICTURE` word list, the `needs-media` blocker,
and its test. Keep the `file-attached` blocker. Diagram, figure, graph, table,
passage and similar words no longer block auto-save.
**Why.** The uploader decides whether a batch needs images. Guessing from words
is redundant and causes false stops. A future media feature must use an
explicit uploader signal, not text guessing.
**Risk.** A batch that genuinely needs an image can be auto-saved without one
if the uploader does not attach it. The explicit file check still refuses when
a file is already chosen.

## D-39 — Active mode is fixed per run

**Superseded in part by D-51.** The default is now active and the two
confirmations have collapsed to one mode-aware tick. The rest of this decision
stands.

**Choice.** The active choice is an in-memory checkbox that is never persisted.
The selected mode is captured in `runMode` at Start and a change during a run is
a blocker. Active auto saves set `is_active=1` and `autosave=1` and verify that
the edit page is active; draft auto saves keep deleting `is_active` and verify
that it is inactive. Manual saves are unchanged and remain active. The saved log
records `mode`, and the saved-list suffix names active, inactive, mixed,
wrong-state, and unverified results. The AS-07 two-consecutive-unverified stop
still applies in both modes.
**Why.** Canonical replication needs batches live immediately, but the mode must
not change under a running loop. The mode is client-side only; it adds no server
change and no new storage key (the `ocrSavedLog` entry gains `mode`).
**Risk.** Active questions are visible to students as soon as each save lands;
a wrong-state check stops the run but cannot undo a save. Old saved-log entries
have no `mode`; they are treated as manual when `inactive === false`, otherwise
draft, so an old verified-active auto save shows as active/manual.

## D-40 — Guarded boundary salvage before question split

**Choice.** Add `salvageNormalize` and `splitSectionsWithSalvage`. The repair
only inserts missing question and option boundaries (a mid-line `N.` before a
capital/quote/paren, a spaced numbered start before a capitalized word, and a
fused `A.`–`F.` label after lowercase text or punctuation). It runs on a copy,
compares against the strict result, and is accepted only with at least 2
inserts and strictly more question chunks. Accepted items get the advisory
`OCR boundaries repaired; verify question and option split` flag.
**Why.** The archived hostile block fused most question numbers into preceding
prose, so the strict parser produced 2 chunks instead of 12. The user otherwise
had to repair the paste by hand. A gated second pass recovers the boundaries
without changing clean bank text; all five bank slices are byte-identical with
zero inserts.
**Risk.** The insert heuristics can split prose that merely looks like a
numbered item or option label. The two-part gate and the visible flag limit the
damage, but the split still needs human review; the flag is not a confirmation.
Do not run salvage on bank text or remove the gate to force a repair.

## D-41 — Bullet mode is a separate, numberless path

**Choice.** `splitQuestionItems` uses numbered mode whenever a line-start `N.`
marker exists. If none exists and at least 2 `*` bullets are present,
`splitBulletQuestions` splits on the bullet markers, consumes them, keeps
`num: null`, and injects `question number missing`. Bullet and numbered chunks
are never mixed.
**Why.** The archived block has 19 bullet questions and no numbers. Running the
numbered splitter merged them into one chunk; inventing numbers would corrupt
keys and queue positions. Keeping `num: null` preserves the source and makes
the missing numbering explicit.
**Risk.** A non-question bulleted list of 2+ items will be treated as questions
and flagged. The queue can hold `num: null`, but the user must assign numbers
before saving; the parser does not guess them.

## D-42 — Bank extraction is external and fixtures are one year each

**Choice.** Add `tools/extract-bank.js` and `tools/bank-slices.json` to verify
the archived bank source by SHA-256, extract each year by anchors, and write
`fixtures/inputs/bank-YYYY.txt` plus PENDING specs. One exam year per paste is
the supported contract. Every expected fixture declares `input_origin`
(`bank`, `anomaly`, `doc`, or `synthetic`), and expected values are transcribed
from sources rather than generated from parser output.
OT01 later added `user_sample` for owner-supplied real OCR; it follows the same
source-transcription rule.
**Why.** A five-year paste mixes key years and makes year attribution
ambiguous; the parser has no year-pairing model and the source contains fused
headings. Deterministic extraction gives reproducible inputs and counts
(40/40/40/40/39 keys) without adding a browser feature or changing the paste
contract.
**Risk.** The extractor is tied to the archived source hash; a changed or
re-OCR'd source fails `--check` by design. Users still have to split multi-year
text themselves; the UI does not detect or warn about a multi-year paste.

## D-43 — Auto-save has no run cap

**Choice.** Remove the 10-save cap from the Auto-Save loop. A run continues
until Stop, a blocker, or the end of the queue. Dry run still previews the whole
queue.
**Why.** The user reviewed the paste and accepted the dry-run preview plus the
per-question gate as sufficient; the cap interrupted legitimate batches.
**Risk.** A misconfigured batch or an undetected duplicate can save more rows
before stopping. The per-question gate, confirmations, duplicate checks, lock,
visibility pause, and two-unverified stop remain; do not reintroduce a cap
without a new decision.

## D-44 — Drop a title block above a pure answer heading

**Choice.** When `splitSections` picks a pure answer heading (for example
`OBJECTIVE ANSWERS`), it also drops the immediately preceding non-empty title
block from the question part. The block must contain a `20\d\d` year and an
exam/subject word, must not start with a question or option marker, and must be
bounded by a blank line (or the start of the paste). The dropped block is
prepended to the returned `boundary` text so header metadata still sees the
year.

**Why.** The 2026 section uses a two-line answer heading, repeating the section
title above the pure heading:

```
WASSCE C. R. K. 2026
OBJECTIVE ANSWERS
```

The boundary line (`OBJECTIVE ANSWERS`) has no year, so `splitSections` dropped
only that line. The title above it stayed in Q48. Its `C.` matched the option
regex, so Q48 became `A / B+C / R. K. 2026 / D+WASSCE` and gained
`a letter appears twice (merged questions?)`. Q48 is the evidence; the key
itself was correct (48 entries).

**Risk.** This adds a narrow title-shaped exception to the fragile section
splitter. A final option line that contains a year plus an exam word and sits
directly above an answer heading, with only a blank line between it and the
previous question content, could be dropped. The title must also be a
standalone block, so ordinary option lines are not affected. Re-run the bank
fixtures and the 2026 fixture when touching `splitSections`.

**Year range extended by D-66.** The same title rule accepts 19xx and 20xx so a
1994 answer title cannot leak into Option D.

## D-45 — Repair a missing dot on option A before dotted B–D

**Choice.** If the option parser finds `B`, `C`, and `D` but no `A`, it looks
for a line after the start of the question text that begins `A ` followed by a
lowercase word (for example `A stay with them`). If that line lies before `B`,
it becomes option A. The repair is not applied at the start of the chunk, and it
does not change the main `OPTION` regex or its newline-plus-digit exception.

**Why.** The unheaded single-question section between 2025 and 2026 has
`A stay with them` with no dot. The main regex correctly refuses dotless labels
unless a digit follows (`A 75 years`), so Q29 lost option A and the stem
absorbed the line: `... begged Jesus to A stay with them`. The source has dotted
`B.`/`C.`/`D.` labels, so the case is unambiguous. It stays a separate fixture
because it is its own divider-delimited section with no answer-key entry and
cannot share the 2025 or 2026 queue.

**Risk.** This adds a second, narrower dotless path. It is limited to `A` when
`B`–`D` already exist, to a lowercase word, and to a line that is not the chunk
start, which preserves the `A 5 ...` / `A good ...` article cases. Do not widen
it to other letters or to the start of the chunk without a failing fixture.
D-47 extends this repair to B and C using the new-edge fixtures; D-49 handles
slash labels.

## D-46 — Divider-only lines are section separators

**Choice.** `splitSections` blanks a line that contains only equals signs (three
or more). This happens before line slicing, so a section paste may include its
surrounding `========` dividers without the divider becoming question or option
text. The parser still expects one section per paste; stripping does not make a
multi-section paste supported.

**Why.** The bank now uses `========` between sections. The unheaded pre-2026
section is followed by `========`; without stripping, Q29's option D became
`heal their sick. ========`. The divider is a boundary, not content. The same
rule keeps a leading divider out of the question head. The predicate is
equals-only so stem punctuation remains question text (EC-19).

**Risk.** A prose line consisting only of equals signs would be dropped. Keep
the predicate to equals-only lines; do not expand it to arbitrary punctuation.
Do not interpret stripping as section splitting: extraction remains external,
and one-section-per-paste remains the contract.

## D-47 — Extend the missing-dot repair to B and C

**Choice.** After the normal option scan, repair a missing A, B, or C from a
line beginning with that letter, whitespace, and a lowercase word. The line must
be after the start of the chunk and between the nearest existing option labels.
A still requires B, C, and D; B requires C and D; C requires D. D is not
repaired because it has no following option marker to bound the candidate.

**Why.** The new 2020 edge case has `C spoke to him.` between dotted B and D.
The A-only repair did not run, so B absorbed the line, C stayed empty, and the
`option C missing` flag stopped Auto-Save. The shape is the same OCR defect as
the pre-2026 Q29 dotless A, just on another letter.

**Risk.** A continuation line beginning `B ` or `C ` could still be absorbed.
The between-neighbor, lowercase, and not-at-chunk-start conditions keep the
repair narrow. Any further widening needs a failing fixture.

## D-48 — Ignore dotted abbreviations when matching options

**Choice.** Skip an option-like match when the label dot has no trailing
whitespace and the next text begins with an uppercase letter followed by `.`,
whitespace, or the end of the chunk. For example, the `B.` in `597 B.C.` is not
an option label.

**Why.** The Q18 edge case contains a year in the stem. The `B.` in `B.C.`
incremented the option-B match count before the real B was found. The later B
overwrote the position, but the count stayed at two, producing the false
`a letter appears twice (merged questions?)` flag and stopping Auto-Save.

**Risk.** A genuine option whose text starts immediately with an uppercase
dotted abbreviation and no space after the label could be skipped. Normal option
text has whitespace after the label; keep the no-space condition narrow.

## D-49 — Normalize spaced slash option labels before matching

**Choice.** Before the main `OPTION` scan, replace a slash with a dot when an
A–F label is preceded by start, newline, or whitespace and the slash is followed
by whitespace. The replacement preserves character offsets, so the normal option
scan and all later text slicing still use the original raw text. This works for
any label A–F, inline or at line start.

**Why.** Q17 has `A/ books of the prophets` between dotted labels. Slash labels
appeared only on A in the observed text, but the user asked for full slash
support across all options. Normalizing only the separator keeps the option
regex and duplicate-letter logic unchanged.

**Risk.** A prose `A/ B` shape would be treated as an option because it is
indistinguishable from a slash label. Requiring whitespace after the slash keeps
`A/B`, `and/or`, fractions, and dates out. A slash label without a following
space remains unsupported.

## D-50 — Add a clipboard paste button

**Choice.** Add a "Paste clipboard" button next to the load box. On click it
calls `navigator.clipboard.readText()` and replaces the box with the clipboard
text, then focuses the box. It does not load or parse automatically. If the API
is unavailable, denied, or the clipboard is empty, it focuses the box and shows
a short alert telling the user to long-press and paste.

**Why.** The user works on a phone and wants to avoid the long-press paste step.
The browser clipboard read needs a user gesture, so a button is the narrowest
way to do it without changing the paste/load contract.

**Risk.** Clipboard access requires a secure context and may ask for permission;
there is no reliable silent fallback. The button replaces any text already in
the box rather than appending, so a second click cannot duplicate a paste.

## D-51 — Active is the default; one batch confirmation

**Choice.** The `Save as active` box starts ticked for each new batch; unticking
it selects draft. Replace `These are correct.` and `I understand these go live to
students now.` with one confirmation tick whose label depends on the mode:
`I checked the batch and understand these save live.` or
`I checked the batch details.` Both boxes start ticked on a new paste. A change
to subject/category/year, the key, or the mode clears the confirmation but
leaves the active choice as it was. New paste and Reset restore both defaults.
The confirmation snapshots the metadata; a mismatch still blocks the run.
**Why.** The user wants live saves to be opt-out, and two warnings plus a wall of
batch text was too much friction. One mode-labelled confirmation keeps an
explicit live-save checkpoint without a second box.
**Risk.** A valid batch can be started immediately after load. The active state
is visible in red, the confirmation clears on any change, and the existing key,
flag, duplicate, marker, and option gates still apply. The checkbox state is
still not persisted.

## D-52 — Compact status, progress, and saved summary

**Choice.** Show one status line plus a progress bar for auto-save and dry run.
Dry run reports only a summary such as `Dry run: all 40 would save as ACTIVE.`
or `Dry run: 12 of 40 checked; stops at #13: Option C is empty.` Auto-save
reports `Auto-save ACTIVE: 12/40 done · 12 saved this run.` The green saved box
names the batch (`Batch: Subject / Category / Year — N questions (#first to
#last)`) and shows only `Saved this batch: ...`; per-question detail stays behind
`Copy saved list`. Add no separate dry-run report or copy control.
**Why.** The per-question dry-run lines and appended saved details were a wall of
text on a phone. The user asked for a summary and a visual progress cue.
**Risk.** The dry run no longer lists every passing question; after fixing the
first blocker, run it again to see the next. The detailed saved data is still
available through the existing Copy button.

## D-53 — Paused warning links to the filtered Recently Added list

**Choice.** Snapshot the form's subject, category, and year into the `ocrSaving`
marker before each POST. The paused warning gets an `Open filtered list` link to
`location.pathname` with `subject_id`, `exam_year_filter`, and `category_filter`
from that snapshot, so the user can check whether the ambiguous save inserted a
row. Old markers without the snapshot fall back to `ocrMeta`; the link stays
hidden when neither source has valid numeric metadata.
**Why.** The unfiltered list intentionally omits new rows, and the user asked
for a direct route to the page where the check happens instead of navigating
manually.
**Risk.** The link is only as accurate as the metadata captured at save time.
If the form metadata changes after an ambiguous save, the marker keeps the
original values and the link still points at the attempted question's scope.

## D-54 — Normalize period-separated exam acronyms for category inference

**Choice.** Before the category rules, `pickCategoryIndex` normalizes a local
copy of the header with `compactExamAcronyms`: dotted runs such as `S.S.C.E.`,
`W.A.S.S.C.E.`, `W.A.E.C.`, `N.E.C.O.`, `G.C.E.`, `J.A.M.B.`, `U.T.M.E.`, and
`P.O.S.T. U.T.M.E.` collapse to their letters, and `POSTUTME` becomes
`POST UTME`. The header text returned by `parseHeader` is not rewritten, and
`pickSubjectIndex` does not use the helper.
**Why.** The live list has one `WASCE / NECO / GCE` option, so the period forms
must resolve to the same category as bare `SSCE`/`WASSCE`. The OCR bank uses
both dotted and bare forms, and a dotted header previously left the category
unset.
**Risk.** The normalization is category-only and local. It cannot select a
separate SSCE/WASSCE category because none exists, and it does not change the
stored header or subject inference. A dotted run outside the known category
words still leaves the category unset.

## D-55 — Select one option set and warn only on a boundary-less duplicate

**Choice.** `parseQuestion` builds the option marks from the accepted label
matches instead of letting the last occurrence of a letter overwrite earlier
ones. It takes the earliest occurrence of each required letter A, B, C, and D,
then accepts E and F only after the selected D. The chosen marks are sorted by
text position before slicing, so an out-of-order OCR block such as `A. Italy
D. Britain B. Germany C. France` still maps each letter to its own text. Inner
initials (`C. E. F. Small`, `A. Adebayo`, `E. Smith`) stay inside the option
text because they are never selected as the outer A–D labels.
The duplicate-letter flag is computed separately from all accepted matches: it
fires only when a second complete A–D set starts after the first set's D and no
`1–3 digit + . + whitespace` question-number boundary lies between them. A
visible number suppresses the warning and is not split inline.

**Why.** Replacing each label with its last occurrence broke Q46, where the
initials inside `K. A. Gbedemah` and `E. F. Small` appeared later in the text
than the real labels. An ordered A→B→C→D-only scan fixes Q46 but drops the
out-of-order labels in `anomaly-block2`; selecting the earliest occurrence per
letter keeps both the hostile block and the bank fixtures intact. The old
any-repeat warning was too broad for inner initials and did not distinguish a
real merged paste from a visible next question number.

**Risk.** A lone inner initial that appears before the real A–D set would still
be the earliest occurrence of that letter. The guardrail and fixtures cover
initials inside option text, not a label-like title before the options. The
warning is advisory only; the parser never splits inline, so a genuine merged
paste still needs manual attention.

## D-56 — Prior-batch duplicates use a saved-log fingerprint

**Choice.** A verified save may store an additive `fp` object on its
`ocrSavedLog` entry: `v: 1`, the posted subject/category IDs and year as
strings, the selected labels for display, and `normalizeAnswer(question_text)`
from the form at request time. `makeSavedFingerprint` omits `fp` (making the
entry legacy) when a required value is empty or the canonical question is over
4,000 characters. Before auto-save, `autosaveBlockers` checks the log in this
order: current-batch saved number (`saved-log`), then the prior-batch
fingerprint (`duplicate`), then the loaded 20-row table (`duplicate`). A prior
match needs a complete `fp.v === 1`, a different `batchId`, equal subject,
category and year IDs, and equal normalized question text. Labels never decide a
match. The newest match by `at`, then numeric `id`, is reported with the saved
ID, year and category. Legacy, partial and unknown-version entries are skipped;
there is no backfill, new key, server lookup, override, or intra-batch check.
Dry run and Start call the same gate.

**Why.** After Reset and a re-paste, a new `batchId` made every earlier saved
entry invisible to the number check, while the 20-row table saw only the
currently rendered rows. Re-saving the same question was possible. The retained
log already survives Reset, so an additive fingerprint closes the gap without a
server or storage-schema change.

**Risk.** The check sees only the retained 200 log entries; once an entry is
dropped by the cap it can be saved again. Old entries have no fingerprint and
are never matched. A question over 4,000 characters is stored as legacy, so a
later re-paste is not caught. Matching depends on the IDs and year being stable;
a label-only change does not affect it. The UI hook that writes `fp` is covered
by the test-only deterministic DOM/storage/fetch shim in `tests/ui-harness.js`
(FIX-1); it is not a browser test.

## D-57 — Batch history is an additive 15-batch one-line log

**Choice.** `ocrBatchHistory` stores at most 15 entries, newest first, one per
batch: `{batchId, at, subject, category, year, ids, count, mode}`. `ids` are the
unique saved IDs, sorted ascending. `mode` is the display suffix from
`savedModeSuffix` with its leading comma removed, so it can be `active`,
`inactive`, `2 active, 1 inactive`, `status not verified`, or a `MISMATCH`
string. `makeBatchHistoryEntry` builds an entry from the current batch's saved
entries and returns `null` without a batch ID or saved IDs. `upsertBatchHistory`
replaces the same `batchId`, moves the entry to the front, and caps the array at
15. A verified save updates the history after `ocrSavedLog`; rejected and
ambiguous saves do not. Reset Queue keeps the history. The UI renders one line
per entry with `textContent`, explicit month abbreviations, `–` between
contiguous first/last IDs, a comma list when IDs have gaps, and no suffix when
`mode` is empty. The storage read and write are wrapped: a failure never sets a
blocker, stops a run, or changes a save result.

**Why.** The saved box and its copy text are scoped to the current batch, so
Reset or a new paste hides earlier batches. The retained log still has the data,
but the user cannot see a compact recent history. This additive key shows the
last 15 batches without changing `ocrSavedLog`, its merge/cap behavior, the
current-batch saved box, or Reset semantics.

**Risk.** History is display-only and can lag behind the log if a history write
fails; the next verified save rebuilds the current batch entry from the log. The
key is capped at 15 batches, so older batches disappear even though the log may
still retain them. Labels are snapshots from the save time; a later label rename
does not rewrite them. There is no per-question detail in history by design.

## D-58 — Automatic dry run and separate dry/live state

**Choice.** A full Load, and a key-only Load when a queue exists, schedules one
in-memory dry run after the queue/key are saved. A load token cancels an older
scheduled dry run; the scheduler waits for a live run to finish and for any
previous dry run to stop. Auto dry does not run on page load or after Reset.
Dry and live have separate panels, state, progress, status, and blocker text.
Dry is teal (`#0f766e`) with `IDLE`, `RUNNING`, `STOPPING`, `COMPLETE`,
`STOPPED`, `STALE`, and `BLOCKED`; live uses gray `#6b7280` for `IDLE`, blue
`#1769aa` for `RUNNING`, amber `#b45309` for `STOPPING`/`STOPPED`/`PAUSED`/
`INCOMPLETE`, green `#0d6b3f` for `COMPLETE`, and red `#b00020` for
`BLOCKED`/`NEEDS-CHECK`. Every state also has its text label. Live completion
is checked before Stop so the final save shows `COMPLETE`. A live run token is
invalidated by a full Load or Reset, so a finishing loop cannot overwrite the
new idle state with `STOPPED` or `COMPLETE`; an error that escapes the loop ends
`BLOCKED` instead of leaving `RUNNING`. Stopped, paused,
blocked, and needs-check states stay visible until the next Start or a new
Load; a key-only Load and the dry run never clear them. A finished dry result is
invalidated by events, not by polling a stored stamp: the metadata, key, mode,
queue-position, Reset, and queue-advancing save handlers call `invalidateDry`,
which marks the result `STALE`. The in-memory `dryStamp` snapshot is recorded
but never read back.
There is no run-state storage key: reload reads `deriveLiveState(queue,
savedLog)` and shows `COMPLETE` or `INCOMPLETE — queue resumed at X of N`
without auto-resuming.

**Why.** The manual Dry run button meant the user had to preview every paste.
Running it automatically gives the same gate result before Start, and separate
panels stop a dry result from overwriting a live blocker or progress. Persistent
live states make a reload honest: a finished batch cannot look idle, and a
partially saved batch says where it stopped.

**Risk.** A dry result is advisory only and can be stale if an untracked input
changes; the explicit invalidation points cover metadata, mode, key, queue
position, Reset, and live saves. A reload derives live state from the retained
saved log, so an entry dropped by the 200 cap can make a finished batch look
incomplete or idle. Auto dry adds one gate pass after Load; it performs no POST
and writes no key. Two scheduled Loads use the newest token, so only the latest
paste is previewed.

## D-59 — Shared stimulus blocks are ordered metadata

**Choice.** A block is removed from the preceding question when it is either a
standard intro line plus table evidence or an explicit image marker with a
nearby valid block. The marker forms are standalone `[image]`/`[[image]]` and
`[image: 14-15]`/`[[image: 14-15]]`, plus inline double-bracket markers. A
standalone marker uses an adjacent block first, then the nearest block in the
same question chunk forward and backward; if none is valid, only the marker is
removed. A block must stay inside one question chunk: numbered question lines,
option labels, dividers, key headings, key lines, and missing-text placeholders
are structural boundaries. `[missing text]` is not an image marker. The block
becomes `{sourceNum, nums, marker, text, source}`; `parseStimulusRange` accepts
ranges and comma lists and keeps only endpoints for a span over 50.
`applyStimulusFlags` assigns `stim-1…` ids and order, sorts and de-duplicates
`nums`, marks every target question `needsImage`, and records numbers outside
the paste in `stim.missing`.

**Why.** The Q14–Q15 table was saved as Q13.D because the parser had no concept
of a shared stimulus. Removing the block from the preceding question is the only
way to keep Q13 clean while preserving the table for the questions it belongs
to. OCR often drops or moves a marker, so the standard intro is the primary
signal and the marker is a fallback.

**Risk.** Detection is heuristic. A table-like question stem can be removed if
it sits next to an intro line; a real table with only one weak row may be left
in place; a marker far from its block can attach to the wrong block in the same
question chunk. The gate forces a human to assign an image, so a false positive
is visible before save. The block text is retained in `stimuli` for review, but
the UI does not save it as text.

## D-60 — One in-memory image can cover a question range

**Choice.** The image plan is per tab and is not stored: rows are
`{stimulusId, nums, name, file}` for detected blocks, or `{stimulusId: null,
nums, name, file}` for a generic uncovered range. A detected block must have its
own row; a generic row cannot satisfy it. A question marked `needsImage` is
covered when any ready row contains its number. The gate blocks
`stimulus-unassigned` when a detected block has no file or range,
`stimulus-range` when a row names a number outside the paste, and
`image-required` when the current question is not covered. The save pipeline
injects the first covering file as `fd.set('question_image', file, file.name)`
and uses a 60-second timeout when an image is attached. The plan is cleared on
Reset or Full Load, kept on key-only Load, and never restored after reload.

**Why.** A shared table is one image for several questions. Storing files in
`localStorage` would exceed the quota, leak names, and make a stale queue look
ready. Keeping the plan in memory is honest: the user re-selects after reload.

**Risk.** A reload loses the files; the detected blocks remain and Start stays
blocked until they are re-selected. A range can cover a question with no
detected block only through the generic row, and that row is not tied to a
stimulus. The native manual image path is unchanged; an existing file still
triggers `file-attached` for auto-save. No PHP or storage-schema change.

## D-66 — Exact underline markers and paragraph-preserving owner text

**Choice.** Parser API 2.1.0 accepts header years 1900–2099, folds single OCR
wraps in question stems, and retains evidenced blank-line paragraph boundaries.
Option values remain single-line. Removing a shared stimulus preserves only
blank lines that existed outside the removed block; it neither deletes a real
paragraph boundary nor creates one from removed table rows.

Question/context formatting uses only balanced, lowercase, exact `<u>` and
`</u>` markers. The shared browser renderer creates text nodes plus `<u>` nodes;
the PHP renderer escapes every segment before emitting only those tags. An
uppercase, attributed, encoded, nested, overlapping, or unmatched marker stays
literal text. Options and explanations remain plain. Formatting controls run on
Add and as a storage-free formatting-only tool on Edit. Native submission and
the four-option contract are unchanged.

Changing parser output bumps the parser version rather than trusting an old
`cbtOwnerTool:v1` queue. A stale queue cannot be rewritten as current by a
key-only paste or native submit; only a full re-paste or explicit Reset replaces
it. Validation errors and Show Paste preserve the administrator's native-form
edits.

**Why.** The supplied English questions require underlined words, the 1994
passage requires pre-2000 year inference, and shared passages require readable
paragraphs. Escaping first and allowing two exact markers provides the required
presentation without a rich-text editor or unrestricted stored HTML.

**Risk.** Direct marker editing can still produce literal malformed text, which
is intentionally safer than repairing or interpreting it. PHP and browser
implementations must stay aligned through the shared vector corpus. Mobile
Desktop selection behavior is OT04 evidence. PHP 8.3 is the safe application
target; target-PHP and Brave/Android staging checks remain OT10 evidence rather
than facts inferred from the Node/desktop harnesses.

## D-67 — Comprehension contexts recognized before question splitting

**Choice.** Parser API `2.2.0` returns `contexts`, `keyConflicts`,
`sectionEvidence`, and `warnings` from the pure `parsePaste()` orchestration.
Recognition needs a heading line matching `PASSAGE|COMPREHENSION|EXTRACT` plus a
number or Roman label **and** at least two question stems in the same block; a
block with one candidate, no prose, or no heading stays on the legacy path and
adds a visible warning instead of an invented relationship. The prose between
the heading and the first stem is removed before `splitQuestions`, so passage
text and dotted initials cannot become options or pseudo-questions. Bounding
stops at the next heading, a divider-only `===` line, a key heading, or two
consecutive key lines. Paragraph breaks survive as single blank lines.

The scoped `(a)`–`(d)` parser accepts only one complete, ordered, non-empty set
inside a **linked** question; it is not part of `OPTION` and bare `a)` labels
remain unparsed. An incomplete set stays in the stem and raises
`question N has no complete (a)-(d) option set`. Linked items carry
`contextRef`, `contextPosition`, and `contextSlot`; standalone items keep none.

`src/parser/comprehension.js` owns detection and the scoped option split;
`src/parser/core.js` only orchestrates. The admin page loads `comprehension.js`
before `core.js`. The owner tool turns parsed contexts into editable draft cards
(`serverId: null`), shows parser warnings in the panel alert, and never submits
them; contexts are created or updated only through the native form.

**Why.** Readable comprehension pastes were the remaining structural gap:
legacy splitting dropped the heading but let prose leak into option D of the
question before the passage, and the supplied PASSAGE III kept `(a)`-`(d)` in
its stems. Bounding at recognized headings fixes both without weakening the
global option regex or the numbering guard, and a paste with no such heading is
unchanged (all 47 pre-OT08 fixtures still pass through the same orchestration).

**Risk.** Heading heuristics can miss OCR-damaged headings; the fallback is the
legacy parse plus a warning, never a guessed context. The external gate remains
open: `sample-passages.txt` carries no answer key, so the "same-paste key"
acceptance row is proven only by the synthetic `sample-comprehension-key`
fixture and the owner-tool tick test. A representative real same-paste key
sample is still required before final package acceptance. Parser `2.2.0` also
refuses an existing `2.1.0` owner queue, so the owner re-pastes after deploy.

## D-68 — Cloze contexts come from evidenced gap passages and aligned rows

**Choice.** Parser API `2.3.0` adds `src/parser/cloze.js` to the pure
`parsePaste()` orchestration. A cloze group needs all four evidences: an
instruction line naming numbered gaps and A–D options, at least two
`.... N. ....` gap runs in the passage between the instruction and the table, an
`A B C D` header line, and at least two sequential numbered option rows. The
four data-column starts are inferred from the mode of the row-of-cells starts
(segments split on runs of two or more spaces) and must each win at least half
the rows; the header's own indent is never used, because the row labels shift
it. Boundaries that fall inside a word snap right to the next word edge, so an
overlong cell that runs into the next column (`an allegiance a pledge`) keeps
both values instead of being cut. Tabs expand to 8-column stops before any of
this runs, and no column work happens after a global whitespace collapse.

Each detected gap run becomes the exact token `[[gap:N]]`, keeping the source
numbering and paragraph breaks; the table and instruction are removed from the
text handed to `splitSections`, and one editable item per row is synthesized
with the stem `Choose the option that best fills gap N.`, the four transcribed
cells, `contextRef`, `contextPosition`, and an empty `contextSlot` that the
owner tool fills from the token order.

Any doubt refuses the **whole** group with a warning and leaves the rows on the
legacy path: a row with an empty cell, an option over the 500-character server
column, a table without stable four-column alignment, row numbers that differ
from the passage gap numbers, or fewer than two numbered gaps. A table-like
block with an A–D header but no gap markers is never interpreted as cloze. No
partial context, no guessed option, and no numbering-gap flag for the space
between two context families is created.

**Why.** The supplied SECTION 6 family is a fixed-column OCR table where the
prose gaps, the visual header, and the row labels disagree by a few columns;
slicing by the header loses the first characters of every option, and slicing
after collapsing spaces loses the column boundaries entirely. Row evidence plus
word-safe boundaries parses the supplied table without weakening the legacy
option regex, the numbering guard, or the comprehension engine.

**Risk.** The mode vote needs repeated alignment: a two-row table with one
ragged row is refused rather than guessed, and a heavily OCR-damaged table can
fall back to the legacy parse. The external gate is unchanged and still open:
the real same-paste cloze key sample does not exist, so the key row is proven
only by the synthetic row-key test and the owner-tool tick test. Parser `2.3.0`
refuses an existing `2.2.0` owner queue, so the owner re-pastes after deploy.

## D-69 — A cloze row number that collides with an ordinary question keeps the group legacy

**Choice.** `parsePaste()` compares every synthesized cloze item number with the
ordinary item numbers parsed from the remaining text. A collision refuses that
whole cloze group: `cloze.detect(source, blocked)` leaves the table in the source
text, its rows are parsed as ordinary questions, no cloze context or synthesized
item is added, and one warning names the colliding numbers (`numbered gap rows
71 collide with an ordinary question; read as ordinary questions.`). Other cloze
groups in the paste keep their contexts and links; a second-order collision
blocks every remaining cloze group rather than emitting a partial one. Parser
API `2.3.1`.

**Why.** Before this rule the merge step deduplicated by question number, so an
ordinary question numbered like a table row silently discarded that row and the
owner-tool model linked the unrelated question to the cloze card with a slot,
losing the four transcribed options (phase-10 `FIX-1`).

**Risk.** The refusal costs the automated cloze interpretation for that group;
the owner separates the families or fills the options manually, which is the same
degradation every other refusal uses. Two cloze groups that share numbering with
each other, without an ordinary question, are handled by D-70.

## D-70 — A later duplicate cloze group is dropped whole with a naming warning

**Choice.** `parsePaste()` keeps the first evidenced cloze group in paste order
and drops every later group whose gap numbers share any number with an already
kept cloze group. A dropped group contributes no context and no synthesized
items, its source rows stay removed from the legacy text instead of becoming
ordinary questions, and one warning names its gap numbers (`duplicate cloze
group for gaps 71-72 ignored; kept the first occurrence.`). Parser API `2.3.2`.

**Why.** Two passages with the same number range in one paste previously emitted
a second context whose synthesized items were deduplicated away, leaving a
zero-member card with no warning (phase-10 `FIX-2`). The owner's 2026-11-07
requirement change chose keep-first deduplication: the administrator re-pastes
the other passage separately when the warning appears.

**Risk.** The dropped passage's options are not parsed in that paste; the warning
tells the administrator to re-paste it. Groups with distinct numbering are
unaffected and keep their contexts and links.

## D-71 - New phase modules are consolidated; live-origin files keep the 100-addition cap

**Choice.** The externalize-first protection applies to each live-origin
production file against its archived live snapshot: `deployed/admin_questions.php`,
`deployed/cbt.php`, `deployed/cbt_practice.php`, and
`deployed/answer_details.php` each receive at most 100 cumulative additions.
New phase-cycle production modules have no fixed line cap; they must stay
cohesive, avoid unnecessary fragmentation, and have an explicit deployment
path. The 2026-11-08 owner requirement change replaces the former 250-line
new-module ceiling.

**Why.** The owner wanted a smaller developer handoff, not a rule that forced
new behavior to be split into many small files. The original live entry points
still need narrow diffs so their unchanged site contracts stay auditable.

**Risk.** A large consolidated module can hide weak cohesion. OT09A compensates
by recording one clear responsibility per file, exercising the real production
paths, and requiring the consolidation review to verify the file set and
behavior preservation. `PARSER_VERSION` stays `2.3.2`; changed shared assets get
a cache-bust token, not a state-invalidating version bump.

## D-72 — OT10 release evidence is local; phone check and final review are external gates

**Choice.** OT10 proves the release on the local target runtime: PHP 8.3.16
lint/suites, MySQL 8.0.41 migration preflight/forward/rerun/rollback on a
disposable production-shaped database, adversarial schema/rollback probes, and a
desktop Chromium 155 harness. The Brave/Android phone check and the independent
final review remain external gates; OT10 is not accepted until both are done.
The local browser smoke may use test-only `cbt_db.php`, `cbt_admin_config.php`,
and an inferred `cbt_exam_attempts` table, but those are excluded from the
deployment and never committed.

**Why.** The owner works on Brave/Android and the release must be proven on the
real phone path, not only desktop Chromium. The live-site artifacts
(`cbt_db.php`, `header.php`, `footer.php`, `cbt_exam_attempts`) are not supplied
and must not be fabricated into the release.

**Risk.** The connection collation is a deployment prerequisite: PDO
`charset=utf8mb4` alone reports `utf8mb4_general_ci` on MySQL 8.0.41, while the
preflight requires `utf8mb4_unicode_ci`. `questions.practice_title` is `NOT NULL`
with no default and the admin INSERT omits it; this is a known out-of-scope
mismatch. Both must be verified on the target before a production deploy. The
`extract-bank` Windows/CRLF `bank-pre-2026` mismatch remains pre-existing. No
live write, production deploy, or cycle archive happens in this package.

## D-73 — Context auto-match is optional; manual selection is the fallback

**Choice.** OT11 may auto-match a parsed shared context to a saved context using
hard gates (`subject_id`, `exam_category_id`, `exam_year`, `context_type`, and
normalized `title`) plus a warning-only `expected_member_count` soft gate. A
failed, ambiguous, or incomplete match never blocks a linked save: the owner
selects an existing context from `#context_id`, and that selection is
authoritative. `prepare` must not overwrite the manual choice, and `linkInfo`
must accept a selected server context without requiring a local card `serverId`.
Already-saved members are matched by context ID, position (or cloze slot), and
normalized question text, then auto-skipped with a visible notice.

**Why.** The parser's pool fields come from `inferMetadata`: the year from the
paste header and subject/category from fuzzy header matching. A missing or
ambiguous header leaves them empty. Making auto-match a gate would make the
immediate-save path fail exactly when inference fails. Manual selection does not
depend on inference and preserves the existing human-review workflow.

**Risk.** Manual selection still needs valid subject/category/year when the owner
creates a new context, and the server still rejects a question whose pool does
not match the selected context. Member dedupe needs the read-only context/member
payload; if it is unavailable, the tool falls back to manual review. No
automatic context or question write is added.

## D-74 — The native Shared Context card is the only context editor

**Choice.** The JavaScript context-card form, numeric pool inputs, card-list
toggle, and `Fill Context Form` action are removed. The owner tool moves Add,
Remove, status, and multi-context selection controls into the native Shared
Context card. A paste selects and fills that form; Add Context reveals the same
form for manual entry. Subject and Exam Category remain native named selects.
`Linked Question Numbers` is the only browser-only field in the card; it has no
`name`, is not posted, and controls ordering in the current browser queue.

**Why.** The first OT11 Brave/Android re-check showed that the collapsed
JavaScript editor and native PHP form still looked like two competing ways to
edit the same record. Auto-fill had already made `Fill Context Form` redundant,
and numeric subject/category IDs were less clear than the native named lists.

**Risk.** Native form edits now update the local context state immediately. An
edit to a saved context marks it stale and linked-question saving remains blocked
until the owner explicitly submits Update Context. Loading, switching, or
editing the merged card still performs no server write.

## D-75 — Phone workflow uses explicit safe stops and context-owned form state

**Choice.** A question linked to a new shared context keeps **Save Question**
tappable, but both button-click and submit paths cancel the unsafe post and show
the exact text `Save the shared context first.` Safe standalone and saved-context
submits remain native. A selected saved context owns Subject, Exam Category, and
Exam Year; otherwise the linked local context owns them, then paste metadata is
the standalone fallback. Exact context create/update success collapses the
editor behind **Show**; rejected or ambiguous saves keep the exact pending card
open. The three link fields and all other question fields render as separate
groups, and the single safe preview moves beside Question Text.

**Why.** Brave/Android use showed that a disabled button gave no reason, linked
questions could retain the wrong pool, saved context forms occupied too much
phone space, and the preview was too far from the text being checked. Short
display text is easier to follow on a phone.

**Risk.** Parser flags/warnings and fixed PRG flashes remain contract values.
Only their owner-facing presentation is translated. The native form field names,
CSRF/PRG flow, storage shape, parser version, and automatic-write policy do not
change. The owner accepted the final Brave/Android visual re-check on 2026-11-13.

## D-76 — The admin workflow is one stacked page, not a tab shell

**Choice.** Add Question, Shared Texts, and All Questions remain visible as
three full-width sections in that order, with clear card boundaries and no tab
state. Add Shared Text lives only in Shared Texts. While a question is being
edited, Shared Texts and All Questions are server-hidden and the owner helper is
formatting/preview only. D-79 later supersedes only the editor placement: Edit
Shared Text follows the paste while the saved management table stays below.

**Why.** The owner rejected the proposed tab shell. One vertical flow keeps the
three jobs understandable on desktop and phone without a second navigation
model or PRG tab restoration.

**Risk.** The sections make the page longer. Independent question and
shared-text pagination limit the long lists; the owner accepted the final phone
visual re-check on 2026-11-13.

## D-77 — Full paste owns inferred state and full passage identity

**Choice.** A new full paste clears every paste-derived native question value,
link value, context-editor value, warning, selection, and pending marker before
the new parse is applied. Empty inferred subject/category/year values clear the
native fields. Key-only paste remains additive. Saved-context auto-adoption now
requires pool, type, normalized title, and normalized full passage text; exact
lowercase `<u>` markers and whitespace do not affect identity. This supersedes
the title-only hard gate in D-73.

Normal-question duplicates compare subject/category/year, normalized stem, and
normalized options A-D against the latest 20 saved questions. Shared-text
duplicates use the same full passage identity and exclude the saved context
currently being edited or adopted. Both are client notices only: Save remains
available and the server contract does not reject or overwrite duplicates.

**Why.** Retained native values made a second paste appear to infer facts it did
not contain, while title-only matching could bind distinct passages with the
same heading. Advisory duplicate notices add review evidence without creating
another write gate.

**Risk.** Full identity intentionally auto-binds fewer passages. Manual saved
context selection remains authoritative, and PHP/JS normalization is covered by
paired tests.

## D-78 — Shared-text paging never narrows the question selector

**Choice.** Saved Shared Texts shows 10 rows per `context_page`; All Questions
keeps its existing 20-row `page`. The question form receives a separate,
unpaginated context-option list. Manual context selection keeps existing
position/gap values or fills the next unused position and cloze token. Reading
passages hide Gap number; standalone questions hide the whole link group. Saved
context editors toggle Show/Hide without a write.

**Why.** Paging the management table must not make older contexts impossible to
select. The separate option query preserves the native link contract while the
table stays manageable.

**Risk.** The selector and read-only adoption payload still include all saved
contexts. This is deliberate for correctness; only the management table is
paginated.

## D-79 — Use Paste fills drafts but never saved edits

**Choice.** The one collapsible native context editor sits immediately below the
paste panel, before the light-blue shared-text link group and Question details.
The paginated Saved Shared Texts table remains below Add Question. **Use Paste**
may fill or replace the form only while it is a new draft (`save_context`). When
the form represents a saved context (`update_context`), neither restored state
nor **Use Paste** may change its fields, action, or context ID. Draft mode is
labelled **New Shared Text** / **New text - draft mode** with amber styling;
saved edit mode is labelled **Edit Saved Shared Text** / **Saved text #N - edit
mode** with blue styling.

**Why.** The owner phone workflow needs the passage editor before the question
that uses it. A reproduced staging defect showed that opening shared text #11
loaded its server values and then immediately replaced them with shared text #6
from `cbtOwnerTool:v1`, making Edit appear broken.

**Risk.** A paste may still replace the separate question queue and question
form while the saved shared-text edit remains untouched. To use pasted text in
the shared-text form, the owner must return to draft mode. The mode styling does
not change the CSRF/PRG action, storage shape, automatic-write policy, or Saved
Shared Texts pagination. This owner change supersedes the earlier D-79 rule that
allowed an explicit **Use Paste** click to replace saved edit fields.

## D-80 — Corroborated one-character cloze row drift is local

**Choice.** Parser API `2.3.3` keeps the modal row-derived column starts from
D-68. For one row only, if at least two of its segment starts are exactly one
character left of otherwise absent modal B-D starts, every non-exact boundary
in that row moves left one character before the existing rightward word-safe
snap. Exact starts stay exact. No correction applies with fewer than two
anchors.

**Why.** In the user-supplied `new-sample.txt`, gap 75 has one space between
`confession` and `suggestion`, then later cell starts at 29 and 43 while the
table modes are 30 and 44. Applying the global modes made every boundary snap
right and produced an empty Option D even though all four source words are
present.

**Risk.** This is not a general nearest-column guess. Global alignment still
needs majority support, rightward word-safe overflow behavior remains, and true
empty, overlong, unstable, or mismatched rows are still refused whole. The two
independent row anchors keep the repair bounded to the evidenced one-character
shift.

## D-81 — A successful multi-text save exposes the next unsaved text

**Choice.** In a paste with several shared texts, initial preparation and an
exact context-create or update success select and open the first remaining
unsaved text. The selector is visibly labelled **Shared text to edit**, and
automatic question preparation does not replace a selected unsaved editor. When
no unsaved text remains, the editor may follow the current question as before.
Tool version `1.5.4`.

**Why.** `sample-passages.txt` contains a reading passage followed by a cloze
passage. After the first shared text saved, the editor immediately returned to
the current reading question and hid the still-unsaved cloze text, making the
second save appear unavailable on a phone.

**Risk.** Selection and expansion are presentation state only. Every shared
text still needs its own explicit native Save action and exact PRG success; no
context or question is written, skipped, or activated automatically.

## Auto-Save verification notes

- **2026-10-25, mock browser (Chromium 152, local copy of
  `admin_questions.html`):** the five dry-run scenarios reported the expected
  would-save or stop reason, and the queue, marker, saved log, and lock stayed
  unchanged. A run hidden mid-save finished exactly one POST, paused, and did
  not start another. A locked queue refused Start. These checks support
  D-30…D-37 but do not replace the live acceptance test.
- **Boot fill regression found during AS-06:** the new paused-warning and flag
  nodes both carry `.admin-error`, so the old “is there a server error?” check
  at the end of injection matched the tool's own UI and skipped `showOCR()`.
  The check now runs before the panel is injected, preserving EC-48 while
  restoring EC-47 (queue refill after reload). Rebuilt and re-checked.
- **Live findings (2026-10-25, real admin page, Samuel watching):**
  #1516–#1518 saved and appeared Inactive. A network cut during the second save
  left #1519 saved once and question 2 ambiguous, with the marker kept and no
  retry. A server rejection (exam year 1800) was classified `NOT saved` while a
  stale #1520 success was still visible. The browser's `required` attribute
  blocks a blank option before the manual save runs, so the server-side blank
  option error can only be reached by bypassing native validation or by
  auto-save; this is now an edge-case note, not a defect.
- **Two-tab limitation:** on one phone browser, switching to tab 2 hides tab 1,
  which pauses it and releases `autoLock` before tab 2 can Start. The live
  observation was tab 1 paused and tab 2 saved (no concurrent saves), not the
  lock message. The lock reason remains covered by `tests/unit.js` and the
  mock-browser check. Separate browsers cannot stand in because `autoLock` is
  per-profile `localStorage`.
- **Cosmetic follow-up (fixed 2026-10-25):** the blocked-reason line near the
  controls now turns red and bold when it has text, matching the rejection
  styling of `#ans_res`. It resets when the reason is cleared.

## Open decisions (not resolved by this phase)

None. B1/B2/B3 were supplied and matched in Phase 8 (D-28).

Everything previously listed here is resolved by D-14, D-18, D-22, D-24–D-28.

Sources: `claude-migration.md` §8–§9, `qwen-2-reconciled.md` U02/U03/R11–R15,
`qwen-2-gaps.md`, `archive/live-sources/admin_questions.php`,
`archive/live-sources/subjects-select-2026-10-23.html`,
`archive/live-sources/answer_details-2026-11-02.php`, and the recorded user
decisions.

## D-82 — The standalone page may exceed its addition cap once, to inline the save path

The owner approved on 2026-11-14 an externalize-first exception naming
`deployed/admin_questions.php`, the measured excess (**+229 − 100 = 129
additions** over the cap against
`archive/live-sources/admin_questions-2026-10-31.php`), and the justification
that the restored pre-context save/delete path belongs in the page itself rather
than in a separate module.

The exception covers the standalone page's column probe, grouped-row guard,
save and delete helpers in this cycle only. It does not weaken the cap for any
other live-origin file, and the measurement must be re-taken at handoff if the
page changes again. The separate `admin_question_save.php` module is removed as
part of the same change.

**Superseded by ST01 (2026-11-14).** Extracting `admin_question_store.php`,
removing the context code, and restoring the focused read-only preview
re-measured `admin_questions.php` at **+87/−80** against its live snapshot, so
the +229 exception is retired.

## D-83 — Reset supersedes the shared-text/context subsystem

**Choice.** The production path returns to root `ocr_helper.js` and the native
admin form. Shared-text/context creation, its modules, tests, tools, SQL, and
CSS are archived under `archive/owner-tool-2026-11/`; none are loaded. This
supersedes the context-promotion decisions in the owner-tool cycle.

**Why.** The owner chose the Constant Text reset on 2026-11-14. The production
context migration was never executed and no live context data was created, so
the subsystem has no deployed state to preserve. A single optional passage per
question is simpler than shared texts with targets.

**Risk.** Context behavior and its tests disappear from the active tree. They
are retained read-only in the archive and can be restored deliberately; the
production helper intentionally has no context concepts.

## D-84 — `constant_text` is a nullable per-question column with session prefill

**Choice.** Add `questions.constant_text TEXT NULL CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci`, no default, after `question_text`. The admin form
accepts an optional full-width passage, stores empty input as `NULL`, and
prefills a new question only from `$_SESSION['cbt_admin_constant_text']`. The
session value is set on a successful save/update, loaded from the row on edit,
and cleared on login and logout. The forward migration is guarded and rerunnable;
the rollback refuses to drop a column containing data.

**Why.** The owner wanted a passage attached to the question without a shared
text library. Session prefill supports entering a stem and its passage together
without inventing a global "last value" or another database lookup.

**Risk.** `questions.practice_title` remains `NOT NULL` with no default while
the admin INSERT omits it; that is a legacy out-of-scope field and is not changed
by ST01. No live schema change is performed in this phase.

## D-85 — Underlining targets Constant Text, question text, and options

**Choice.** One runtime Underline button targets the last-focused of
`constant_text`, `question_text`, and `option_a`–`option_d`. It wraps the
selection in exact lowercase `<u>`/`</u>`, unwraps a selection that is already
exactly wrapped, and refuses partial marker overlap or nested underlining.

**Why.** The Android request was exact lowercase tags around arbitrary
selections. A single button keeps the editing model small and matches the
markers both renderers restore.

**Risk.** The button relies on native textarea selection state and `setRangeText`.
Malformed input stays literal; the button never repairs existing text.

## D-86 — Constant Text displays in the exam and answer pages only

**Choice.** Render Constant Text above the question in `cbt.php` and
`answer_details.php`. Do not add it to the result sheet or
`cbt_practice.php`.

**Why.** The passage is context for answering and reviewing a question. The
result sheet is a compact score view, and `cbt_practice.php` is out of ST01
scope.

**Risk.** `cbt_practice.php` is intentionally untouched and therefore will not
show Constant Text until a later package includes it.

## D-87 — Root helper accepts common OCR option-label forms

**Choice.** Root `ocr_helper.js` accepts `A.`, `A)`, `(A)`, `(A).`, `a)`,
`(a)`, and `(A).` as option labels and normalizes the letter to uppercase. A
civic fixture and a six-form label fixture are added. The question-split
lookahead is unchanged: a number followed immediately by an option label is not
a question boundary.

**Why.** A real civic paper used lowercase and parenthesized labels; the old
root helper missed them and produced missing-option flags. The civic fixture
now parses its 50 questions with no missing-option flags.

**Risk.** The option regex, numbering guard, and split lookahead are high-risk
code. The bank corpus still parses 40 questions with no missing options; a
duplicate-C flag on the last bank question comes from its OCR answer-key text
and is pre-existing.

**Amended.** D-91 supersedes this decision's exact spacing and repeated-label
boundary. The civic-label goal, uppercase normalization, unchanged question
split, and no-Constant-Text scope remain.

## D-88 — Archive retired modules; do not drop unverified live schema

**Choice.** Move retired context/owner-tool PHP, JS, CSS, tests, tools, and SQL
into `archive/owner-tool-2026-11/` with `git mv` and an archive README. Do not
run any live `DROP`/`ALTER`; the admin INSERT omits retired columns, and the
forward Constant Text migration is for a disposable database first.

**Why.** Archiving keeps history and reviewability without loading dead code.
Avoiding live schema drops keeps the published site reversible and respects the
no-destructive-live-write rule.

**Risk.** The live production schema may retain unused context columns until the
owner runs a migration. That is preferred to an unverified destructive change.

## D-89 — Main helper has no Constant Text or cloze-context path

**Choice.** Root `ocr_helper.js` does not extend the question-number lookahead
for a label after a number and never reads or writes `constant_text`. A row such
as `1. (a) One (b) Two ...` is not recognized as a numbered boundary; the
legacy unnumbered fallback may still queue it with review flags. The civic
fixture's six real label forms still parse, while cloze/passage extraction and
Constant Text routing remain out of the root helper.

**Why.** The main OCR paste box fills the native single-question form. Treating
a table row as a question was unintended scope creep and made the helper appear
to understand cloze blocks, which it does not.

**Risk.** Passage/cloze-shaped text can still resemble an ordinary question and
be loaded into Question/options with advisory flags. It cannot populate Constant
Text; the administrator must enter that field manually or use its session
prefill.

## D-90 — Restore one read-only multiline admin preview

**Choice.** Load `src/owner-tool/render.js`, `src/question-preview.js`, and
`src/question-preview.css` on the native admin page. The generated panel sits
beside Question, previews Constant Text and Question, uses the exact-tag renderer
and `white-space: pre-wrap`, and contains no editable controls. The module reads
field values only and has no storage, network, submit, or form-value writes.

**Why.** The reset must preserve the administrator's safe multiline/underline
preview without restoring the archived owner tool or its context workflow.

**Risk.** If the renderer asset is missing, the preview does not mount; the
native form remains usable and no entered value is changed.

## D-91 - OCR label whitespace and selected-option boundary

**Choice.** On 2026-11-15 the owner chose `change requirement` for phase-1
`FIX-1`. For A-D, case-insensitively, retain the structural forms bare letter
plus `.`, bare letter plus `)`, parenthesized letter, and parenthesized letter
plus `.`. Whitespace is optional after `(`, before `)`, and before `.`; all
unspaced forms remain valid. This composition includes `A.`, `A .`, `A)`,
`A )`, `(A)`, `(A )`, `( A)`, `( A )`, their dotted combinations, and
lowercase equivalents. Once a letter's option boundary is selected, a later
label-like occurrence of that letter stays in its option text and does not
replace or resplit the selected option or alone raise the duplicate-letter
warning.

The required control is `Which is correct? A) The notation A ) stays in option A B) Two C) Three D) Four`:
Option A is `The notation A ) stays in option A`, B-D are `Two`, `Three`,
`Four`, and the internal `A )` does not create a warning by itself.

**Why.** The owner requires OCR labels to parse correctly both with and without
whitespace around their punctuation, including parenthesized OCR spacing. That
tolerance must not corrupt ordinary option text merely because it resembles a
repeat of a boundary already selected.

**Risk.** Commit `84be892` allowed whitespace before both punctuation characters
but kept the last match for each letter. The second phase-1 re-review reproduced
the control above moving text between Question and Option A and adding a false
warning. The replacement keeps the first selected boundary, and the third
phase-1 re-review closed `FIX-1` on 2026-11-15. Queue, storage, fill, Constant
Text, E/F, and numbering behavior remain non-goals.

## D-92 — Palette and byte counter are one focused admin asset pair

**Choice.** ME01 adds `src/math-tool.js` and `src/math-tool.css` and wires them
into `deployed/admin_questions.php` with exactly one stylesheet link and one
script tag. The module exports pure helpers (`insertAtCaret`,
`utf8ByteLength`, `byteStatus`, the symbol tables) and self-mounts once on
`#question_text` with `data-math-tool-mounted`. It builds the toolbar, drawer,
and counter with `createElement`/`textContent`, remembers the selection across
toolbar focus loss, inserts through `execCommand('insertText')` then
`setRangeText` then `.value`, and adds no second Underline control.

**Why.** The P24 inline HTML/CSS/script blocks would have grown the live-origin
admin page and mixed three concerns into it. A separate non-live-origin module
keeps the entry point to narrow asset wiring and is testable in Node against the
real module. The admin page's live-origin additions move from +87 to +89,
within the 100-addition cap.

**Risk.** The toolbar depends on `#question_text` existing in the native form;
if the field is absent the module does nothing. `execCommand` is deprecated, so
the `setRangeText` fallback keeps insertion working, but undo support there is
browser-dependent and must be recorded rather than assumed.

## D-93 — The byte counter is editor-side and advisory

**Choice.** `src/math-tool.js` counts UTF-8 bytes with `TextEncoder` and shows
`N / 60 000 bytes` below the textarea: neutral below 57,000, amber at
57,000–59,999, and red at 60,000 or more with plain warning copy. It never
truncates, disables the native Save button, changes `maxlength`, or blocks a
submit. The server's `strlen() > 60000` check remains authoritative. Because
the page's OCR Load/Skip handlers and a native form reset write the field
without an `input` event, the counter also refreshes after those events (phase-2
review `FIX-1`); that is display-only wiring, not a second validator.

**Why.** Unicode symbols and underline markers consume the byte budget faster
than ASCII, while the native `maxlength` counts UTF-16 code units. The
administrator needs to see the real byte count before saving, without the
toolbar becoming a second validator.

**Risk.** `maxlength="60000"` can still block typing before the byte limit is
reached, and it can allow text the server rejects; that mismatch is documented
rather than changed. Counters for Constant Text, options, and explanations are
out of scope.

## D-94 — Release tokens for the math-editor asset pair

**Choice.** ME02 loads `src/math-tool.css?v=1.0.0` and
`src/math-tool.js?v=1.0.0` from `deployed/admin_questions.php`. That page is the
only reference to either file. `src/owner-tool/render.js` keeps its existing
parser-style tokens in `cbt.php` (`?v=2.3.2g`) and `cbt_practice.php`
(`?v=2.3.2c`); ME02 does not renumber them, and ST01's `src/underline-toolbar.js`
and `src/question-preview.js`/`.css` stay untokened.

**Why.** A stale cached `math-tool.js` would pair an old insertion path with the
new counter refresh, and the pair is the only new release surface. One explicit
token gives the deploy a deterministic cache-bust there without touching the
parser version or any out-of-scope page.

**Risk.** The token busts caches for these two files only; the untokened assets
still depend on the deployment's cache purge. The token is a release edit, not a
side effect of a parser change, so rotating it has to be deliberate.

## D-95 — Add English Lexis through an exact-name data operation

**Choice.** EL01 adds `English (Lexis & Structure)` with a rerunnable SQL
operation that omits `subjects.id`. An existing byte-exact row is preserved and
reactivated by changing only `is_active`; rollback changes only that field back
to `0`. The forward operation requires the auto-increment ID and single-column
unique `subject_name` contracts. The rollback never inserts and therefore
requires only the unique-name contract. Both refuse a collation-equivalent but
byte-different row. Neither operation deletes a subject, question, or attempt.

**Why.** The target database owns subject IDs, while its
`utf8mb4_unicode_ci` uniqueness can treat distinct case or spacing forms as the
same value. Explicit byte checks avoid silently adopting or overwriting the
wrong subject and keep rollback non-destructive.

**Risk.** The real operation and rollback passed all eight harness checks on an
isolated Oracle MySQL Community Server 8.0.41 ARM64 instance on 2026-11-17.
Production execution still requires the deployment backup, target-contract
preflight, and explicit owner authorization; package acceptance is not deploy
authorization.

## D-96 — Group only the already-selected English Lexis display rows

**Choice.** `cbt.php` keeps its existing active/category/year filters,
`ORDER BY RAND()`, subject-based limit, and selected ID set. After that fetch,
`cbt_question_order.php` activates only for the trusted database subject name
exactly equal to `English (Lexis & Structure)`. Equal non-empty exact
`constant_text` strings form groups whose members are sorted by ascending
original `id` (the authored order), independent of the random row order; `NULL`
and `''` remain independent singleton groups. The groups are shuffled and
flattened without mutating rows. Every row still carries and renders its own
Constant Text.

**Why.** Passage questions need to stay adjacent during delivery, but making a
passage atomic in the earlier database selection would change the selected set,
limit semantics, and existing query. A focused post-selection helper preserves
those contracts and is directly testable.

**Risk.** A passage group can be only partly selected because grouping begins
after the limited random query. Exact matching intentionally treats case,
whitespace, line breaks, and underline markers as significant; near-equal text
does not group.

## D-97 — Five exact math-shape markers

**Choice.** Fractions, exponents, subscripts, roots, and 2×2 matrices store as
five exact lowercase pairs: `<frac>`/`</frac>`, `<sup>`/`</sup>`,
`<sub>`/`</sub>`, `<sqrt>`/`</sqrt>`, and `<matrix>`/`</matrix>`. Rendering stays
escape-first and restores only those plus `<u>`/`</u>`. A fraction splits at its
first top-level `/`; a matrix uses its four row-major top-level `|` cells. A
marker cannot reopen while its tag is open, so real nesting is capped by the six
distinct markers; a depth-eight guard stays in both scanners. The JS and PHP
renderers are kept in parity by `tests/fixtures/render-markup.json`.

**Why.** Plain Unicode cannot stack a numerator over a horizontal rule, so a
marker is the smallest representation that keeps `question_text` as text, keeps
the escape-first boundary, and renders the same in the admin preview, exam page,
and details page without a new dependency.

**Risk.** Six marker pairs now form the format contract. A page that escapes
stored text itself instead of calling `CBTText`/`cbt_format_text` is outside the
parity vectors.

## D-98 — Bars are CSS rules, not images

**Choice.** The fraction divider and the radical vinculum are `border-top` rules
on `.cbt-frac-den` and `.cbt-sqrt-body`; brackets are text spans around a
`.cbt-matrix-grid`. The rules live in the admin preview stylesheet and in the
inline style blocks of `cbt.php` and `answer_details.php`. `<sup>` and `<sub>`
render as real elements and need no CSS.

**Why.** A rule stays crisp at any zoom, needs no image, LaTeX engine, or MathML,
and works inside the existing `white-space: pre-wrap` containers.

**Risk.** The three surfaces must stay in parity; a page that renders markers
without these rules shows an unbarred fraction. `tests/math-tool.js` asserts the
rules in all three.

## D-99 — The palette keeps operators and drops precomposed shapes

**Choice.** The toolbar keeps `± × ÷ ≠ ≈ ° π √` and five shape buttons, and
removes the Exponents, Subscripts, Fractions, Greek, Set theory and logic, and
Geometry and vectors grids, the drawer, the vulgar-fraction table, and every
digit map. D-105 returns the three non-shape grids; the precomposed exponent,
subscript, fraction, and square-root refusal below still stands. A fraction always inserts `<frac>`, so `1/2` renders with a horizontal
bar instead of `½`. Already-stored precomposed text is not converted.

**Why.** The owner asked to keep the basic operators and replace the symbol grids
with freeform shape editors; two fraction representations would make the
horizontal-bar requirement inconsistent.

**Risk.** Stored `½`, `³⁄₇`, and `x²` text keeps rendering as plain Unicode, so an
older question can look different from a re-entered one. That is intentional and
needs no migration.

## D-100 — Shape editors are freeform but cannot forge markers

**Choice.** Each shape editor takes freeform values, trims them, refuses `<` and
`>`, refuses `/` in fraction terms and `|` in matrix cells, and requires its
documented terms. Invalid input shows an inline hint, focuses the first empty
field, and inserts nothing; Enter inserts and never submits. Insertion reuses
ME01's `execCommand` → `setRangeText` → `.value` path, the remembered caret, and
the advisory counter.

**Why.** Values must accept ordinary mathematics (`2n+1`, `√`, `π`, spaces) while
never letting the editor produce a malformed or nested marker the renderer would
treat as text.

**Risk.** A value containing a forbidden character must be typed into the
textarea directly; the editor is a helper, not a validator of stored text.

## D-101 — The matrix shape is exactly 2×2

**Choice.** `<matrix>` carries exactly four row-major cells separated by `|` and
renders with bracketed delimiters. Any other top-level cell count renders the
content as plain text inside the shape span rather than failing.

**Why.** A fixed 2×2 grid matches the requested editor, needs no dimension
markers, and lets hand-edited or legacy text degrade safely.

**Risk.** Larger matrices remain out of scope; they can still be written as
stacked rows in the textarea, but they get no grid styling.

## D-102 — Cache keys for every consumer of the MS01 shared assets

**Choice.** `deployed/admin_questions.php` loads `src/question-preview.css?v=1.1.0`
and `src/owner-tool/render.js?v=2.3.3`; `deployed/cbt_practice.php` moves from
`render.js?v=2.3.2c` to `?v=2.3.3`; `deployed/cbt.php` keeps `?v=2.3.3`. This
supersedes D-94's statement that the admin preview stylesheet and `render.js`,
and `cbt_practice.php`'s `2.3.2c`, stay untokened. D-94's `?v=1.1.0` math-editor
pair is unchanged.

**Why.** MS01 changed `render.js` (+264/−65) and `question-preview.css` (+76/−0)
on three pages, but two admin tags carried no token and `cbt_practice.php` kept
the pre-change key. A returning browser would keep the old bytes and print raw
`<frac>`/`<sqrt>`/`<matrix>` markers or lose the horizontal bars. One key per
changed file per page makes a deploy deterministic without changing behavior
(phase-5 `FIX-1`).

**Scope.** Tokens only; no markup, filter, selection, or style change, and
`cbt_practice.php` remains outside the package's feature scope.

## D-103 — One square-root control with a joined vinculum

**Choice.** The basic operator row is `± × ÷ ≠ ≈ ° π`; its legacy bare `√`
button is removed, leaving the visual Root editor as the only square-root
control. On all three rendering surfaces, `.cbt-sqrt-body` uses a scalable
`.06em` top border, a `.075em` top margin, and a `-.05em` left overlap so the
vinculum meets the radical glyph instead of starting as a separate line. The
changed admin assets rotate to `math-tool.js?v=1.1.1` and
`question-preview.css?v=1.1.1`; the unchanged palette stylesheet remains
`math-tool.css?v=1.1.0`. This supersedes D-99 only where it retained the bare
`√` operator, and supersedes D-102 only for the two newly changed admin asset
keys.

**Why.** The owner's visual acceptance check found two square-root controls and
a visible seam. The renderer creates the glyph and radicand as adjacent spans;
the glyph's right side bearing and line-box offset meant adjacency alone could
not connect their painted strokes. A small overlap and vertical alignment make
the two spans read as one radical without changing stored marker text or the
renderer contract.

**Risk.** Radical glyph metrics vary by font. The rule was checked locally in
Chromium with Arial and the system sans font at 16, 18, 20, 24, and 48px,
including a fraction nested under the root; the owner's desktop/Brave recheck
remains the external visual gate.

## D-104 — Fixed-height scrollable Constant Text preview

**Choice.** The admin panel's Constant Text preview uses `box-sizing: border-box`,
a fixed `150px` height matching the textarea's default height, and
`overflow-y: auto`. The Question preview remains content-sized. Because the
preview stylesheet changed again, its admin cache key advances to
`question-preview.css?v=1.1.2`; the other asset keys are unchanged.

**Why.** A long passage made the read-only preview expand indefinitely and
pushed the rest of the form down the page. A bounded viewport keeps input and
preview visually aligned while retaining the complete rendered passage through
scrolling.

**Risk.** Part of a long passage is below the fold until the administrator
scrolls. The input can still be resized independently, but the owner explicitly
requested a fixed preview height.

## D-105 — The palette restores only the non-shape symbol grids

**Choice.** A `More symbols` toggle in the toolbar opens one drawer holding the
Greek, Set theory and logic, and Geometry and vectors grids. The Exponents,
Subscripts, Fractions, and precomposed square-root character grids stay out
because the visual shape editors already cover those forms. The operator row
stays `± × ÷ ≠ ≈ ° π`, there is no quick row, and a drawer button writes one
character through the existing insertion path. Both changed assets rotate:
`math-tool.js?v=1.1.2` and `math-tool.css?v=1.1.1`. This supersedes D-99's grid
removal for the three named categories only.

**Why.** The owner asked for the math palette's content back without
reintroducing anything the visual editors already provide. Greek letters,
set/logic relations, and geometry/vector arrows have no visual editor, while
exponent, subscript, fraction, and square-root characters would duplicate an
editor and give the same shape two representations.

**Risk.** `π` can be inserted from both the operator row and the Greek grid; that
duplication is intentional and harmless. Stored precomposed shapes (`½`, `x²`,
`³⁄₇`) still render as plain Unicode and are not converted.

## D-106 — Authenticated save failures show the exact database error

**Choice.** Keep logging every save/update `PDOException`, and also append its
exact message to the existing question-save failure lead-in. The message is
shown only inside the already-authenticated save/update branch and is rendered
through the page's `h()` helper. Login, delete, page-load, upload, success-flash,
CSRF, field, and Post/Redirect/Get behavior are unchanged.

**Why.** The owner can operate the admin frontend but cannot inspect the server
log. The previous message claimed every database failure was a missing migration
and hid actionable errors such as a different required column.

**Risk.** A PDO message can reveal SQLSTATE and schema, table, column, or database
account names to a logged-in administrator. It remains unavailable to logged-out
visitors and is escaped as text, but the admin authentication boundary must not
be weakened.

## D-108 — Display alias and bold Constant Text hierarchy

**Choice.** Keep the persisted subject name exactly `English (Lexis &
Structure)` and map only that exact string to `English (Comprehension Pages /
Lexis & Structure)` on `admin_questions.php` and `cbt.php`. Apply the alias to
all subject form controls and the other subject-name displays on those two
pages. `cbt_practice.php` is excluded. In the `cbt.php` question view, Constant
Text uses `font-weight: 800` and the question stem remains bold at `700`.

**Why.** The owner wants a clearer frontend label without a data migration or a
change to the exact-name grouping trigger. Distinct bold weights make the
passage visibly stronger while the existing 17px passage and 20px question sizes
retain the question hierarchy.

**Risk.** The database, SQL operations, and excluded pages still expose the
persisted name. The alias must stay exact-name-only so a near-name subject is not
silently relabelled, and `cbt.php` must continue passing the unmodified database
name into grouped ordering.

## D-109 — Field ownership contract

**Choice.** Each native form field has one owner. `question_text` accepts only
the question stem; `option_a`–`option_d` accept only that option's own text;
`subject_id`, `exam_category_id`, and `exam_year` accept only saved or selected
metadata; `constant_text` and `correct_option` are manual only. Section headings,
instruction lines, dividers, shared stimulus/table text, E/F options, the answer
key, and question numbers never enter a field. A line whose real home is out of
scope is dropped, not reassigned. A heading or instruction after an option block
is discarded rather than appended to Option D. The contract lives in
`docs/SPEC.md` §3.5 and is enforced by `INV-154`/`INV-155` and the
`region-midstream-*` fixtures.

**Why.** The owner clarified that headings and instructions belong to Constant
Text, which this release does not fill. The BLOCK-4 review assumed they should be
carried forward; the owner wants them to disappear instead. A written field
contract prevents that ambiguity from recurring.

**Risk.** Internal `sectionInstruction` and `regions` metadata still exists. It
must never be surfaced by the root helper. Dropping a line is safe only when it
is genuinely out of scope; ordinary continuation prose must still stay with its
question.

## D-110 — One parser source, and a `%HH` build guard

**Choice.** `src/parser/core.js` is the only parser implementation. The stimulus
bookmarklet inlines that exact core plus `src/bookmarklets/stimulus/autosave.js`
and `src/ui/ui.js`; the key bookmarklet keeps inlining the same core; Node
callers reach it through the thin `src/parser/parser.js` facade. Both builds
refuse only a percent-escape (`%HH`) instead of every literal `%`, and both
accept `--check` to fail on stale tracked output.

**Why.** The canonical core contains one modulo, `out.length % 8` in
`expandTabs`, so the old "no `%` at all" rule would have blocked building the
stimulus product from the core and pressured a byte change to a review-settled
parser. A bare `%` is not decoded by bookmark managers; only `%HH` is, which the
key build already refused while shipping that same modulo. Keeping core bytes
intact preserves the single-source evidence and the `2.5.4` parser version.

**Risk.** A future source string containing a real `%HH` sequence must be escaped
or written differently; the guard refuses it. Installability of the larger
(now core-sized) stimulus artifact must be checked in a real browser, not
inferred from the build passing.

## D-111 — Spaced dotted initialisms stay text

**Choice.** A maximal run of at least two single uppercase letters, each
followed by `.` and separated only by whitespace (one OCR line wrap counts as
whitespace), is initialism text. Option-label matches that overlap such a run are
discarded only when the remaining accepted labels still contain a complete A–D
set. The guard is one helper plus one filter in `src/parser/core.js`; no new
module, regex branch, or product policy is added. The parser version rotates to
`2.5.5`, and the helper and key-entry guards and the deployed core token follow
it.

**Why.** `OPTION` consumes trailing horizontal whitespace, so D-48's abbreviation
skip — which only fires when the label match does not end in whitespace — never
applied to `C. I. F.`, spaced `A. D.`, or spaced `B. C.`. Those stem initials
became option boundaries and displaced a real option (for example Option C became
`I. F. Lagos terms`). Requiring the real A–D set to survive keeps
`C. E. F. Small` (EC-85), where the initialism run starts at the genuine Option
C, byte-identical, and leaves an initialism inside option text unchanged.

**Risk.** A question whose genuine options are single letters followed by dots
and separated only by whitespace would be read as one initialism, but only while
no complete A–D set remains; the guard then changes nothing. An initialism run
in an incomplete option set keeps current behavior, so no new repair is invented.

**Review fix (2026-11-26, phase-3 `BLOCK-1`/`BLOCK-2`).** The span walk now stops
before a token that both starts an option line and runs to the ordered end of the
set (`A`→`B`→`C`→`D`), so a stem or option ending in `John F.`, `U. S.`, or
`Vitamin C.` before `\nA.`/`\nB.` cannot absorb the real label. When discarding a
run would still leave an incomplete set, the earliest covered label for each
missing letter is restored, so a trailing `C. I. F.`/`A. D.`/`B. C.` (including
a wrapped or inline run) stays text and the real `A.`–`D.` boundaries survive.
The run walk, the boundary test, and the restore are three focused helpers plus
the same single filter; `OPTION`, `LOOSE`, `FIXES`, and product policy are still
untouched, and nothing changes when a complete set survives without the run.

**Review fix 2 (2026-11-26, phase-3 re-review `BLOCK-1`/`BLOCK-3`).** Three
narrow corrections inside the same guard. First, a label that opens its own line
still counts as an option line when an OCR wrap leaves the label alone and the
text starts on the immediately following line (`\nA.\nKennedy`). Second, the
ordered-set test that ends a run counts only labels that open an option line, so
a letter mentioned inside an option body (`(see D. note)`) neither hides the real
boundary nor re-orders the set. Third, the covered-label restore takes the
trailing real boundary: a covered label that opens an option line wins, otherwise
the trailing covered spaced label wins, and the label inside an earlier stem
initialism (`A. D.`, `A. B.`) or a later in-text mention can never be restored.
Unspaced `A.D.` abbreviations remain excluded. `OPTION`, `LOOSE`, `FIXES`,
`splitQuestions`, and product policy are still untouched.

**Review fix 3 (2026-11-28, cycle re-review 2 `BLOCK-42`).** Inside the same
wrapped-set guard, a label that sits inside same-line parentheses
(`(see D. note)`) is an option-body mention, so it no longer supplies the
boundary merely because it shares the previous option's physical line; the real
physical line for that letter wins. The earlier `BLOCK-40` inline boundary (an
unbracketed label that continues the set on its own line) and the whole-line
label still decide, and `BLOCK-36`'s mention before its predecessor is unchanged.
No broader bracket or inline grammar is touched.

## D-112 — Marker-adjacent range extraction and anchored inter-question stimulus blocks

**Choice.** Extend `src/parser/core.js` (`2.5.8`) with:
1. Marker-adjacent range extraction on `[image]` / `[image: ...]` and balanced
   `[diagram]` / `[[diagram]]` lines when adjacent to a supported stimulus
   intro, taking the explicit marker range ahead of intro/adjacent ranges
   (except inline double-bracket precedence where explicit inline range wins),
   without matching malformed unclosed/extra-bracket markers (`[image]]`,
   `[[image]`, `[diagram]]`, etc.) or option-quoted/prosed distractors
   (`S1`–`S5`, `A1`–`A3`).
2. `stimulusIntroRangeText` termination fixes for carried `PC04` `BLOCK-10`
   (`V10`: locator phrases such as `in the table` stop before verb predicates
   like `is the cash deposit` rather than consuming unrelated trailing numbers)
   and `BLOCK-11` (`V11`: `in the same section` recognized alongside `above`,
   `below`, and `following`), while keeping `25 October 2023`, `25-10-2023`,
   `1,200`, `25 dollars`, `25.50`, `25 in cash`, `25 in the bank`, and
   `25 in the local currency` excluded (`N1`–`N5`, `V6`, `V9`, `adv-bank`).
3. Anchored-only inter-question stimulus extraction (`extractAnchoredInterQuestionBlocks`,
   `extractLeadingStimuli`, `applyStimulusFlags`, `inferMissingGapNums`,
   `inStimulusBlock` state in `splitRegions`, and `MISSING_TEXT_RE` /
   `[missing text] placeholder` flagging): anchored only after a complete
   selected A–D set and only on a supported marker or explicit ranged intro (not
   unanchored Option D tails such as `leaders`, and not bare `[missing text]`
   after an intro without an image marker or text/table body), classifying
   non-image blocks as `constantText` and image-noun/marker blocks as
   `needsImage`.

**Why.** Preserves every donor `ed96b11` text/diagram stimulus capability and
`inferMissingGapNums` / dialogue protection while fixing `V10`/`V11` and keeping
the strict canonical-bank, wrapped-option, and malformed-marker invariants intact.

**Risk.** Carried `BLOCK-10` and `BLOCK-11` stay open until an independent Phase 7
review verifies both frozen contracts on `scratch/pc07-stimulus-first`.

## D-113 — Stimulus-first two-surface convergence (PC07)

**Choice.** Under the 2026-11-26 Gate 1 approval (`go`), converge on two
supported runtime products over canonical `src/parser/core.js` (`2.5.8`):
1. `ocr_helper.js` (`EXPECTED_CORE_VERSION = '2.5.8'`, `deployed/admin_questions.php`
   loading `?v=2.5.8` and `?v=2.4.11`): manual load and manual form POST only;
   never writes `constant_text` and never adds key/dry-run/autosave/image UI.
2. `src/bookmarklet.js` (built from `core.js` + `src/bookmarklets/stimulus/{autosave,image-plan,save-flight}.js`
   + `src/ui/ui.js`): the single supported bookmarklet combining donor `ed96b11`
   Constant Text fill/clear, RAM-cached File upload (`cacheFileInMemory`),
   ready-image autosave within an attached row's range, per-question
   `PAUSED (IMAGE)` when uncovered/unranged, `[missing text]` gate, single/bulk
   image picker, key-only load (`how: 'key-paste'` for manual-queue confirmation), diagnostics (`#ans_diag`), and PC01 concurrency,
   clean reinjection (`form.__ocrStimulusCleanup()`, shared `owner.inFlight`),
   defensive `ocrSubmitted` delete, corrupted-storage normalization, and
   `ansKeyBatch` provenance guards.

**Why.** Eliminates maintaining two diverging bookmarklets while keeping the
working stimulus features the owner relies on, without relaxing manual-helper
isolation or server contracts.

**Risk at PC07.** `src/bookmarklets/key/` (`bookmarklet.js` pinned to `2.5.8`)
was retained as a built and tested comparator and rollback reference
(`9afe4f8:src/bookmarklets/key/bookmarklet.js`). The plan called for owner
desktop and Brave/Android acceptance before a separate reviewed retirement diff.

**PC08 follow-up (2026-11-28).** The owner confirmed the convergence bookmarklet
works, selected it, and requested retiring the key-only stopgap in a separate
diff. The chosen bookmarklet must stay byte-identical to `ee3aafa`; the final
key comparator is recoverable at `ee3aafa:src/bookmarklets/key/bookmarklet.js`.

## D-114 — A finished list cannot resave its last question, and native media belongs to its item

**Choice.** Two product rules in the stimulus bookmarklet
(`src/bookmarklet.js`), both review-required by cycle re-review 2:

1. When the loaded queue is exhausted, no current item exists. `showOCR` clears
   the item fields, the Save control states `Every question in this list is
   done. Load a new paste or Reset Queue to add another.`, and the transport
   refuses before any request. The already-saved question is never reposted, and
   a page with no loaded list (or after `Reset Queue`) keeps hand entry.
2. `fillForm` treats the printed number plus stem as the displayed item's
   identity. When a different item is filled — including a cross-tab adoption —
   the native `question_image`, `answer_video` and `answer_explanation` are
   cleared, so a stale tab's upload and explanation cannot follow it to the next
   question. In-RAM image-plan rows are untouched and the current item's own
   upload still posts.

**Rationale.** `SPEC.md` requires advancing or `form.reset()` on success and
clearing media and explanation when advancing; a released busy control must not
leave a saved question ready to post again, and media chosen for one item must
not attach to another.

**Risk.** A session that mixes a finished list with newly typed content needs
`Reset Queue` or a new paste first; the refusal says so.

**Review fix (2026-11-28, cycle re-review 3 `BLOCK-44`).** The rule above is
about the displayed item, so the panel labels are part of it: when a tab adopts
the next shared item, its `#ocr_status` heading and `#ans_msg` answer line name
that item at the same moment the form does, instead of staying on the question
the tab had been showing. `save-flight` transport, storage and refusal text are
unchanged.

## D-115 — Governed enumerators stay in their stimulus, and parenthetical option references are not boundaries

**Choice.** Two parser rules in `src/parser/core.js` (`2.5.12`), from the two
items the previous cycle deferred to `LF01`:

1. While a stimulus intro line owns the following body, an enumerator line
   (`I. HIV/AIDS`, `II. Law and order`, …) is that stimulus's text, not a pending
   section heading. `splitRegions` refuses the heading promotion for
   `stimulusListEntry` shapes inside the guarded range, so the whole `I`–`VII`
   list stays with its `Carefully study the following list … questions 8 to 11`
   intro and reaches `q.constantText` (intro dropped) instead of
   `sectionInstruction`. `stripStimulusIntro` removes OCR line indentation from
   stimulus body text, so the list renders with uniform labels.
2. A label inside a same-line reference parenthesis (`(see A.)`, `(see D. note)`,
   `see also`, `refer to`, `compare`, `cf.`) is not that letter's option
   boundary. `optionLabelMatches` drops it only when the same letter has a real
   non-reference label, so the mention stays inside its stem or option and the
   real A–D boundaries win. Out-of-scope controls are untouched: `A. D.`, `C. I.
   F.`, `Vitamin C.`, `(option A. wrong)`, the D-91 spacing/repeat matrices, and
   an incomplete or out-of-order set.

**Rationale.** `INTENT.md` requires stems and options to hold only their own
text and requires a later label-like repeat of an already selected letter to stay
that option's text. Region ownership is the structural version of the same rule:
lines governed by a stimulus belong to that stimulus, and a cross-reference is
mention text rather than a boundary.

**Risk.** A section that genuinely begins with a Roman numeral (`I. INTRODUCTION`)
inside an active stimulus range is read as that stimulus's body instead of a
heading; such a heading would already be swallowed by the same range in practice.
The `LF01` records keep the exact probe outputs and the owner's decision that
supersedes the old truncated `(see …)` expectations.

## D-116 — Passage/cloze `constantText` convergence and deployed manual helper Answer Key + `constant_text` fill (`change requirement`)

**Choice.** Owner-authorized requirement change (2026-11-29 / 2026-11-30, `LF02`) amending `INTENT.md`, `docs/SPEC.md` §1 / §3.5, `AGENTS.md`, and `docs/AGENTS.md`:

1. **Passage & cloze `constantText` body-only routing (`src/parser/core.js`):** Linked comprehension passages (`OCRComprehension`) and cloze passages (`OCRCloze`) populate `item.constantText` with **just the passage body** (excluding headings/titles and any leading intro/instruction line, whether above or below the passage heading). Both the stimulus bookmarklet and the deployed manual helper consume `item.constantText`.
2. **Deployed manual helper (`ocr_helper.js`):** Upgrades from `splitQuestions`
   to `core.parsePaste` to gain:
   - Answer Key loading (`ansKey` combined `questions + key` paste and key-only paste against the active queue, `ansKeyBatch`, `ansKeyConflicts`, E/F→D collapse tick, `#ans_msg`, and `#ans_clear`), and
   - `#constant_text` fill (`q.constantText || ''`) and clear (`''` on standalone or diagram-only items).
   Per owner direction (2026-11-30), the live-origin cap does **not** apply to
   `ocr_helper.js`, so Part B lives directly in `ocr_helper.js` with no new
   `<script>` include required in `deployed/admin_questions.php`.
3. **Live-origin PHP net-line caps:** Replaced the old 100-raw-additions rule
   with **net line growth (`additions − deletions`)** against the frozen
   `archive/live-sources/` snapshots: `deployed/admin_questions.php` **≤ +20 net**
   (currently `+11` net), `deployed/cbt.php` **≤ +60 net** (currently `+41`
   net), and `deployed/answer_details.php` **≤ +30 net** (currently `+18` net);
   `ocr_helper.js` is exempt.
4. **Preserved boundaries:** Lead-in/intro instruction lines, passage/cloze titles, `sectionInstruction`, dividers, and diagram/image-only blocks (`[diagram]`) never enter any form field. The deployed manual helper stays strictly manual-submit only (`ocrSubmitted`), with **zero** `needsImage` diagram blocking, image plan, dry run, auto-save, in-place `fetch` save, or batch history (those remain stimulus-bookmarklet-only).

**Rationale.** Eliminates maintaining two divergent parsing behaviors between the bookmarklet and the deployed helper for shared passages, cloze tables, and answer keys while preserving manual-POST isolation on `admin_questions.php` and preventing PHP file bloat.

**Risk.** Rotating `?v=` script tokens in `deployed/admin_questions.php` keeps it at `+11` net lines (within its `+20` net cap, no exception needed).

**LF02 `BLOCK-14` implementation.** Require positive evidence before stripping
a leading section title from either a comprehension or a cloze body. A bare
label, explicit title separator, complete known role title, or adjacent
answer-questions rubric supplies that evidence; typography and the last
stripped line do not. OCR often removes the layout that distinguishes a novel
bare title from unfinished prose. If there is no corroboration, retain the text
instead of silently removing a possible first line of the passage. The exact
grammar and fallback are in [SPEC §4](SPEC.md#stage-3c--comprehension-contexts-detect--parsepaste).

**Owner-authorized family-level correction (2026-12-01).** The preamble fix
alone left other parser stages making independent decisions about those same
lines and questions. Comprehension and cloze now claim intervals from the same
source; the region splitter resolves ranged stimuli before assigning option or
heading ownership; one projection writes the body after linkage. A disputed
question holds its exact linked passage body and receives an advisory flag when
a different ranged text also claims it. See the
[shared ownership handoff](plan/live-fixes/lf02-shared-ownership.md).

## D-117 — Shared-context paste order and synthetic cases

**Owner scope clarification (2026-12-01).** In a supported OCR paste, each
shared context is followed by the questions it governs before the next shared
context starts: `context A → questions for A → context B → questions for B`.
One context followed by its own questions also qualifies. A rubric or title
belongs to its context; the numbered rows of a cloze table are that context's
questions. Stacking distinct contexts before their questions is out of scope.

The owner classified the following examples from the [review of
`000a638`](plan/reviews/live-fixes-2026-12-cycle-review.md) as synthetic and
unrepresentative of supported real exam pastes:

| Finding | Owner disposition |
|---|---|
| `BLOCK-17` and the `BLOCK-17`/`BLOCK-18` combined example | **Rejected as out of scope.** They put a passage and a separately governed diagram before the first passage question. Zero fix or re-review rounds for these layouts. |
| `BLOCK-18` | The manufactured `Use the passage between the wards …` prose opener on a separate line after a genuine exam rubric is a synthetic stress case. The owner will give its **four existing examples one fix attempt total**: wrapped and unwrapped comprehension and cloze. Anything still failing after that round is **deferred indefinitely**, with no destination package or further round. |

Neither family is required acceptance evidence or a release/cycle-close gate.
Do not refile, request, or carry forward these same synthetic patterns under new
wording, wraps, or IDs. Reopen them only on explicit owner instruction. A genuine
regression on a representative paste in the supported order is a separate matter
and must have its own source evidence; D-116 still governs body preservation on
those inputs. The original observations remain historical evidence. This
decision does not claim a parser fix or require runtime rejection of an
unsupported paste.

## D-118 — Field ownership contract (§3.5) strictly supersedes EC-97/EC-98 stem retention

**Choice.** Owner directive (2026-12-04): `docs/SPEC.md` §3.5 (`D-109`) is the
topmost ground-truth field contract and admits no exceptions that leave option
text inside `question_text`. Therefore:

1. A `PASSAGE`/`COMPREHENSION`/`EXTRACT` heading with non-empty passage prose
   and at least **1** following question (`EC-98`) creates a comprehension
   context, strips the heading/prose before question splitting, populates
   `constantText` on the linked question(s) with the passage body, and parses
   `(a)`–`(d)` options into `a`–`d`. Zero linked questions still warn and create
   no context; empty exam headers such as `COMPREHENSION 1994` before a single
   question stay intact for year inference.
2. An incomplete lowercase `(a)`–`(c)` set (`EC-97`) parses options `a`–`c`
   into their option fields with `option D missing` (matching `(A)`–`(C)` and
   `A.`–`C.`), while `bindComprehension` still warns when a linked item lacks a
   complete four-option set.
3. Only when a complete non-lowercase-parenthesized A–D option set is already
   present are incidental lowercase `(a)`–`(d)` tokens left as stem/option text.

**Why.** After `D-91` enabled lowercase parenthesized option parsing globally and
`D-109` established §3.5 ("`question_text` never accepts option text"), keeping
the legacy `EC-97`/`EC-98` suppressions directly violated §3.5 by leaving real
option labels and text inside `question_text`.

**Risk.** Incidental `(a)` prose without any other complete option set can be
treated as an option label; complete A–D sets continue to shield stem `(a)`
references.
