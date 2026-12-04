# Parser Specification

Evidence base: root `ocr_helper.js`, `src/parser/core.js`,
`src/bookmarklets/stimulus/{autosave,image-plan,save-flight}.js`,
`src/ui/ui.js`, `src/bookmarklet.js`, `deployed/admin_questions.php`,
`deployed/cbt.php`, `deployed/answer_details.php`, and the archived migration
docs (`archive/migration-docs/`). This describes the two supported products over
one canonical parser (`src/parser/core.js`): the deployed manual helper
(`ocr_helper.js`) and the one supported stimulus-first bookmarklet
(`src/bookmarklet.js`). The temporary key-only comparator is retired (Git
rollback at `ee3aafa:src/bookmarklets/key/bookmarklet.js`).

## 1. Scope

Root `ocr_helper.js` is loaded by the existing "Add a New Question" admin page
(`admin_questions.php`). It:

1. Refuses to run unless the `save_question` form exists and the URL does not
   contain `edit=`.
2. Injects one paste box, a Load button, a status line, Skip, and Clear
   controls before the form.
3. Parses the paste via `core.parsePaste` into `localStorage.ocrQueue` (plus
   `ansKey` / `ansKeyBatch` / `ansKeyConflicts` when an answer key is present),
   fills the native form one question at a time (`ocrMeta`, `constant_text`
   from `q.constantText || ''`, `question_text`, `option_a`–`option_d`, and
   `correct_option` radio tick from `ansKey`), and leaves saving manual through
   the existing form POST (CSRF token intact).
4. Does not auto-save, dry-run, submit the form in-place, or run `needsImage` /
   image-plan blocking.

The admin page also loads `src/underline-toolbar.js`, which adds one runtime
Underline button for Constant Text, question text, and options A–D, and
`src/question-preview.js`, which renders a read-only Constant Text/Question
preview through `src/owner-tool/render.js`. The shared-text/context subsystem
is archived and not loaded, and the retired key-only comparator is no longer
shipped.

Under `D-116`, both the stimulus bookmarklet and the deployed manual helper
populate `constant_text` from `q.constantText || ''` (the text body of
comprehension passages, cloze passages, and text-only shared write-ups/lists,
excluding headings/titles and intro instruction lines) and clear `constant_text`
on standalone or diagram-only items.

The Auto-Save, image-plan, and in-place save sections below describe the
supported stimulus bookmarklet (`src/bookmarklet.js`, built from
`src/parser/core.js`, `src/bookmarklets/stimulus/{autosave,image-plan,save-flight}.js`,
and `src/ui/ui.js`); those automation and diagram-blocking features remain
excluded from the deployed manual helper (`ocr_helper.js`).

### 1.1 Production root-helper option labels

D-91 is the owner-required root `ocr_helper.js` contract. For A-D,
case-insensitively, supported structures are a bare letter plus `.`, a bare
letter plus `)`, a parenthesized letter, and a parenthesized letter plus `.`.
Whitespace is optional after `(`, before `)`, and before `.`; every unspaced
form stays valid. The compositional rule includes `A.`, `A .`, `A)`, `A )`,
`(A)`, `(A )`, `( A)`, `( A )`, their dotted combinations, and lowercase
equivalents. The captured letter is normalized to uppercase.

Once a boundary has been selected for a letter, a later label-like occurrence
of that same letter remains in its option text. It does not replace or resplit
the selected option and does not alone trigger `a letter appears twice (merged
questions?)`. Therefore this input:

```text
Which is correct? A) The notation A ) stays in option A B) Two C) Three D) Four
```

must produce Question `Which is correct?`, Option A `The notation A ) stays in
option A`, and Options B-D `Two`, `Three`, and `Four`, with no duplicate-letter
warning solely for the internal `A )`.

The parenthesized lowercase `(a)`-`(d)` form follows the §3.5 field contract
strictly: option labels parse into their option fields even on an unlinked
`PASSAGE`/`COMPREHENSION`/`EXTRACT` heading (EC-98) or an incomplete `(a)`-`(c)`
set (EC-97, D-118), so option text never remains inside `question_text`. When a
complete non-lowercase-parenthesized option set (`A.`–`D.`, `(A)`–`(D)`, etc.)
is already present, an incidental lowercase `(a)` in the stem remains stem text.

The pre-fix `84be892` state resplit the sample above through both Node and the
production browser path. The review-settled phase-1 implementation passes 11
helper checks, including the complete spacing grammar and selected-boundary
sample. The third re-review closed `FIX-1`. The historical A-F parser-core rules
below are unchanged.

### 1.2 English Lexis candidate ordering

The active database subject name is exactly `English (Lexis & Structure)` and
its ID is database-generated. On `admin_questions.php` and `cbt.php`, only that
exact name is displayed as `English (Comprehension Pages / Lexis & Structure)`;
the stored row and subject IDs are unchanged. `cbt.php`
trusts the original name loaded from the active `subjects` row for grouping, not
a posted or displayed label or a fixed numeric ID. It keeps the existing
active/category/year filters, `ORDER BY RAND()`, and subject-based limit; this
subject follows the default limit of 50.

After the limited fetch, and only for that exact trusted name, selected rows
with equal non-empty exact `constant_text` values form display groups. Group
order is shuffled while each group's members are restored to their original
question order (ascending `id`), independent of the random row selection.
`NULL` and `''` each remain one-question groups. Case, whitespace, line breaks,
and exact underline markers are significant. Flattening preserves the selected
ID multiset and every row value, and each grouped member continues to render its
own Constant Text block. Other subjects keep their
existing order and behavior (D-95, D-96).

## 2. Input format

One exam year per paste. A section can be partial or even a single question; it
is still its own paste. The parser does not pair one section's questions with
another section's key, so multi-section bank text is unsupported. Split the bank
with `node tools/extract-bank.js`; the outputs are
`fixtures/inputs/bank-YYYY.txt` plus `bank-pre-2026.txt` for the unheaded
single-question section.

One plain-text paste containing any combination of:

- Optional header: first 3 lines may carry a subject name and a `19\d\d` or
  `20\d\d` year.
  Example: `IMPROVISED C. R. K. QUESTIONS FOR 2021`.
- Divider-only lines of equals signs (`========`) separate sections. They are
  stripped before question parsing, so a trailing divider is not absorbed into
  the last option. They do not make a multi-section paste supported.
- Questions, each starting a line with `N.` (1–3 digits) followed by
  whitespace. The `N)` form is **not** a question marker.
- Unnumbered OCR bullets: a block where every question starts with `*` and no
  line-start `N.` marker exists. These are a separate mode; each item keeps
  `num: null` and the `question number missing` flag.
- Options A–F, dotted (`A.`, `A)`) or dotless only after a newline when followed
  by a digit (`\nA 75 years`). Options may be inline (`A. love B. mercy ...`).
- A missing `A` label after a newline is also repaired when followed by a
  lowercase word and `B`, `C`, and `D` are present (`A stay with them`). The
  repair is not used at the start of the chunk, preserving leading articles
  such as `A 5 ...` and `A good ...`.
- Option text may be on the line after the label.
- Optional answer-key section, introduced by:
  - a divider line such as `=== ANSWER KEY ===`;
  - a header line containing `ANSWER(S)/KEY/SCHEME/SOLUTION(S)`;
  - a structural run of key-like lines after the last question;
  - or no separator at all (heuristics apply).
- Key entries such as `1.B`, `2 C`, `3) A`, `4. (D)`, or several per line
  (`1.A 2.B 3.C`). Inline multi-pair lines count as key lines when sections are
  split. Placeholders such as `5. [missing]` are recognized but produce no key
  entry.
- A key-only paste (every non-empty line is a key line) is valid and keeps the
  existing queue.

Before question parsing, three OCR typo fixes are applied to the question part
only:

| From | To |
|---|---|
| `govemment` | `government` |
| `persidential` | `presidential` |
| `resposible` | `responsible` |

The key section is not spell-corrected.

### Shared-context layout

For either OCR product, a shared context must be followed by the questions it
governs before the next distinct context begins (D-117). For example:
`passage → Q1–2 → diagram → Q3–4`. The passage's title and rubric belong to
the same context. For cloze, the numbered option rows are its questions.
`Passage → diagram → Q1–4` is an unsupported stacked layout even if each
context names a disjoint question range.

[D-117](DECISIONS.md#d-117--shared-context-paste-order-and-synthetic-cases) also
excludes the manufactured rubric-plus-`Use the passage between the wards …`
opening, wrapped or unwrapped, from acceptance evidence. Genuine passage and
cloze bodies still follow the field contract below.

## 3. Output format

### 3.1 Parsed question object

`parseQuestion` returns:

```js
{
  num: 12 | null,       // printed book number (null for a leading unnumbered chunk)
  question: "...",      // cleaned stem text
  a: "...", b: "...", c: "...", d: "...", e: "", f: "",
  flags: ["option C missing", "..."]
}
```

- `question` folds single OCR wraps but keeps blank-line paragraphs; each option
  is whitespace-collapsed and trimmed. The production root helper applies the
  same rule: wrapped stem lines join with one space, real blank lines stay as
  `\n\n`, and options stay single-line.
- `num` comes from the question marker, not from queue position.
- Options absent from the source remain `''`; E/F are not invented.
- A leading chunk before the first marker is returned with `num: null` only if
  it contains at least two option matches.

### 3.2 Parsed key

`parseKey` returns `{ [printedNumber]: 'A'..'F' }`. Last duplicate number wins.
Placeholder lines create no entry.

### 3.3 Header metadata

`parseHeader` returns `{ year, header }`, where `header` is the first 3 lines
joined, uppercased, and `year` is the first `\b(?:19|20)\d\d\b` match or
`null`.
`pickSubjectIndex` returns the index of the best matching `subject_id` option,
or `-1`. `pickCategoryIndex` returns the index of the matching
`exam_category_id` option for POST UTME, JAMB/UTME, WASSCE/WASCE/WAEC/SSCE/
NECO/GCE, or General Practice, or `-1`. It first normalizes a local copy of the
header by collapsing period-separated acronyms (`S.S.C.E.` → `SSCE`,
`P.O.S.T. U.T.M.E.` → `POST UTME`) and normalizing `POSTUTME`; the header text
returned by `parseHeader` is unchanged.

### 3.4 UI state

The production root helper uses:

- `localStorage.ocrQueue`: `{ items: [question...], i: number }`. There is no
  version marker, so a queue written by an older helper can outlive a parser
  update; reset and re-paste after updating (EC-62/INV-56).
- `localStorage.ocrMeta`: `{ subject_id, exam_category_id, exam_year }`.

`ocrSubmitted` is a legacy shared key that the production helper still uses: it
is written on form submit and, on the next page load, deleted while the queue
advances (live-helper parity). The helper reads or writes no other key: not
`ansKey`, not `cbtOwnerTool:v1`, and no Auto-Save key. The remaining state below
is the stimulus bookmarklet contract.

- `localStorage.ansKey`: the parsed key map.
- `localStorage.ocrSubmitted`: the legacy marker described above. The stimulus
  bookmarklet never reads or sets it; it deletes it only
  immediately before and after its own in-place save, so an intercepted native
  submit cannot advance the deployed helper's queue twice. A marker that is
  already present when the bookmarklet is injected is not save evidence.
- Auto-Save additions (see §7): `ansKeyBatch`, `ansKeyConflicts`, `ocrSaving`,
  `ocrSavedLog`, and `autoLock`. The existing key names and the `ansKey` shape
  stay compatible (INV-36).

### 3.5 Field contract

This table is the single source of truth for what may enter each native form
field. The parser may classify other lines internally, but it must not place
them in a field below.

| Field | Accepts | Never accepts |
|---|---|---|
| `question_text` | The question stem only | Option text, section headings, instruction lines, dividers, shared stimulus/table, answer key, question numbers |
| `option_a`–`option_d` | That option's own text only | Headings, instructions, the next question's options, E/F text, answer key |
| `subject_id`, `exam_category_id`, `exam_year` | Saved/selected metadata only | Pasted headings or arbitrary text |
| `constant_text` | Manual entry or `q.constantText` body only (comprehension/cloze/text-stimulus body without title or intro; cleared to `''` on standalone/diagram items under `D-116`) | Passage/cloze titles, lead-in/intro instruction lines, section headings, dividers, diagram-only markers |
| `correct_option` | Manual selection or `ansKey` match for the active batch (`D-116`) | Unmatched/conflicted key guesses outside `ansKey` |

Hard rules:

1. One source line belongs to at most one field.
2. A line whose real home is out of scope is dropped; it is never reassigned to
   the nearest question or option.
3. A section heading or instruction line is never `question_text` and never
   `option_*` text. Section headings, passage/cloze titles, and lead-in intro
   lines are discarded and never enter `constant_text`.
4. When assignment is uncertain, emit an advisory flag; do not merge.
5. Every rule above is enforced by a fixture or a real-helper form test.

Consequently, the exact `SECTION 2:` / `According to Matthew, choose the correct
answer.` probe leaves question 1 option D as `Four` and places no heading or
instruction text in any field. `sectionInstruction` and `regions` are internal
metadata and are never surfaced by the root helper.

## 4. Parsing stages

### Stage 1 — Section split (`splitSections`)

Rules are checked in this order; the first match wins:

1. **Divider** — a line with 3+ consecutive characters from
   `= - * _ ~ # > + @ |`, a key word, ≤120 chars, no `?`, not starting with
   `N.`/`N)`.
2. **Key-only** — every non-empty line is a key line or placeholder.
3. **Header** — a line ≤120 chars with a key word, no `?`, not starting with a
   number marker or an option label; accepted when the next 6 non-empty lines
   are all key lines, or the first is key-like and ≥2 of 6 are, or the line
   itself has ≥2 inline pairs.
4. **Structure** — after the last stem-like line (`N.` or `N)`, then whitespace
   and ≥12 further chars; key lines excluded), a line that is key-like or has
   ≥3 inline pairs, with ≥3 key-like or ≥3-inline-pair lines in that line plus
   the next 4 non-empty lines.
5. **None** — the whole paste is questions; no key.

The answer section starts at the boundary line if that line is key-like or has
≥2 inline pairs; otherwise it starts on the next line (a pure heading is
dropped). If that pure heading is directly preceded by a title block (a
non-empty run containing a `19\d\d` or `20\d\d` year and an exam/subject word, bounded by a
blank line), the title block is dropped from the question part too. For example,
`WASSCE C. R. K. 2026` above `OBJECTIVE ANSWERS` must not become part of the
last question's options. `splitSections` also returns the dropped `boundary`
text, including any dropped title lines, so the UI can infer header metadata
from it.

### Stage 1b — Guarded salvage (`splitSectionsWithSalvage`)

Hostile OCR sometimes fuses a question number or option label into the previous
word or option. The UI and the runner call `splitSectionsWithSalvage(raw)`:

- `salvageNormalize` repairs only boundary shapes: a mid-line `N.` followed by
  a capital/quote/paren or end of line, a spaced `N.` followed by a capitalized
  word, and a fused `A.`–`F.` label preceded by lowercase text or punctuation.
  It does not rewrite option text, apply `FIXES`, or normalize whitespace.
- The repair is used only when it made at least 2 inserts **and** the repaired
  text yields more question chunks than the strict result. Otherwise the strict
  `splitSections` result is used byte-for-byte.
- When the repair is accepted, every parsed item gets
  `OCR boundaries repaired; verify question and option split` and the UI shows
  `OCR boundaries repaired (N inserts); verify the split.`
- Bank inputs must produce zero inserts (INV-72).

### Stage 2 — Question split (`splitRegions` / `splitQuestions` / `splitQuestionItems`)

The splitter uses the RM01 region model. Line shapes are candidates. A
confirmed shared interval is resolved before ordinary heading, instruction,
or option-continuation ownership is assigned to those lines.

**A — classify.** `splitRegions` classifies each line once as `blank`,
`divider`, `key`, `stem`, `option`, `heading`, `instruction`, or `text`.

- `stem`: a line-start `N.` marker with body text that is not a bare key letter
  and does not begin with an option label. The body keeps any letter case, so
  `1. lout` is a stem.
- `key`: a key heading, `KEY_LINE`, or `PLACEHOLDER` line.
- `option`: a line-start label in the D-91 grammar.
- `heading`: a `SECTION`/`PART`/`PAPER` label with verified heading evidence
  (stage 3c), or a short all-caps heading outside a confirmed shared interval.
- `instruction`: a rubric line naming `lettered A to D`, `from the words`,
  `choose the`, `answer the questions`, `the following passage`, or a
  `questions N to M` range.

**B — own.** Options bind to the nearest preceding stem. Headings and
instructions bind to the nearest following stem: a heading or instruction that
appears after an option block is removed from that option's text and carried to
the next stem as `sectionInstruction` and as a `regions` envelope. Same-run
headings and instructions extend to the item before the next structural run.
A governed block makes this decision once: its owned lines cannot subsequently
become section metadata or part of a neighboring stem or option. Leading and
inter-question blocks use the same boundary evidence.

**C — split only on stems.** The sequence guard is preserved: the first marker
is always kept and later markers are kept only when `n > last` and
`n <= last + 5`. Leftover text with at least two option markers and no stem
becomes a `num: null` orphan chunk, never merged into a neighbour. Leading text
without options becomes `heading`, `instruction`, or `passage` regions instead
of being dropped.
- After parsing, `flagNumberingGaps` flags a kept jump greater than 1 on the
  later question.

**D — invariant.** No option value may contain a heading or instruction line.
A violation raises the advisory flag
`option X contains section heading or instruction`.

`splitRegions` returns `{ chunks, regions }`, where each region is
`{kind, text, from, to}`; `from`/`to` are the governed question numbers and are
`null` for a trailing run with no following stem. `splitQuestions` returns the
chunks for compatibility, and `parsePaste` exposes the regions alongside the
items.

`splitQuestionItems` chooses the mode. A line-start `N.` marker anywhere in
the text selects numbered mode. With none, `splitBulletQuestions` splits on
`(?:^|\n)[^\S\n]*\*[^\S\n]+`; fewer than 2 bullets returns `null` and the
numbered splitter runs. Bullet markers are consumed, every chunk keeps
`num: null`, and mixing bullet and numbered questions in one paste is
unsupported: numbered markers take precedence and may absorb bullet text.

### Stage 3 — Option parse (`parseQuestion`)

1. Normalize: `\r\n?` → `\n`; runs of spaces/tabs → one space; 3+ newlines → 2.
   Newlines are preserved for option matching.
2. Normalize spaced slash labels: if an A–F label is preceded by start,
   newline, or whitespace and followed by `/` plus whitespace, replace the
   slash with a dot for scanning. Character offsets are unchanged, and the raw
   text is still used for slicing. This covers any letter, inline or at line
   start.
3. Match `OPTION`:
   - Branch 1 (group 1): A–F preceded by start, newline, or any whitespace,
     then `.`/`)`; horizontal whitespace (not newlines) is consumed between the
     letter and the punctuation and after it.
   - Branch 2 (group 2): A–F after a newline, whitespace, then a digit
     lookahead; no dot required. This branch is newline-only.
   - Letter = `m[1] || m[2]`.
   - The full D-91 production grammar is also accepted: parenthesized labels
     (`(a)`), line-start bare labels in either case, and a label alone on a line
     before its punctuation. A first pass uses those forms together with
     `OPTION`; when they do not yield a complete A–D set, an inline
     case-insensitive label pass is added. Overlapping matches are merged so one
     label produces one mark.
4. Ignore a match as an abbreviation when the label dot has no trailing
   whitespace and the next text begins with an uppercase letter followed by
   `.`, whitespace, or the end. For example, the `B.` in `597 B.C.` is not an
   option.
4a. Spaced initialism run: a maximal run of at least two single uppercase
    letters, each followed by `.` and separated only by whitespace (a single
    OCR line wrap included), is text. Accepted labels overlapping that run are
    discarded only while the remaining labels still contain a complete A–D set,
    so a stem `C. I. F.` or spaced `A. D.`/`B. C.` never supplies a boundary
    while `C. E. F. Small` and inner initials keep their options (D-111). A real
    option line that starts right after a run — a line-leading label (also one
    wrapped alone onto its line) whose own letter is followed by the ordered rest
    of the set, counting only labels that open an option line — ends the run
    instead of joining it. A covered label is restored only when no other
    candidate carries its letter, and the restore prefers the trailing real
    boundary, so a stem or option ending in `John F.`, `Vitamin C.`, or
    `C. I. F.` before `A.`/`B.` keeps the real option boundaries while a stem
    `A. D.`/`A. B.` before the real `A.` option stays in the question.
5. Select one option set from the remaining accepted labels: take the earliest
   occurrence of each required letter A, B, C, D, then accept E (and then F)
   only when it starts after the selected D. Convert the selected marks to a
   position map and sort them by text position before slicing. This keeps
   out-of-order OCR labels mapped to their letters and keeps inner initials
   such as `C. E. F. Small` and `A. Adebayo` inside option text (D-55).
6. Loose E/F fallback: if E is missing and D exists, a line after D starting
   with lone `E` + whitespace + text is accepted; F similarly after E.
7. Missing-label repair: if A, B, or C is absent, accept a line beginning with
   that letter, whitespace, and a lowercase word. The line must be after the
   chunk start and between the nearest existing labels. A requires B–D; B
   requires C and D; C requires D. D is not repaired.
8. Duplicate-set warning: from all accepted label matches, find a complete A–D
   set and a later complete A–D set that starts after the first set's D. Warn
   only when no `1–3 digit + . + whitespace` question-number boundary lies
   between them. A visible number suppresses the warning; the text is never
   split inline.
9. Stem = text before the first mark. Each option = text from its mark to the
   next mark (last runs to end). The stem keeps blank-line paragraph breaks and
   folds single wrapped lines into one space (`cleanBlock`); every option value
   is folded to a single line (D-66).
10. Compute flags (below).

The baseline has **no** absorbed-option post-processor. The `[^\S\n]*` after
the label is what prevents a blank `C.` from consuming `D.`.

### Stage 3b — Shared stimulus extraction (`extractStimuli`)

A shared table between questions must not become the preceding question's
Option D. The parser runs this stage before option matching and removes the
block from the question text.

- **Structural lines** are numbered question lines, option labels, divider-only
  `===` lines, key headings, key lines, and missing-text placeholders. A block
  never crosses one.
- **Standard intro:** a line matching `use|study|consider|refer to|the
  following|below|above` plus `information|data|table|schedule|list|diagram|
  figure|chart|passage|graph|extract` plus `question(s)`, or a `questions N and
  M` line containing `below|above|following`. It is removed only when the same
  run contains table evidence.
- **Table evidence:** a pipe row, a separator row, a `label: number` row, a
  `total/subtotal/balance/net/gross` row with a number, or at least two rows
  with two or more number tokens (or three or more number tokens).
- **Markers:** standalone `[image]`, `[[image]]`, `[diagram]`, `[[diagram]]`,
  `[image: 14-15]`, `[[image: 14-15]]`; inline double-bracket markers only. A
  standalone marker uses an adjacent block first, then the nearest valid block
  in the same question chunk forward then backward; `stimulusIntroRangeText`
  recognizes `same section` alongside `above`/`below`/`following` (`V11`) and
  terminates locator phrases before verb predicates (`V10`: `in the table is
  ...`). If none is valid, only the marker is removed. An inline marker removes
  only its own text. `[missing text]` is not a marker and cannot fabricate a
  stimulus block without a marker or non-placeholder body.
- **Anchored & leading stimulus blocks:** `extractAnchoredInterQuestionBlocks`
  (runs after a complete selected A–D set only when anchored by a supported
  marker or ranged intro, never deleting unanchored Option D wraps) and
  `extractLeadingStimuli` extract multi-question text/diagram blocks cleanly out
  of stems and options; `inStimulusBlock` in `splitRegions` protects multi-line
  dialogue inside an anchored intro block from premature colon/speaker splitting;
  `inferMissingGapNums` assigns numbers for recovered gap items. Non-image
  blocks populate `constantText` on covered items; visual/marker blocks set
  `needsImage` without touching `constantText`. `[missing text]` markers on
  items or extracted stimulus bodies add `MISSING_TEXT_FLAG`
  (`'[missing text] placeholder'`).
- **Resolved range spans:** a numbered directive can own a following text
  interval or pair with a balanced marker. A marker plus a positively ranged
  `above` directive can own the intervening caption. Real section/key/stem
  boundaries, including a blank-separated option-backed unnumbered stem, end
  the interval. A later independently anchored paragraph can start its own
  range, and a separately printed directive starts its own span even when its
  declared range overlaps the current one; a repeat of the same declared range,
  or a directive with no body of its own, stays absorbed. Text in an owned
  paragraph is preserved even if it resembles a rubric. Unresolved marker/table
  layouts still use the established marker evidence.
- **Ranges:** `parseStimulusRange` accepts `14-15`, `14–15`, `14 to 15`,
  `14 and 15`, `14,16`, and `Q14-Q15`; a span over 50 keeps only its endpoints.
- **Output:** `q.stimuli` is present only when non-empty. Each entry is
  `{sourceNum, nums, marker, text, source}` before `applyStimulusFlags` adds
  `id`, `order`, and `missing`. `applyStimulusFlags` clears old `needsImage`
  flags, marks every target question `needsImage`, and records targets outside
  the paste in `missing`. It is a separate pure step so the runner and UI can
  apply it after parsing a whole queue.
- Leading and trailing blank lines around a removed block remain in the stem;
  blank lines inside the removed block leave with it. This preserves real
  paragraphs without inventing breaks where a block was inline.

### Stage 3c — Comprehension contexts (`detect` / `parsePaste`)

The comprehension engine in `src/parser/core.js` runs before section splitting
and removes only recognized passage blocks from the text handed to `splitSections`.

- **Heading evidence:** a line matching `PASSAGE`, `COMPREHENSION`,
  `COMPREHENSION PASSAGE`, or `EXTRACT` followed by a Roman label or 1–3 digits,
  optionally with `:`/`.`/`-` and a title. A headline containing `?` is not a
  heading.
- **Link evidence:** at least one question-start line with non-empty passage prose
  (or at least two question-start lines when checking an empty wrapper) between
  the heading and the block boundary (next heading, divider-only `===`, key
  heading, or two consecutive key lines). Zero linked stems, or an empty prose
  block, produces a warning and no context; the paste stays on the legacy path
  (with empty `COMPREHENSION <year>` exam headers preserved for year inference).
- **Prose:** the body between the heading and the first stem is trimmed per
  line, with runs of blank lines collapsed to one. At the front, the parser
  consumes verified rubrics and section headings. A `SECTION`, `PART`, or
  `PAPER` with a letter, number, or Roman numeral is a heading when the label
  stands alone, is followed by an explicit separator, or has a whole supported
  title (`Comprehension`, `Reading Skills`). A free-form title without a
  separator needs an adjacent, independently recognized answer-questions rubric.
  Capitalization, the next line's case, and the last consumed line cannot decide
  ownership. The first line without preamble evidence starts the body; its OCR
  line breaks are preserved. An instruction line immediately above the passage
  heading (matching `read|study|use|refer to|the following` plus a
  `questions N to M` range) supplies `expectedCount` and is removed with the block.
- **Targets:** the actual stem numbers in the block, in order. A named range
  above the heading or in the consumed rubric bounds membership. A verified
  following governed block or cloze interval ends the current block; its
  questions keep their own evidence. An incomplete named range or non-contiguous
  targets raises a warning. A positively governed image preamble remains visual
  even under a printed `PASSAGE` label. A diagram governing a different block
  is a separate context and follows the preceding context's questions under the
  [shared-context layout rule](#shared-context-layout).
- **Constant Text projection:** after linking all contexts and collecting
  stimulus bodies, the core fills each item once. A linked context supplies its
  exact body. If another ranged text scope independently claims the same
  question with different text, that item is flagged for review; the two bodies
  are not silently combined. Diagram-only items have no text body.
- **Result:** `contexts[]` entries carry `id` (`ctx-1`…), `order`, `type`
  (`comprehension`), `title`, `text`, `targets`, `expectedCount`, `linkedCount`,
  and `evidence` (`heading`, 1-based `startLine`, `questionStartLine`,
  `questionEndLine`, `source`). `sectionEvidence` repeats the evidence plus the
  section split's `how`/`boundary`; `warnings` collects every advisory above.
- **Scoped options:** for linked questions only, one complete ordered set of
  `(a)`–`(d)` becomes the four option values and is removed from the stem. Any
  other count or order stays in the stem with a warning. `OPTION`,
  `splitQuestions`, and the numbering guard are untouched.
- **Keys:** the same-paste key is parsed by the existing rules;
  `keyConflicts` reports duplicate letters and missing entries for linked
  targets raise warnings. A key-only paste keeps the queue and contexts.
- **Native shared-text form:** Use Paste may fill or replace a new
  `save_context` draft. It never changes the fields, action, or context ID of an
  `update_context` saved edit. Draft mode has an amber **New Shared Text** label;
  saved edit mode has a blue **Edit Saved Shared Text** label (D-79).

### Stage 3d — Cloze contexts (`cloze.detect` / `parsePaste`)

The cloze engine in `src/parser/core.js` runs before the comprehension engine
and removes only fully evidenced cloze blocks from the text handed on to
`splitSections`. It uses the same leading preamble rule before checking the
numbered gaps, preserving heading-shaped prose that starts before the first gap.

- **Recognition evidence (all four required):** an instruction line containing
  `numbered gap(s)` and an A–D options phrase; at least two `.... N. ....` gap
  runs in the passage between the instruction and the table; an `A B C D`
  header line (two or more spaces between letters); at least two consecutive
  numbered option rows after the header.
- **Column starts:** rows are split on runs of two or more spaces; the four
  start offsets are the per-column modes and each must cover at least half the
  rows. The header indent is ignored. A boundary inside a word snaps right to
  the next word edge, so an overflowing cell keeps its last words. When one row
  has at least two row-derived starts exactly one character left of absent modal
  B-D starts, only that row's non-exact boundaries move left one character
  before the same word-safe snap. Tabs expand to 8-column stops before any
  measurement.
- **Gap tokens:** every `.... N. ....` run becomes exactly `[[gap:N]]`, keeping
  source numbering (1–999), the two paragraphs as single blank lines, and the
  remaining prose trimmed per line.
- **Synthesis:** one item per row with `num`, the stem
  `Choose the option that best fills gap N.`, the four cells as `a`–`d`,
  `contextRef` (`ctx-N`), `contextPosition`, and empty `contextSlot`; the owner
  tool fills the slot from the token order.
- **Refusal:** an empty cell, an option over 500 characters, no stable
  alignment, row numbers that differ from the passage gap numbers, or fewer
  than two gaps warns and leaves the block on the legacy path. No partial
  context or guessed option is created.
- **Number collisions:** when a table row number equals a number already
  carried by an ordinary question in the same paste, the whole group is refused
  with a warning naming the colliding numbers and its rows stay on the legacy
  path. No partial group, optionless member, or silently dropped row is
  produced; other cloze groups in the paste keep their contexts and links.
- **Duplicate cloze groups:** when a later cloze group shares any gap number
  with an earlier kept group, the later group is dropped whole (no context, no
  synthesized items, and its source rows stay removed rather than becoming
  ordinary questions) and a warning names its gap numbers
  (`duplicate cloze group for gaps 71-72 ignored; kept the first occurrence.`).
  The first group keeps its context and every member; no zero-member context is
  emitted.
- **Composition:** a paste may carry comprehension, cloze, and standalone
  groups. Each context must be followed by its own questions before another
  context starts. Contexts are renumbered `ctx-1…` in paste order and items are
  merged in number order without numbering-gap flags between families.

### Stage 4 — Header inference

- The UI reads three header sources in order: the question part, the dropped
  section boundary, and the answer section. The question header wins; later
  sources fill only fields it did not set. A key-only paste uses the boundary
  and answer-section header.
- Year: the first `19\d\d` or `20\d\d` value in the 3-line header →
  `exam_year` (1900–2099; D-66).
- Subject step 1: a CRK / CRS / `C.R.K.` / `C.R.S.` / `CHRISTIAN RELIGIOUS
  [STUDIES]` header selects the first option containing `CRS` or
  `CHRISTIAN RELIGIOUS`.
- Subject step 2: otherwise strip the year, the stopwords `THE AND FOR ANSWERS
  QUESTIONS STRUCTURED IMPROVISED PAPER OBJECTIVE SECTION OF IN A`, and
  punctuation; score options by containment in either direction, then by
  overlap of words longer than 2 chars. Highest score wins; ties keep the first.
- Category: `pickCategoryIndex` maps POST UTME, JAMB/UTME,
  WASSCE/WASCE/WAEC/SSCE/NECO/GCE, and General Practice to the archived live
  `exam_category_id` options. Period-separated forms (`S.S.C.E.`,
  `W.A.S.S.C.E.`, `W.A.E.C.`, `N.E.C.O.`, `G.C.E.`, `J.A.M.B.`, `U.T.M.E.`,
  `P.O.S.T. U.T.M.E.`) normalize to the same words before matching. POST UTME is
  checked before JAMB/UTME; a bare `UTME` selects `JAMB / UTME`, and SSCE maps to
  `WASCE / NECO / GCE` because the live list has no SSCE entry.
- No match leaves the subject/category untouched.
- The current live subject list is archived in
  `archive/live-sources/subjects-select-2026-10-23.html`: it contains `CRS`
  (id 14), `English (Oral)` (id 12), and `English Language` (id 6). The parser
  matches option text, not IDs. A CRK header therefore selects `CRS`; an
  English (Oral) header selects `English (Oral)`, not English Language.

### Stage 5 — Fill (`fillForm`)

- Restore `ocrMeta`; set `question_text`; set `option_a`–`option_d`.
- On the manual path, tick `is_active` so a hand-saved question stays active
  (D-31, superseding D-24). Auto-save passes `auto=true` and never ticks it;
  the save pipeline removes the field and verifies inactivity (§7).
- Clear all `correct_option` radios first.
- If the key has this question's number:
  - A–D → tick that radio (index 0–3).
  - E/F → replace Option D with that option's text and tick D (index 3).
    If the E/F text is missing, leave D alone and tick nothing.
  - Extra E/F content is dropped.
- If no key entry: append E/F to D as `\n\nE. text` / `\n\nF. text`; tick
  nothing.

### Stage 6 — Tick, queue, save

- `tick()` re-reads the key and current queue item; A–D tick directly, E/F tick
  D only when that text exists. A 600 ms interval re-ticks when the queue index
  changes. With no queued item and `ask=true`, it prompts for a book number.
- Key lifecycle: a paste with questions replaces the key; a paste with questions
  and no key clears it; a key-only paste replaces the key and keeps the queue;
  Reset Queue clears the queue, the key, `ansKeyBatch`, `ansKeyConflicts`, and
  `batchId` (D-30, superseding D-14/D-26); "Clear saved key" clears the key.
  The key is read from `ansKey` at boot and therefore survives reloads (D-13).
- "Go to question" prompts for a printed book number (falling back to the
  1-based list position when no book number matches), sets the queue index, and
  refills the form.
- Save: capture-phase `submit` listener, `preventDefault` +
  `stopImmediatePropagation`, then the shared `saveCurrentQuestion({auto:false})`
  described in §7. Manual saves tick `is_active`; draft auto saves remove it and
  active auto saves set `is_active=1`.
- Success: the PHP writes `cbt_admin_flash`, redirects, and the redirected GET
  renders it as `.admin-success`; the fetched response matches
  `/Question saved successfully \(Question ID: (\d+)\)/`. On success: show the
  ID, refresh meta, clear `question_image`, `answer_video`,
  `answer_explanation`, advance the queue (or `form.reset()`), tick the next
  answer.
- Failure: `.admin-error` text from a parsed reply, a logged-out message when
  the reply contains `Administrator Login`, an unexpected-reply message with the
  status code, or the ambiguous-save warning described in §7.

## 5. Flags and warnings

All flags are advisory. They are rendered as `Check this one: ...` in
`#ocr_status` inside `.admin-alert.admin-error`, and duplicated in
`#ocr_save_flag` under the submit button (after `#ans_res`). They never block
loading, queueing, or saving.

The deployed manual helper (`ocr_helper.js`) consumes `core.parsePaste` (`D-116`)
and surfaces advisory flags without blocking; `[missing text]` stays advisory
only in the deployed helper, whereas the stimulus bookmarklet's `needsImage`,
image-plan, and `E/F options present` auto-save gates remain bookmarklet-only.

| Flag | Trigger |
|---|---|
| `question number missing` | `num === null` |
| `question text missing or very short` | stem length < 10 |
| `option A/B/C/D missing` | that option is empty (E/F are never flagged missing) |
| `option X over 500 characters` | any A–F option length > 500 |
| `a letter appears twice (merged questions?)` | a second complete A–D set exists with no visible `N.` question-number boundary before it (D-55); inner initials alone do not warn, and a visible number suppresses it |
| `question N missing (numbering gap)` | a kept marker jumps by more than 1 after a known question number; attached to the later question. A run of missing numbers uses `questions N-M missing (numbering gap)` |
| `E/F options present` | `q.e` or `q.f` is non-empty (D-37); the auto-save gate also blocks this question |

For the production root helper, D-91 additionally requires a later label-like
repeat of an already selected letter to stay in that option's text and not alone
raise the duplicate warning. The review-settled helper implements that rule; the
table otherwise retains the historical parser-core warning contract.

Not implemented: repeat/backwards/large-jump flags, empty/missing
correct-answer flag. (Source: `claude-migration.md` §2; numbering-gap and E/F
flags added at user request.)

## 6. Server contract the UI depends on

From the archived live source (`archive/live-sources/admin_questions.php`) and
the current rendered page (`archive/live-sources/admin_questions.html`):

- Exactly 4 non-empty options, each ≤500 characters.
- `correct_option` integer 0–3 (no E/F radios).
- `exam_year` 1900–2100.
- `subject_id` / `exam_category_id` must exist and be active; categories are
  limited to `id <= 10`.
- Success text is rendered after a Post/Redirect/Get as
  `Question saved successfully (Question ID: N).`
- An authenticated save/update PDO failure is logged server-side and rendered
  in `.admin-error` as `The question could not be saved. Database error: ...`.
  The exact exception text passes through the page's `h()` HTML-escaping helper;
  logged-out visitors cannot reach this save branch.
- CSRF is carried by the form's hidden `csrf_token`; the bookmarklet posts the
  form as-is.

The PHP inserts into `questions`. The only schema evidence supplied is a
`questions1` dump with a required `practice_title`; whether live `questions` has
that requirement is unverified (EC-63/INV-57). If it does, every save would
fail even though the bookmarklet and PHP agree.

## 6.1 Constant Text

- Schema: `questions.constant_text TEXT NULL` (`utf8mb4_unicode_ci`), nullable
  with no default. Existing rows stay `NULL`.
- Admin form: optional full-width textarea named `constant_text`; 60,000 UTF-8
  byte limit; empty trims to `NULL`; native form POST and CSRF unchanged.
- Session prefill: `$_SESSION['cbt_admin_constant_text']` is set only after a
  successful save/update, prefills only new-question GETs, loads the row value on
  `?edit=`, and is cleared on login and logout. There is no global or database
  last-value. Same-session tabs share the value; separate sessions are isolated.
- Display: `cbt.php` renders the passage above the question in the exam view,
  and `answer_details.php` renders it above the question. It is not shown on the
  result sheet.
- CBT weight hierarchy: the exam-view Constant Text block is bold at weight 800;
  the larger question stem remains bold at weight 700.
- Formatting: Constant Text, question text, and options all accept exact
  lowercase `<u>...</u>`. The Underline button targets the last-focused of those
  fields and refuses partial markers or nested pairs. Constant Text and question
  text keep real blank-line paragraphs (`white-space: pre-wrap`); single OCR
  wraps fold, and options remain single-line.

## 7. Auto-Save (opt-in)

Supported stimulus bookmarklet (`src/bookmarklet.js`) only; separate from and
not shipped in the deployed manual helper (`ocr_helper.js`).

Auto-Save is a separate, click-started loop over the existing queue. It never
starts on page load, never auto-resumes after a reload, and does not change the
deployed manual helper path. The feature source of truth is
`docs/Auto-Save-Spec.md` as converged under PC07; this section records the
stimulus bookmarklet contract as implemented.

### 7.1 Storage

| Key | Shape | Written when |
|---|---|---|
| `ocrQueue.batchId` | UUID string (random/Date fallback) | A questions paste |
| `ansKeyBatch` | the matching `batchId` | Key loaded with the questions; a key-only paste attaches to the current queue |
| `ansKeyConflicts` | `[{num, letters}]` | Key loaded; identical repeats are not conflicts |
| `ocrSaving` | `{num, at, subject, category, year}` crash marker; metadata is a snapshot taken at save time for the paused-warning link | Immediately before a save request |
| `ocrSavedLog` | `[{num, id, at, batchId, inactive, mode, fp?}]`, capped at 200 | Only after a verified save; `inactive` is `true`/`false`/`null` (confirmed, active/manual, or unverified); `mode` is `draft`, `active`, or `manual`; `fp` is the optional D-56 prior-batch fingerprint |
| `ocrBatchHistory` | `[{batchId, at, subject, category, year, ids, count, mode}]`, at most 15, newest first | Rebuilt after a verified save from that batch's saved entries; never on rejected/ambiguous saves; Reset Queue does not clear it |
| `autoLock` | `{tabId, at}` heartbeat | While a run is active |

A queue without `batchId`, or a key whose `ansKeyBatch` does not match it, is
legacy: manual use is unchanged and auto-save is blocked. Reset Queue clears the
queue, key, conflicts, and both batch ids (D-30). `ocrQueue` items may add
`stimuli` and `needsImage`; the image plan and its Files are in memory only and
are never stored (D-59, D-60).

### 7.2 Confirmation and controls

The panel has separate dry and live sections. The dry section adds Start dry
run, Stop dry run, its own status/blocker/progress, and runs automatically after
a full Load or a key-only Load with an existing queue (D-58). The live section
holds Start, Stop, and the `Save as active (live immediately)` checkbox, none of
which is persisted. Active is the default for a new batch; unticking it selects
draft. The two sections have separate status, progress, and blocker text and
are mutually exclusive. Before Start, a batch block shows
Subject, Category, Year, question count, key count, the first/last question
numbers, and the selected mode. It shows `Mode: ACTIVE. Saved questions go live
immediately.` in red bold, or `Mode: draft (inactive).` One confirmation tick is
required; its label is `I checked the batch and understand these save live.` in
active mode and `I checked the batch details.` in draft. Both the active box and
the confirmation start ticked on a new paste; metadata, key, or mode changes
clear the confirmation but keep the active choice. New paste and Reset restore
both defaults. Start is also disabled while `ocrSaving` exists or the queue is
finished, and the mode box is disabled while a run is active. The Start button
is visibly dimmed whenever it is disabled.

### 7.3 Gate

`autosaveBlockers(state)` returns every blocking reason; the loop shows the
first one and stops. An empty list means safe. It checks:

1. `queue.batchId` exists and `ansKeyBatch === queue.batchId`.
2. Queue numbers are consecutive integers with no gap, repeat, null, or
   out-of-order entry (checked over the whole queue).
3. The key has an entry for every queue number and no extra numbers; only
   letters A–F are accepted.
4. The key has no recorded conflict.
5. This question's key letter is A–D; E/F blocks only this question.
6. The checked radio equals the key letter.
7. Parser flags are empty; `q.e`/`q.f` are empty; `E/F options present` is
   handled as a blocker rather than a generic flag.
8. Detected option letters are exactly `ABCD`.
9. Options A–D are non-empty, distinct after case/whitespace normalization, and
   each ≤500 UTF-8 bytes; the stem is at least 10 characters.
10. Subject, category, and year are set and the single confirmation is ticked.
11. The selected mode did not change since Start.
12. No file is selected natively in `question_image` or `answer_video`.
    In the converged stimulus bookmarklet (`src/bookmarklet.js`), diagram/table
    words alone do not block. Detected stimulus blocks populate an in-tab image
    plan with RAM-cached File upload (`cacheFileInMemory`) and optional bulk
    selection when two or more image blocks exist. A ready attached image permits
    autosave for questions inside its range (`Ready`); any question whose
    range/image association is missing or uncovered (`needsImage`) pauses cleanly
    before POST (`PAUSED (IMAGE)` in auto-save, `PAUSED` in dry run) so the
    owner can save by hand and press Start again (D-38, D-59, D-60, D-113).
    An item flagged with `MISSING_TEXT_FLAG` (`missing-text`) or a `constantText`
    over 60,000 UTF-8 bytes (`constant-long`) disables Start and blocks autosave
    before any POST.
13. No `ocrSaving` marker, no save in progress (`owner.inFlight`), Stop is off,
    and this tab holds `autoLock` (another tab is refused while its lock is
    under 15 seconds old). Reinjection clears prior listeners, intervals, and
    banners via `form.__ocrStimulusCleanup()`, removes `ocrSubmitted` defensively,
    normalizes malformed storage, checks `ansKeyBatch === queue.batchId` in
    `keyAppliesForQueue()`, and shares `owner.inFlight` so concurrent manual
    Save or Start cannot double-POST.
14. The page is visible; a hidden tab finishes the current save and pauses.
15. The form still matches the loaded question; an edited form stops the run
    with `form no longer matches`.

### 7.4 Save classification and marker

The manual submit and the auto loop both call
`saveCurrentQuestion({auto, active})`. It writes `ocrSaving`, builds
`FormData(form)`, and injects the first ready image-plan row whose range
contains the current question as `question_image` with its File and file name
(D-60). It posts to `location.href` with same-origin credentials and a 30-second
abort timeout, or 60 seconds when an image is attached, then classifies the
reply:

- **Rejected** — `Administrator Login`, or `.admin-error` with no redirect.
  Show the server text, clear the marker, do not advance.
- **Saved** — the reply redirected, has no error, matches the success regex, and
  its ID is greater than every ID in `ocrSavedLog`. A stale flash is not a save.
- **Ambiguous** — anything else, including a timeout or network error. Keep the
  marker, show `Unknown. It may have saved. Check the list.`, and never retry.

On Saved: auto-only state verification (`location.pathname + '?edit=<id>'`),
re-read `ocrSavedLog` and merge by `id` (keeping each entry's `mode`, capped at
200), advance the queue directly, clear the marker, clear the media and
explanation fields, refresh meta, and tick the next answer. A storage failure
while logging or advancing keeps the marker, stops the run, and shows
`Saved as #N but could not be logged. Do not retry.` Draft auto removes
`is_active` and sets `autosave=1`; active auto sets `is_active=1` and
`autosave=1`; manual keeps the active tick. Draft expects the edit page to show
inactive and active expects it checked. A mismatch stops the run with a red
warning (`SAVED AS ACTIVE` in draft, `SAVED AS INACTIVE` in active) but the save
is still logged and advanced so it cannot repeat. An unverified check is logged
as `inactive: null`; two consecutive unverified auto saves stop the run and are
named in the saved list. The log records the mode, and the saved-list suffix
distinguishes `inactive`, `active`, a mixed batch, a wrong-state mismatch, and
`status not verified`. Old entries without `mode` fall back to manual when
`inactive === false`, otherwise draft.

Queue-mutating controls (Load, Go to, Skip, Reset, Clear saved key) refuse while
a save is in flight, and a successful save only advances the queue if it still
points at the same batch/index/item it started with.

The manual submit refuses while an `ocrSaving` marker exists: it makes no POST
and shows `An earlier save is unconfirmed. Check the list, then tap 'I checked.
Clear warning.'`. The paused warning also has `Open filtered list`, which links to
the Recently Added list filtered by the marker's subject, year, and category;
it is hidden when no valid numeric metadata is available. After the marker is
cleared, the same manual save proceeds normally (Fix 2).

### 7.5 Lock, dry run, duplicates

- `autoLock` is refreshed every 5 seconds by a recursive `setTimeout`; a lock
  older than 15 seconds is stale. Stop, pause, blocker, and end release it.
- A normal Stop or the end of the queue is shown in the status line, not as a
  red blocked reason; only an actual blocker makes the reason line red.
- There is no save-count cap. A run continues until Stop, a blocker, or the end
  of the queue (D-43).
- Dry run copies the queue and uses the current form metadata. It writes
  nothing to the queue, marker, saved log, history, or lock. A full Load, or a
  key-only Load while a queue exists, starts one automatically; a second Load
  invalidates the older scheduled run. Missing metadata or a missing key does
  not suppress the run: it stops at the first blocker and shows it in amber.
  The dry panel uses teal and the labels `IDLE`, `RUNNING`, `STOPPING`,
  `COMPLETE`, `STOPPED`, `STALE`, and `BLOCKED`; the status is one summary, such
  as `COMPLETE — all 40 would save as ACTIVE.` or
  `BLOCKED — 12 of 40 checked; stops at #13.` It never prints a line per
  question. Its own progress bar shows checked / remaining. Changing metadata,
  key, mode, queue position, or Reset marks the result `STALE`, and a live save
  that advances the queue does the same; invalidation is event-driven, not a
  poll of a stored stamp. Dry never changes the live panel.
- Auto-save has its own panel and one status line, using `IDLE`, `RUNNING`,
  `STOPPING`, `STOPPED`, `PAUSED`, `INCOMPLETE`, `COMPLETE`, `BLOCKED`, or
  `NEEDS-CHECK` with gray, blue, amber, green, or red text; color is never the
  only signal. Completion is checked before Stop, so a Stop after the final save
  shows `COMPLETE`. A live run token is invalidated by a full Load or Reset, so
  a finishing loop cannot overwrite the new idle state with `STOPPED` or
  `COMPLETE`; an error that escapes the loop ends `BLOCKED`. A stopped, paused,
  blocked, or needs-check state remains
  visible until the next Start or a new Load. On reload, `deriveLiveState(queue,
  savedLog)` shows green `COMPLETE` for a finished batch or amber
  `INCOMPLETE — queue resumed at X of N` where X is `queue.i + 1`; it never
  auto-resumes. A progress bar shows the queue position. The green saved box names the batch
  (`Batch: Subject / Category / Year — N questions (#first to #last)`) and shows
  only a summary such as `Saved this batch: #901 to #912, inactive`; full
  per-question details remain behind `Copy saved list`. When the run reaches the
  end, the status line says `Batch complete: Subject / Category / Year — N
  questions (#first to #last) · N saved.` A `Recent batches` box after the saved
  box shows the last 15 batches, newest first, one line each, for example
  `27 Oct 14:05 · CRS / JAMB / UTME / 2021 · 8 saved (#1785–#1792) · active`.
  Contiguous IDs use an en dash; gaps list the IDs. It survives Reset Queue and
  never blocks a save. An absent or malformed history key shows no box.
- Duplicate safeguards stop (not skip) the run in this order: the number is
  already in this batch's saved log; a retained entry from an earlier batch has
  a complete fingerprint with the same subject, category and year IDs and the
  same normalized question text (D-56); or a recent admin-table row has the same
  normalized subject, exam year, category and question text. A long row is the
  server's first 139 characters plus `…`; a truncated row of at least 40
  characters matches by prefix, and an untruncated row matches only the full
  text. A row whose year or category cannot be read falls back to subject and
  text. The fingerprint check reports the newest saved ID, year and category and
  never matches the current batch, a legacy entry, a partial fingerprint, or a
  label-only difference. The table check covers only the loaded 20 rows; the log
  check covers the retained 200 entries. Older saves and dropped entries are not
  visible.

All server-derived text is rendered with `textContent` or created nodes, never
`innerHTML`. Option sizes are compared in UTF-8 bytes.

## 8. Formatting and multiline text

- Stored Constant Text, question, and option text may contain only these exact
  lowercase marker pairs: `<u>`/`</u>` (D-66) and the five math shapes
  `<frac>`/`</frac>`, `<sup>`/`</sup>`, `<sub>`/`</sub>`, `<sqrt>`/`</sqrt>`,
  and `<matrix>`/`</matrix>` (D-97). Nothing else is formatting.
- Stems keep blank-line paragraph breaks; single wrapped lines fold into one
  space. Option values are always folded to one line, and explanations stay
  plain text in this release.
- Rendering escapes first and restores only the exact markers.
  `src/owner-tool/render.js` provides `format()` (escaped HTML with the six tag
  pairs restored), `render()` (created nodes, including the fraction, root, and
  matrix spans) and `strip()` (plain text for summaries); `deployed/render.php`
  provides the same rules server-side as `cbt_format_text()` and
  `cbt_strip_formatting()`. Both consume
  `tests/fixtures/render-markup.json`. A fraction splits at its first top-level
  `/` into `.cbt-frac-num` over `.cbt-frac-den` (horizontal border rule); a root
  renders `√` plus a `.cbt-sqrt-body` whose scalable top border overlaps and
  joins the glyph; a matrix with exactly four top-level `|` cells renders a
  bracketed 2×2 grid. Never use permissive `strip_tags`.
- The basic operator row is `± × ÷ ≠ ≈ ° π`. Square root appears only as the
  visual Root editor, which inserts `<sqrt>...</sqrt>` (D-103). A `More symbols`
  toggle opens the restored Greek, set theory and logic, and geometry and
  vectors grids; the exponent, subscript, fraction, and square-root character
  grids stay out because the visual shape editors cover them (D-105).
- `<u class=…>`, `<U>`, `<FRAC>`, other tags, encoded `&lt;u&gt;`, and unmatched
  opening or closing markers stay literal text. A marker whose own tag is
  already open, such as a second `<u>` inside an underline, also stays literal;
  that rule caps real nesting at the six distinct markers. The Underline button
  and the shape editors refuse to create malformed markers, and the shape
  editors additionally reject `<`, `>`, and the separator that would split the
  active shape.
- Constant Text, question stems, and the result table render with
  `white-space: pre-wrap`, so manual newlines and OCR paragraph breaks survive;
  the admin list summary is truncated after stripping the markers.
- In `cbt.php`, Constant Text uses weight 800 and the question stem uses weight
  700. Both remain bold, with the existing 17px/20px sizes retaining hierarchy.
- In the read-only admin panel, the Constant Text preview is a fixed 150px
  border-box matching the input's default height and uses vertical scrolling for
  overflow. The Question preview remains content-sized (D-104).
- Header year inference accepts 1900–2099.
- `cbtOwnerTool:v1` state belongs to the archived owner tool and is not read by
  the production helper; full re-paste or explicit Reset is required after a
  helper change.

See `docs/INVARIANTS.md` for the full rule list and which items are unverified.
