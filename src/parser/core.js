// Pure canonical OCR parsing engine for both browser and Node.js.
// Version: 2.5.28
// Contract: Pure parsing and diagnostics only; zero DOM, storage, or network dependencies.

const PARSER_VERSION = "2.5.28";
// Pure parsing and auto-save helpers. Browser DOM code lives in ui.js.
const FIXES = [
  [/govemment/gi, 'government'],
  [/persidential/gi, 'presidential'],
  [/resposible/gi, 'responsible']
];
const OPTION = /(?:^|\n|\s)([A-F])[^\S\n]*[.)][^\S\n]*|\n\s*([A-F])\s+(?=\d)/g;
const SECTION_DIVIDER = /^[^\S\r\n]*={3,}[^\S\r\n]*(?=\r?\n|$)/gm;
const KEY_LINE = /^\s*\(?\d{1,3}\)?\s*[.)\-:]?\s*\(?([A-F])\)?\s*(?:[.)]\s*)?(?:$|[-–—/|:,;=]\s|\(|\[)/i;
const PLACEHOLDER = /^\s*\(?\d{1,3}\)?\s*[.)\-:]?\s*[\[(]?\s*(?:missing|not\s+given|not\s+available|n\s*[/\\]\s*a|unavailable|no\s+answer)/i;
const STEM_LINE = /^\s*\d{1,3}[.)]\s+\S.{11,}/;
const KEY_WORD = /\b(ANSWERS?|KEY|SCHEME|SOLUTIONS?)\b/i;
const INLINE_PAIR = /(\d{1,3})\s*[.\-:)]\s*\(?([A-F])\)?(?![A-Za-z])/gi;
const LOOSE = { E: /\n[^\S\n]*E[^\S\n]+(?=\S)/, F: /\n[^\S\n]*F[^\S\n]+(?=\S)/ };
const STIMULUS_MARKER_LINE = /^[^\S\n]*(?:\[\[\s*(?:image|diagram)(?:\s*:\s*([^\]]*?))?\s*\]\]|\[\s*(?:image|diagram)(?:\s*:\s*([^\]]*?))?\s*\])[^\S\n]*$/i;
const STIMULUS_MARKER_INLINE = /\[\[\s*(?:image|diagram)(?:\s*:\s*([^\]]*?))?\s*\]\]/gi;
const MISSING_TEXT_FLAG = '[missing text] placeholder';
const MISSING_TEXT_RE = /\[[^\]]*missing[^\]]*\]/i;
const STIMULUS_INTRO = /\b(?:use|study|read|consider|refer\s+to|based\s+on|the\s+following|below|above)\b[^\n]{0,120}\b(?:information|data|table|schedule|list|diagram|figure|fig\.?\s*\d*|chart|passage|graph|extract|dialogue|conversation|quotation|quote|cartoon|comic|story|monologue|map|picture|illustration|images?|text)\b[^\n]{0,120}\bquestions?\b|\b(?:use|study|read|consider|refer\s+to|based\s+on)\b[^\n]{0,120}\b(?:to\s+answer|relates?\s+to)\b[^\n]{0,60}\bquestions?\s+(?:Q\s*)?\d{1,3}\b/i;
const STIMULUS_INTRO_PREFIX = /^[^\S\n]*(?:carefully\s+)?(?:use|study|read|consider|refer\s+to|the\s+following|below|above)\b[^.!?\n]{0,160}?\bquestions?\b(?:\s+(?:Q\s*)?\d{1,3}(?:\s*(?:and|to|[-–—&])\s*(?:Q\s*)?\d{1,3})*)?[^.!?\n]*?[.:][^\S\n]*/i;
const STIMULUS_IMAGE_NOUN = /\b(?:image|images|diagram|diagrams|figure|figures|fig\.?|cartoon|cartoons|comic|comics|picture|pictures|illustration|illustrations|drawing|drawings|sketch|sketches|map|maps|chart|charts|graph|graphs|photo|photograph|photographs|table|tables)\b/i;

function parseHeader(text) {
  const header = text.split('\n').slice(0, 3).join(' ').toUpperCase();
  let year = null;
  const ym = header.match(/\b((?:19|20)\d{2})\b/);
  if (ym) year = ym[1];
  return { year, header };
}

function pickSubjectIndex(header, optionTexts) {
  const aliases = [{
    match: /\bC\s*\.?\s*R\s*\.?\s*[SK]\b|\bCHRISTIAN RELIGIOUS(?:\s+STUDIES)?\b/,
    keywords: ['CRS', 'CHRISTIAN RELIGIOUS STUDIES', 'CHRISTIAN RELIGIOUS']
  }];
  let subjectSet = false;
  let selected = -1;
  for (const alias of aliases) {
    if (alias.match.test(header)) {
      for (let i = 0; i < optionTexts.length; i++) {
        const optText = (optionTexts[i] || '').toUpperCase();
        if (alias.keywords.some(kw => optText.includes(kw))) {
          selected = i;
          subjectSet = true;
          break;
        }
      }
    }
    if (subjectSet) break;
  }
  if (!subjectSet) {
    const subjectStr = header
      .replace(/\b((?:19|20)\d{2})\b/g, '')
      .replace(/\b(THE|AND|FOR|ANSWERS|QUESTIONS|STRUCTURED|IMPROVISED|PAPER|OBJECTIVE|SECTION|OF|IN|A)\b/g, '')
      .replace(/[^\w\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (subjectStr) {
      let bestMatchIndex = -1;
      let bestMatchScore = -1;
      for (let i = 0; i < optionTexts.length; i++) {
        const optText = (optionTexts[i] || '').toUpperCase();
        if (!optText || optText.includes('-- SELECT')) continue;
        if (subjectStr.includes(optText)) {
          if (optText.length > bestMatchScore) {
            bestMatchScore = optText.length;
            bestMatchIndex = i;
          }
        } else if (optText.includes(subjectStr)) {
          if (subjectStr.length > bestMatchScore) {
            bestMatchScore = subjectStr.length;
            bestMatchIndex = i;
          }
        } else {
          const optWords = optText.split(' ');
          const subWords = subjectStr.split(' ');
          let overlap = 0;
          for (const w of subWords) {
            if (w.length > 2 && optWords.includes(w)) overlap++;
          }
          if (overlap > 0 && overlap > bestMatchScore) {
            bestMatchScore = overlap;
            bestMatchIndex = i;
          }
        }
      }
      if (bestMatchIndex !== -1) {
        selected = bestMatchIndex;
        subjectSet = true;
      }
    }
  }
  return selected;
}

function compactExamAcronyms(text) {
  return text
    .replace(/(?:[A-Z]\.[^\S\n]*){2,}[A-Z]\.?(?![A-Za-z])/g, run => run.replace(/[^A-Z]/g, ''))
    .replace(/\b(?:W\s+A\s+S\s+S\s+C\s+E|W\s+A\s+S\s+C\s+E|W\s+A\s+E\s+C|S\s+S\s+C\s+E|N\s+E\s+C\s+O|J\s+A\s+M\s+B|U\s+T\s+M\s+E|G\s+C\s+E)\b/g, run => run.replace(/\s+/g, ''))
    .replace(/\bPOSTUTME\b/g, 'POST UTME');
}

function pickCategoryIndex(header, optionTexts) {
  const normalized = compactExamAcronyms(header);
  const rules = [
    { match: /\bPOST[\s-]*UTME\b/, keywords: ['POST UTME'] },
    { match: /\bJAMB\b|\bUTME\b/, keywords: ['JAMB', 'UTME'] },
    { match: /\bWASSCE\b|\bWASCE\b|\bWAEC\b|\bSSCE\b|\bNECO\b|\bGCE\b/, keywords: ['WASCE', 'WASSCE', 'WAEC', 'SSCE', 'NECO', 'GCE'] },
    { match: /\bGENERAL[\s-]+PRACTICE\b/, keywords: ['GENERAL PRACTICE'] }
  ];
  for (const rule of rules) {
    if (!rule.match.test(normalized)) continue;
    for (let i = 0; i < optionTexts.length; i++) {
      const optText = (optionTexts[i] || '').toUpperCase();
      if (!optText || optText.includes('-- SELECT')) continue;
      if (rule.keywords.some(kw => optText.includes(kw))) return i;
    }
    return -1;
  }
  return -1;
}

const REGION_STEM = /^[^\S\n]*(\d{1,3})\s*\.\s+(\S.*)$/;
const REGION_OPTION = /^[^\S\n]*(?:\(\s*[A-Fa-f]\s*\)|[A-Fa-f]\s*[.)]|[A-F]\/[^\S\n]+)[^\S\n]*\S/;
const REGION_SECTION_WORD = /^(?:section|part|paper)\b/i;
const REGION_INSTRUCTION = /\b(?:lettered\s+A\s+to\s+D|from\s+the\s+words|choose\s+(?:the|a|an|one)|select\s+the|pick\s+the|answer\s+(?:all|the|questions?)|read\s+the|study\s+the|use\s+the|refer\s+to|complete\s+each|fill\s+(?:each|in\s+the)|the\s+following\s+(?:passage|words|sentences?|questions?)|questions?\s+\d{1,3}\s*(?:to|and|[-–—])\s*\d{1,3})\b/i;
const REGION_PAREN = /(^|[^A-Za-z])\(\s*([A-Fa-f])\s*\)\s*[.)]*[^\S\n]*/g;
const REGION_LABEL = /(?:^|\n)[^\S\n]*([A-Fa-f])[^\S\n]*(?:\n[^\S\n]*)?[.)][^\S\n]*/g;

const STIMULUS_LIST_ENTRY = /^(?:[IVXLC]{1,7}|[ivxlc]{1,7})[^\S\n]*[.)][^\S\n]+\S/;
const OWNED_STIMULI = Symbol('owned stimuli');
const OWNED_BODY = Symbol('owned stimulus body');
const SHARED_LINE = Symbol('shared source line');

function sourceOrder(a, b) {
  return a[SHARED_LINE] - b[SHARED_LINE];
}

function stimulusListEntry(line) {
  const t = String(line == null ? '' : line).trim();
  return t.length <= 90 && !/[?:]$/.test(t) && STIMULUS_LIST_ENTRY.test(t);
}

function regionHeading(t) {
  if (t.length > 90) return false;
  if (REGION_SECTION_WORD.test(t)) return explicitSectionHeading(t);
  if (/[?.!:;,]$/.test(t)) return false;
  if (/[a-z]/.test(t)) return false;
  return t.split(/\s+/).length >= 2 && /[A-Z]/.test(t);
}

function regionInstruction(t) {
  return t.length >= 12 && t.length <= 400 && REGION_INSTRUCTION.test(t);
}

function structuralOptionText(text) {
  const t = String(text == null ? '' : text).trim();
  if (regionHeading(t)) return true;
  if ([...t.matchAll(/\b(?:section|part|paper)\s+/gi)].some(match => explicitSectionHeading(t.slice(match.index)))) return true;
  if (t.length >= 12 && REGION_INSTRUCTION.test(t)) return true;
  if (/^(?:from\s+the\s+words|choose\s+the|answer\s+all|answer\s+the\s+questions?|read\s+the\s+(?:following|passage|extract)|study\s+the\s+(?:following|passage|table))\b/i.test(t)) return true;
  return /\blettered\s+A\s+to\s+D\b/i.test(t)
    || /\bquestions?\s+\d{1,3}\s*(?:to|and|[-–—])\s*\d{1,3}\b/i.test(t);
}

const INLINE_OPTION_SET = /(?:^|[^A-Za-z])([A-Fa-f])\s*(?:[.)]|\/(?=\s))/g;

function inlineOptionSet(text, required = REQUIRED_OPTION_LETTERS.length) {
  let next = 0;
  for (const match of String(text == null ? '' : text).matchAll(INLINE_OPTION_SET)) {
    if (match[1].toUpperCase() === REQUIRED_OPTION_LETTERS[next]) next++;
    if (next === required) return true;
  }
  return false;
}

function regionLineKind(line) {
  const t = String(line == null ? '' : line).trim();
  if (!t) return 'blank';
  if (/^={3,}$/.test(t)) return 'divider';
  const stem = REGION_STEM.exec(line);
  if (stem) {
    const body = stem[2].trim();
    const bareKey = /^[A-Fa-f]\s*[.)]?$/.test(body);
    const noStem = /^\(?\s*[A-Fa-f]\s*[.)]/.test(body);
    if (!bareKey && !noStem) return 'stem';
  }
  if (stimulusKeyHeading(line) || KEY_LINE.test(line) || PLACEHOLDER.test(line)) return 'key';
  if (REGION_OPTION.test(line)) return 'option';
  if (regionHeading(t)) return 'heading';
  if (regionInstruction(t)) return 'instruction';
  return 'text';
}

function optionLinesAhead(lines, index, limit = lines.length) {
  let found = 0;
  for (let j = index + 1; j < limit; j++) {
    const kind = regionLineKind(lines[j]);
    if (kind === 'option' && ++found >= 2) return true;
    if (kind !== 'option' && kind !== 'text' && kind !== 'blank') break;
  }
  return false;
}

function headRegionGroups(lines, kinds, list) {
  let i = 0;
  while (i < lines.length) {
    const kind = kinds[i];
    if (kind === 'blank') {
      i++;
      continue;
    }
    const parts = [];
    let blanks = 0;
    let j = i;
    while (j < lines.length) {
      const k = kinds[j];
      if (k === 'blank') {
        if (kind === 'heading') break;
        blanks++;
        j++;
        continue;
      }
      if (k !== kind) break;
      if (parts.length) parts.push(blanks ? '\n\n' : '\n');
      parts.push(lines[j].trim());
      blanks = 0;
      j++;
    }
    const text = parts.join('');
    const passage = kind === 'shared' || kind === 'text' || kind === 'option'
      || (kind === 'instruction' && stimulusIntroLine(text));
    list.push({ kind: passage ? 'passage' : kind, text });
    i = j;
  }
}

function splitRegions(text) {
  const src = String(text == null ? '' : text).replace(/\r\n?/g, '\n');
  const lines = src.split('\n');
  const kinds = lines.map((line, i) => {
    const kind = regionLineKind(line);
    return kind === 'text' && corroboratedSectionHeading(lines, i) > i ? 'heading' : kind;
  });
  const chunks = [];
  const head = [];
  const headKinds = [];
  const otherHead = [];
  const leadingClaims = [];
  const trailing = [];
  let current = null;
  let pending = [];
  let last = 0;
  let sawOption = false;
  let bareOption = false;
  let inStimulusBlock = false;

  function append(line, kind) {
    if (current) current.lines.push(line);
    else {
      head.push(line);
      headKinds.push(kind);
      if (kind !== 'shared') otherHead.push(line);
    }
  }

  function finish() {
    if (!current) return;
    const chunk = { num: current.num, text: current.lines.join('\n'), structural: current.structural };
    if (current.claims?.length) chunk[OWNED_STIMULI] = current.claims;
    chunks.push(chunk);
    current = null;
    sawOption = false;
    bareOption = false;
    inStimulusBlock = false;
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const kind = kinds[i];
    if (kind === 'stem') {
      const n = +REGION_STEM.exec(line)[1];
      if (last && (n <= last || n > last + 5)) {
        append(line, kind);
        bareOption = false;
        continue;
      }
      finish();
      const stemBody = REGION_STEM.exec(line)[2];
      current = { num: n, lines: [stemBody], structural: pending };
      pending = [];
      last = n;
      // An inline option set (or 3+ non-initialism inline options) owns a
      // following heading/instruction the same way whole-line options do.
      sawOption = inlineOptionSet(stemBody)
        || (countedOptionMatches(stemBody).length >= 3 && inlineOptionSet(stemBody, 3));
      bareOption = false;
      inStimulusBlock = false;
      continue;
    }
    if (kind === 'blank') {
      append(line, kind);
      bareOption = false;
      if (inStimulusBlock === 'body') inStimulusBlock = false;
      continue;
    }
    if (kind === 'option') {
      if (current) {
        current.lines.push(line);
        sawOption = true;
        bareOption = false;
        inStimulusBlock = false;
      } else {
        append(line, kind);
      }
      continue;
    }
    const claim = readRangedStimulus(lines, i, current ? current.num : null);
    if (claim && (current ? sawOption && completeOptionTail(current.lines.join('\n'))
      : countedOptionMatches(otherHead.join('\n')).length < 2)) {
      // The projected lines on either side retain their original order. An
      // interval removed here sorts in the gap before the next projected line.
      claim.stimulus[SHARED_LINE] = (current ? current.lines.length : otherHead.length) - 0.5;
      if (current) {
        if (!current.claims) current.claims = [];
        current.claims.push(claim.stimulus);
      } else {
        leadingClaims.push(claim.stimulus);
        for (let j = i; j < claim.to; j++) append(lines[j], 'shared');
      }
      i = claim.to - 1;
      inStimulusBlock = false;
      bareOption = false;
      continue;
    }
    // Unresolved visual/table input stays available to the established marker
    // detector. Its captions cannot, by themselves, open an orphan item.
    const insideLegacyBlock = inStimulusBlock && !sharedSectionBoundary(line, i, lines);
    if (current && !insideLegacyBlock && (kind === 'heading' ||
      (kind === 'instruction' && sawOption && !(bareOption && /^["'\u201c\u2018].*["'\u201d\u2019]$/.test(line.trim())) && !stimulusIntroLine(line)))) {
      pending.push({ kind, text: line.trim() });
      bareOption = false;
      inStimulusBlock = false;
      continue;
    }
    if (kind === 'text' && current && sawOption && !bareOption && !inStimulusBlock && !isBareOptionLabel(line)) {
      if (optionLinesAhead(lines, i)) {
        finish();
        current = { num: null, lines: [line], structural: [] };
        continue;
      }
    }
    if (current && sawOption && stimulusIntroLine(line)) {
      inStimulusBlock = 'intro';
    } else if (inStimulusBlock && line.trim()) {
      inStimulusBlock = 'body';
    }
    bareOption = Boolean(current && isBareOptionLabel(line));
    if (bareOption) sawOption = true;
    append(line, kind);
  }
  finish();
  for (const item of pending) trailing.push(item);

  const headText = head.join('\n');
  const leading = [];
  if (headText.trim()) {
    // BLOCK-31: a spaced dotted initial run (`C. I. F.`) is text, not option
    // evidence, so the head keeps its leading-stimulus shape.
    const headOptions = countedOptionMatches(otherHead.join('\n')).length;
    if (headOptions >= 2) {
      chunks.unshift({ num: null, text: headText, structural: [] });
    } else {
      headRegionGroups(head, headKinds, leading);
    }
  }

  const flat = [];
  chunks.forEach((chunk, index) => {
    for (const item of chunk.structural || []) flat.push({ kind: item.kind, text: item.text, at: index });
  });
  for (const item of trailing) flat.push({ kind: item.kind, text: item.text, at: chunks.length });

  const all = [];
  const leadingStop = (flat.length ? flat[0].at : chunks.length) - 1;
  for (const item of leading) all.push({ kind: item.kind, text: item.text, fromIndex: 0, toIndex: leadingStop });
  for (let i = 0; i < flat.length; i++) {
    const item = flat[i];
    let nextAt = chunks.length;
    for (let j = i + 1; j < flat.length; j++) {
      if (flat[j].at > item.at) {
        nextAt = flat[j].at;
        break;
      }
    }
    all.push({
      kind: item.kind,
      text: item.text,
      fromIndex: item.at,
      toIndex: item.at >= chunks.length ? chunks.length : nextAt - 1
    });
  }

  chunks.forEach((chunk, index) => {
    const governing = all.filter(region =>
      index >= region.fromIndex && index <= region.toIndex &&
      (region.kind === 'heading' || region.kind === 'instruction'));
    if (governing.length) chunk.sectionInstruction = governing.map(region => region.text).join('\n');
  });

  const regions = all.map(region => ({
    kind: region.kind,
    text: region.text,
    from: chunks[region.fromIndex] ? chunks[region.fromIndex].num : null,
    to: chunks[region.toIndex] ? chunks[region.toIndex].num : null
  }));
  const result = { chunks, regions };
  if (chunks.some(chunk => Number.isInteger(chunk.num))) {
    const leadingStimuli = leadingClaims.concat(extractLegacyLeadingStimuli(otherHead)).sort(sourceOrder);
    if (leadingStimuli.length) result[OWNED_STIMULI] = leadingStimuli;
  }
  return result;
}

function keyRunLine(line) {
  // LF01 BLOCK-1: a compact answer-key footer (`1. A  2. C  ...`) is one line
  // of number/letter pairs only, so it is a key run and not option text.
  const t = String(line == null ? '' : line).trim();
  if (!t || keyPairs(t).length < 2) return false;
  const rest = t.replace(/(\d{1,3})\s*[.\-:)]*\s*\(?([A-Fa-f])\)?(?![A-Za-z])/g, '');
  // LF01 BLOCK-6: only separators may remain. A wrapped authored option line
  // such as `3 a + 2 b = 7` also looks like two pairs, but its remaining
  // operators and digits prove it is expression text, not a key footer.
  return /^[\s,;:|·•\/\\\-–—.()&]*$/.test(rest);
}

function withoutManualFooter(text) {
  // BLOCK-34: the manual adapter parses one paste without section filtering, so
  // a trailing divider run or answer-key footer must not land in Option D.
  const lines = String(text == null ? '' : text).split('\n');
  let end = lines.length - 1;
  while (end >= 0) {
    const t = lines[end].trim();
    if (!t || stimulusDividerLine(t) || stimulusKeyHeading(t) || KEY_LINE.test(t)
      || keyRunLine(t)) {
      end--;
      continue;
    }
    break;
  }
  return (end === lines.length - 1 ? lines : lines.slice(0, end + 1)).join('\n');
}

function splitQuestions(text) {
  return splitRegions(text).chunks.map(chunk => Object.assign({}, chunk, {
    text: withoutManualFooter(chunk.text)
  }));
}

function splitQuestionRegions(text) {
  if (/(?:^|\n)[^\S\n]*\d{1,3}\.\s+/.test(text)) return splitRegions(text);
  const bullets = splitBulletQuestions(text);
  return bullets ? { chunks: bullets, regions: [] } : splitRegions(text);
}

function splitBulletQuestions(text) {
  const marks = [...text.matchAll(/(?:^|\n)[^\S\n]*\*[^\S\n]+/g)];
  if (marks.length < 2) return null;
  return marks.map((m, i) => ({
    num: null,
    text: text.slice(m.index + m[0].length, marks[i + 1]?.index)
  }));
}

function splitQuestionItems(text) {
  return splitQuestionRegions(text).chunks;
}

function isOptionAbbreviation(raw, match) {
  if (/\s$/.test(match[0])) return false;
  return /^[A-Z](?:\.|\s|$)/.test(raw.slice(match.index + match[0].length));
}

function orderedOptionCompletion(raw, matches, index) {
  const from = REQUIRED_OPTION_LETTERS.indexOf(matches[index].letter);
  if (from < 0) return false;
  const expected = REQUIRED_OPTION_LETTERS.slice(from);
  const seen = [matches[index].letter];
  for (let i = index + 1; i < matches.length && seen.length < expected.length; i++) {
    if (seen.includes(matches[i].letter)) continue;
    // BLOCK-1: only a label that opens its own option line supplies the
    // ordered set; a letter mentioned inside an option body does not.
    if (!isOptionLineStart(raw, matches[i])) continue;
    seen.push(matches[i].letter);
  }
  return seen.join('') === expected;
}

function isOptionLineStart(raw, token) {
  // A label match starts on its leading whitespace; test the letter itself.
  let start = token.start;
  while (start < token.end && raw.charAt(start) !== token.letter) start++;
  const lineStart = raw.lastIndexOf('\n', start - 1) + 1;
  if (!/^[^\S\n]*$/.test(raw.slice(lineStart, start))) return false;
  const lineEnd = raw.indexOf('\n', token.end);
  if (/[^\s]/.test(raw.slice(token.end, lineEnd === -1 ? raw.length : lineEnd))) return true;
  // BLOCK-1: an OCR wrap can leave the label alone on its line, with the
  // option text starting on the immediately following line (`\nA.\nKennedy`).
  if (lineEnd === -1) return false;
  const nextEnd = raw.indexOf('\n', lineEnd + 1);
  return /[^\s]/.test(raw.slice(lineEnd + 1, nextEnd === -1 ? raw.length : nextEnd));
}

function isRealOptionBoundary(raw, token, matches) {
  if (!isOptionLineStart(raw, token)) return false;
  const letter = raw.charAt(token.start);
  const index = matches.findIndex(match =>
    match.letter === letter && match.start <= token.start && match.end >= token.end);
  return index !== -1 && orderedOptionCompletion(raw, matches, index);
}

function restoredOptionMatch(raw, tokens, letter, covered) {
  // BLOCK-3: a restore must never pick the label inside an earlier stem
  // initialism (`A. D.`, `A. B.`) or a later in-text mention. Prefer the
  // trailing covered label that opens an option line; otherwise take the
  // trailing covered spaced label, which is the real boundary in an inline
  // set. Unspaced abbreviations (`A.D.`) never qualify.
  const candidates = tokens.filter(token => {
    if (token.letter !== letter || !covered(token)) return false;
    if (token.start > 0 && !/\s/.test(raw.charAt(token.start - 1))) return false;
    return !/^[A-Z](?:\.|\s|$)/.test(raw.slice(token.end));
  });
  const boundaries = candidates.filter(token => isOptionLineStart(raw, token));
  if (boundaries.length) return boundaries[boundaries.length - 1];
  return candidates.length ? candidates[candidates.length - 1] : null;
}

function initialismTokens(raw) {
  const tokens = [];
  for (const m of raw.matchAll(/[A-Z]\./g)) {
    const start = m.index;
    if (start > 0 && /[A-Za-z0-9]/.test(raw[start - 1])) continue;
    tokens.push({ letter: raw.charAt(start), start, end: start + 2 });
  }
  return tokens;
}

function spacedInitialismSpans(raw, matches) {
  // D-111: a spaced dotted run is initialism text, but a real option line that
  // starts right after it (`John F.` or `C. I. F.` then `A.`) is a boundary and
  // ends the run instead of being absorbed into it.
  const list = Array.isArray(matches) ? matches : [];
  const tokens = initialismTokens(raw);
  const spans = [];
  let runStart = -1;
  let runEnd = -1;
  for (const token of tokens) {
    if (isRealOptionBoundary(raw, token, list)) {
      if (runEnd - runStart > 2) spans.push([runStart, runEnd]);
      runStart = -1;
      runEnd = -1;
      continue;
    }
    if (runStart < 0) {
      runStart = token.start;
      runEnd = token.end;
      continue;
    }
    if (/^\s*$/.test(raw.slice(runEnd, token.start))) {
      runEnd = token.end;
      continue;
    }
    if (runEnd - runStart > 2) spans.push([runStart, runEnd]);
    runStart = token.start;
    runEnd = token.end;
  }
  if (runStart >= 0 && runEnd - runStart > 2) spans.push([runStart, runEnd]);
  return spans;
}

function countedOptionMatches(raw) {
  // BLOCK-31: the head/leading checks count only real option labels, so a spaced
  // dotted initial run (`C. I. F.`) never fabricates a question.
  const text = String(raw == null ? '' : raw);
  const found = [];
  for (const m of text.matchAll(OPTION)) {
    found.push({ letter: m[1], start: m.index, end: m.index + m[0].length });
  }
  for (const m of text.matchAll(/\(\s*([A-Fa-f])\s*\)/g)) {
    found.push({ letter: m[1].toUpperCase(), start: m.index, end: m.index + m[0].length, parenLower: m[1] !== m[1].toUpperCase() });
  }
  const spans = spacedInitialismSpans(text, found);
  return found.filter(token => !spans.some(span => token.start < span[1] && token.end > span[0]));
}

const OPTION_LETTERS = 'ABCDEF';
const REQUIRED_OPTION_LETTERS = 'ABCD';
const QUESTION_BOUNDARY = /(?:^|\s)\d{1,3}\.\s/;

function optionLabelMatches(raw, scanRaw) {
  const found = [];
  for (const m of scanRaw.matchAll(OPTION)) {
    const letter = m[1] || m[2];
    if (!letter) continue;
    if (isOptionAbbreviation(raw, m)) continue;
    found.push({ letter, start: m.index, end: m.index + m[0].length });
  }
  for (const m of scanRaw.matchAll(REGION_PAREN)) {
    found.push({
      letter: m[2].toUpperCase(),
      start: m.index + m[1].length,
      end: m.index + m[0].length,
      parenLower: m[2] !== m[2].toUpperCase()
    });
  }
  for (const m of scanRaw.matchAll(REGION_LABEL)) {
    const offset = m[0].indexOf(m[1]);
    found.push({ letter: m[1].toUpperCase(), start: m.index + offset, end: m.index + m[0].length });
  }
  found.sort((a, b) => a.start - b.start || b.end - a.end);
  // LF01: a parenthetical cross-reference keeps that letter's real label; it is
  // only dropped when the same letter has a non-reference boundary.
  const filtered = dropReferenceLabels(scanRaw, found);
  found.length = 0;
  for (const item of filtered) found.push(item);
  const matches = [];
  for (const item of found) {
    const last = matches[matches.length - 1];
    if (last && item.start < last.end) {
      if (item.end > last.end) last.end = item.end;
      continue;
    }
    matches.push(item);
  }
  return matches;
}

function optionCandidateFrom(matches, startIndex) {
  const picked = [matches[startIndex]];
  const used = new Set([startIndex]);
  const startLetter = matches[startIndex].letter;
  let cursor = startIndex;
  for (const letter of OPTION_LETTERS.slice(OPTION_LETTERS.indexOf(startLetter) + 1)) {
    let next = -1;
    for (let i = cursor + 1; i < matches.length; i++) {
      if (matches[i].letter === letter && !used.has(i)) {
        next = i;
        break;
      }
    }
    if (next === -1) {
      for (let i = startIndex + 1; i < cursor; i++) {
        if (matches[i].letter === letter && !used.has(i)) {
          next = i;
          break;
        }
      }
    }
    if (next === -1) continue;
    picked.push(matches[next]);
    used.add(next);
    cursor = next;
  }
  return picked;
}

function bracketedMention(raw, token) {
  // BLOCK-42: a label inside same-line parentheses is an option-body mention
  // (`(see D. note)`), so it neither hides the real physical line for that
  // letter nor re-orders the set (DECISIONS.md D-111).
  const text = String(raw == null ? '' : raw);
  const lineStart = text.lastIndexOf('\n', token.start - 1) + 1;
  let depth = 0;
  for (let i = lineStart; i < token.start; i++) {
    if (text.charAt(i) === '(') depth++;
    else if (text.charAt(i) === ')' && depth > 0) depth--;
  }
  if (!depth) return false;
  const lineEnd = text.indexOf('\n', token.end);
  return text.slice(token.end, lineEnd === -1 ? text.length : lineEnd).indexOf(')') !== -1;
}

function preferPhysicalOptionLines(raw, picked, matches) {
  // BLOCK-36: inside a wrapped set (a bare `A.` label on its own line) a letter
  // mentioned in the option body (`(see D. note)`) is not the real boundary when
  // a physical option line for that letter exists between its neighbours. The
  // frozen D-91/PC03 single-line layouts keep their first-occurrence result.
  if (!raw || !picked.length) return picked;
  if (!String(raw).split('\n').some(line => isBareOptionLabel(line))) return picked;
  const chosen = picked.slice();
  for (let i = 0; i < chosen.length; i++) {
    if (isOptionLineStart(raw, chosen[i])) continue;
    const prev = i > 0 ? chosen[i - 1] : null;
    const next = i + 1 < chosen.length ? chosen[i + 1] : null;
    // BLOCK-40: a label that continues the same physical line as the previous
    // selected boundary is that option set's real boundary, so a later
    // line-start repeat of the letter stays in the option's text. A mention
    // that sits before its predecessor (BLOCK-36) is unaffected.
    const sameLineAfterPrev = Boolean(prev && chosen[i].start > prev.end
      && !/[\r\n]/.test(String(raw).slice(prev.end, chosen[i].start)));
    // BLOCK-42: a bracketed same-line mention is text even there, so the real
    // physical option line for that letter wins instead.
    if (sameLineAfterPrev && !bracketedMention(raw, chosen[i])) continue;
    const replacement = matches.find(m => m.letter === chosen[i].letter
      && isOptionLineStart(raw, m)
      && (!prev || m.start > prev.start)
      && (!next || m.start < next.start));
    if (replacement) chosen[i] = replacement;
  }
  return chosen;
}

function dropReferenceLabels(raw, list) {
  // LF01 BLOCK-3: compare letters case-insensitively, so one real label for a
  // letter drops every parenthetical mention of it whatever its case.
  const solid = list.filter(item => !parentheticalReference(raw, item));
  return list.filter(item => !parentheticalReference(raw, item)
    || !solid.some(other => other.letter.toUpperCase() === item.letter.toUpperCase()));
}

function parentheticalReference(raw, token) {
  // LF01: `(see C.)` inside a stem or option is a cross-reference to another
  // option, not a boundary for that letter. Only a same-line parenthetical
  // introduced by a reference word counts, and the real label must exist.
  const text = String(raw == null ? '' : raw);
  let at = token.start;
  // LF01 BLOCK-7: the raw span keeps its original case, so the label position
  // must be found case-insensitively; otherwise a lowercase `(see c.)` never
  // looks like a reference and its letter becomes a false boundary.
  while (at < token.end && text.charAt(at).toUpperCase() !== token.letter) at++;
  const reference = /\(\s*(?:see(?:\s+also)?|refer\s+to|compare|cf\.?)\s*:?\s*$/i;
  const lineStart = text.lastIndexOf('\n', at - 1) + 1;
  let before = text.slice(lineStart, at);
  if (!reference.test(before) && /^[^\S\n]*$/.test(before) && lineStart > 0) {
    // LF01 BLOCK-3: a folded single OCR wrap may put the label on the next
    // line; the reference word and the closing paren still qualify it.
    const prevStart = text.lastIndexOf('\n', lineStart - 2) + 1;
    const wrapped = text.slice(prevStart, lineStart - 1) + ' ';
    if (reference.test(wrapped)) before = wrapped;
  }
  if (!reference.test(before)) return false;
  const lineEnd = text.indexOf('\n', at);
  return text.slice(at, lineEnd === -1 ? text.length : lineEnd).indexOf(')') !== -1;
}

function bestOptionCandidate(matches, raw) {
  // LF01 BLOCK-2: the real A-D boundaries are one increasing chain, so a
  // mid-line mention of a later letter cannot become that option's boundary
  // ahead of the real following label (`Vitamin C.` before the real C line).
  // D-91 inline layouts keep their result because their first chain is also
  // the first match for each letter.
  let picked = null;
  for (let i = 0; i < matches.length; i++) {
    if (matches[i].letter !== 'A') continue;
    const chain = optionCandidateFrom(matches, i);
    if (chain.slice(0, 4).map(p => p.letter).join('') === REQUIRED_OPTION_LETTERS) {
      picked = chain.slice(0, 4);
      break;
    }
  }
  if (!picked) {
    // Incomplete or out-of-order sets keep the historical first-match rule.
    picked = [];
    for (const letter of REQUIRED_OPTION_LETTERS) {
      const match = matches.find(p => p.letter === letter);
      if (match) picked.push(match);
    }
  }
  if (!picked.length) return null;
  const physical = preferPhysicalOptionLines(raw, picked, matches);
  if (physical !== picked && physical.map(p => p.letter).join('') === picked.map(p => p.letter).join('')) {
    picked.length = 0;
    for (const p of physical) picked.push(p);
  }
  const d = picked.find(p => p.letter === 'D');
  if (d) {
    const e = matches.find(p => p.letter === 'E' && p.start > d.end);
    const f = e
      ? matches.find(p => p.letter === 'F' && p.start > e.end)
      : matches.find(p => p.letter === 'F' && p.start > d.end);
    if (e) picked.push(e);
    if (f) picked.push(f);
  }
  return { picked };
}

function hasUnnumberedDuplicateSet(raw, matches) {
  const complete = [];
  for (let i = 0; i < matches.length; i++) {
    if (matches[i].letter !== 'A') continue;
    const picked = optionCandidateFrom(matches, i);
    const letters = new Set(picked.map(p => p.letter));
    if ([...REQUIRED_OPTION_LETTERS].every(letter => letters.has(letter))) complete.push(picked);
  }
  complete.sort((a, b) => a[0].start - b[0].start);
  for (let i = 0; i < complete.length; i++) {
    const firstD = complete[i].find(p => p.letter === 'D');
    if (!firstD) continue;
    for (let j = i + 1; j < complete.length; j++) {
      const secondA = complete[j].find(p => p.letter === 'A');
      if (!secondA || secondA.start <= firstD.end) continue;
      return !QUESTION_BOUNDARY.test(raw.slice(firstD.end, secondA.start));
    }
  }
  return false;
}

function stimulusNumberTokens(line) {
  return (line.match(/[₦$£€]?\d[\d,]*(?:\.\d+)?/g) || []).length;
}

function stimulusQuestionLine(line) {
  return /^[^\S\n]*\d{1,3}\.\s+/.test(line);
}

function stimulusOptionLine(line) {
  return /^[^\S\n]*(?:\(\s*[A-Fa-f]\s*\)|[A-F][^\S\n]*[.)]|[a-f][^\S\n]*(?:\)|\.(?=[^\S\n]|$))|[A-Fa-f]\/[^\S\n]+)[^\S\n]*\S?/.test(line)
    || /^[^\S\n]*[A-F][^\S\n]+(?=\d)/.test(line);
}

function isBareOptionLabel(line) {
  return /^[^\S\n]*(?:\(\s*[A-Fa-f]\s*\)|[A-Fa-f][^\S\n]*(?:\)|\.(?=[^\S\n]|$))|[A-Fa-f]\/)[^\S\n]*$/.test(line);
}

function stimulusDividerLine(line) {
  return /^[^\S\n]*={3,}[^\S\n]*$/.test(line);
}

function stimulusKeyHeading(line) {
  return /^\s*(?:answer\s*key|answers?|key|scheme|solutions?)\s*:?\s*$/i.test(line);
}

function stimulusStructuralLine(line) {
  return stimulusQuestionLine(line)
    || stimulusOptionLine(line)
    || inlineOptionSet(line)
    || stimulusDividerLine(line)
    || stimulusKeyHeading(line)
    || KEY_LINE.test(line)
    || PLACEHOLDER.test(line);
}

function stimulusIntroRangeText(line) {
  const s = String(line == null ? '' : line).trim();
  const leadRe = /\bquestions?\s+/gi;
  let lead;
  while ((lead = leadRe.exec(s))) {
    const pos = lead.index + lead[0].length;
    const first = s.slice(pos).match(/^(?:Q\s*)?\d{1,3}(?!\d)/i);
    if (!first) continue;
    const afterFirst = s.slice(pos);
    if (/^(?:Q\s*)?\d+(?:,\d{3}\b|\.\d|\/\d|\s*[-–—]\s*\d+\s*[-–—]\s*\d+)/i.test(afterFirst)) continue;
    let end = pos + first[0].length;
    let count = 1;
    let safeEnd = 0;
    let safeCount = 0;
    let inCommaTail = false;
    while (end < s.length) {
      const rest = s.slice(end);
      const next = rest.match(/^(\s*(?:,\s*(?:and|&)|[-–—]|to|and|&|,)\s*)((?:Q\s*)?\d{1,3}(?!\d))/i);
      if (!next) break;
      const conn = next[1];
      const tok = next[2];
      const afterConn = rest.slice(conn.length);
      if (/^(?:Q\s*)?\d+(?:,\d{3}\b|\.\d|\/\d|\s*[-–—]\s*\d+\s*[-–—]\s*\d+)/i.test(afterConn)) break;
      if (/^\s*,/.test(conn)) {
        if (count >= 2 && !inCommaTail) {
          safeEnd = end;
          safeCount = count;
        }
        inCommaTail = true;
      }
      end += next[0].length;
      count++;
      const afterTok = s.slice(end);
      // BLOCK-10, BLOCK-11 & BLOCK-19: a locator phrase after a comma-list member
      // (e.g. `in the same section.` or `in the table above.`) qualifies only when
      // followed by a clause terminator/list continuation, not a verb predicate.
      const validEnd = /^(?:$|\s*(?:[.,;:!?)\]]|$)|\s+(?:below|above|following|only|respectively|are|refer|use|based|on|for|from|of|under|with|which|that)\b|\s+in\s+(?:(?:the|this|that|these|those)\s+(?:(?:above|below|following|same)\s+)?(?:section|part|diagram|figure|chart|table|graph|passage|extract|box|list|schedule|questions?|paper|exam|test|exercise)|section|part)(?:\s+(?:below|above|following|only|respectively)\b)?(?=$|\s*(?:[.,;:!?)\]]|$)|\s+(?:and|&)\s+(?:Q\s*)?\d{1,3}\b|\s*,\s*(?:(?:and|&)\s*)?(?:Q\s*)?\d{1,3}\b))/i.test(afterTok);
      if (!inCommaTail || /^Q/i.test(tok) || validEnd) {
        safeEnd = end;
        safeCount = count;
        inCommaTail = false;
      }
    }
    if (safeCount >= 2) return s.slice(pos, safeEnd);
  }
  return '';
}

function stimulusIntroLine(line) {
  if (stimulusStructuralLine(line)) return false;
  const t = line.trim();
  if (!t || t.length > 220) return false;
  if (/\?$/.test(t) || /^["'\u201c\u2018].*["'\u201d\u2019]$/.test(t)) return false;
  return STIMULUS_INTRO.test(t)
    || (stimulusIntroRangeText(t) !== '' && /\b(?:below|above|following)\b/i.test(t));
}

function stimulusStrongTableLine(line) {
  const t = line.trim();
  if (!t) return false;
  if (/^\|.*\|$/.test(t)) return true;
  if (/^[-+|: ]{3,}$/.test(t)) return true;
  if (/^[A-Za-z][A-Za-z0-9 /&().'\-]{0,60}\s*[:=]\s*[₦$£€]?\s*[\d(]/i.test(t)) return true;
  if (/^(?:total|subtotal|balance|net|gross)\b/i.test(t) && stimulusNumberTokens(t) > 0) return true;
  return false;
}

function stimulusWeakTableLine(line) {
  const t = line.trim();
  if (!t) return false;
  const n = stimulusNumberTokens(t);
  return n >= 3 || (n >= 2 && /[:=]/.test(t));
}

function stimulusTableLine(line) {
  return stimulusStrongTableLine(line) || stimulusWeakTableLine(line);
}

function stimulusBlockLine(line) {
  return !stimulusStructuralLine(line) && (stimulusIntroLine(line) || stimulusTableLine(line));
}

function stimulusMarkerLine(line) {
  return STIMULUS_MARKER_LINE.test(line);
}

function stimulusTransparentLine(lines, index) {
  const line = lines[index];
  if (!line.trim() || stimulusMarkerLine(line)) return true;
  if (!stimulusBlockLine(line)) return false;
  let prev = index - 1;
  while (prev >= 0 && !lines[prev].trim()) prev--;
  if (prev >= 0 && isBareOptionLabel(lines[prev])) return false;
  return true;
}

function stimulusRun(lines, index) {
  let start = index;
  let end = index;
  while (start > 0 && stimulusTransparentLine(lines, start - 1)) start--;
  while (end + 1 < lines.length && stimulusTransparentLine(lines, end + 1)) end++;
  return { start, end };
}

function trimStimulusRun(lines, run) {
  let start = run.start;
  let end = run.end;
  while (start <= end && !lines[start].trim()) start++;
  while (end >= start && !lines[end].trim()) end--;
  return { start, end };
}

function stimulusEvidence(lines, start, end) {
  let intro = 0;
  let strong = 0;
  let weak = 0;
  let table = 0;
  for (let i = start; i <= end; i++) {
    const line = lines[i];
    if (!line.trim() || stimulusMarkerLine(line) || stimulusStructuralLine(line)) continue;
    if (stimulusIntroLine(line)) {
      intro++;
      continue;
    }
    if (stimulusStrongTableLine(line)) {
      strong++;
      table++;
    } else if (stimulusWeakTableLine(line)) {
      weak++;
      table++;
    }
  }
  return { intro, strong, weak, table };
}

function validStimulusBlock(lines, start, end) {
  const e = stimulusEvidence(lines, start, end);
  return (e.intro > 0 && e.table > 0) || e.strong > 0 || e.weak >= 2;
}

function nearestStimulusBlock(lines, markerLine) {
  let i = markerLine + 1;
  while (i < lines.length && !stimulusStructuralLine(lines[i])) {
    if (stimulusBlockLine(lines[i])) {
      const run = stimulusRun(lines, i);
      if (validStimulusBlock(lines, run.start, run.end)) return trimStimulusRun(lines, run);
      i = run.end + 1;
    } else {
      i++;
    }
  }
  i = markerLine - 1;
  while (i >= 0 && !stimulusStructuralLine(lines[i])) {
    if (stimulusBlockLine(lines[i])) {
      const run = stimulusRun(lines, i);
      if (validStimulusBlock(lines, run.start, run.end)) return trimStimulusRun(lines, run);
      i = run.start - 1;
    } else {
      i--;
    }
  }
  return null;
}

function parseStimulusRange(text) {
  const s = String(text == null ? '' : text);
  const nums = new Set();
  const rangeRe = /(?:Q\s*)?(\d+)\s*(?:[-–—]|to|and|&)\s*(?:Q\s*)?(\d+)/gi;
  let m;
  while ((m = rangeRe.exec(s))) {
    if (m[1].length > 3 || m[2].length > 3) continue;
    let a = +m[1];
    let b = +m[2];
    if (a > b) {
      const t = a;
      a = b;
      b = t;
    }
    if (b - a > 50) {
      nums.add(a);
      nums.add(b);
      continue;
    }
    for (let n = a; n <= b; n++) nums.add(n);
  }
  for (const d of s.match(/\d+/g) || []) {
    if (d.length > 3) continue;
    const n = +d;
    if (n > 0) nums.add(n);
  }
  return [...nums].filter(n => Number.isInteger(n) && n > 0).sort((a, b) => a - b);
}

function stimulusIntroRange(line) {
  if (!stimulusIntroLine(line)) return [];
  const text = stimulusIntroRangeText(line);
  return text ? parseStimulusRange(text) : [];
}

function stimulusSingleQuestionRef(line) {
  if (!stimulusIntroLine(line)) return [];
  const trimmed = String(line == null ? '' : line).trim();
  const m = trimmed.match(/\bquestions?\s+(?:Q\s*)?(\d{1,3})(?!\d)/i);
  if (!m) return [];
  const after = trimmed.slice(m.index + m[0].length);
  if (/^\s*(?:[-–—]|to|and|&|,)\s*(?:Q\s*)?\d/i.test(after)) return [];
  // BLOCK-33: a decimal amount or a slash date is not a question reference.
  if (/^\s*[.,\/]\s*\d/.test(after)) return [];
  const n = +m[1];
  return n > 0 ? [n] : [];
}

function stimulusBlockIntroRange(lines, start, end) {
  const nums = new Set();
  for (let i = start; i <= end; i++) {
    const ranged = stimulusIntroRange(lines[i]);
    const list = ranged.length ? ranged : stimulusSingleQuestionRef(lines[i]);
    for (const n of list) nums.add(n);
  }
  return [...nums].sort((a, b) => a - b);
}

function stimulusIntroTargets(line) {
  const nums = stimulusIntroRange(line);
  return nums.length ? nums : stimulusSingleQuestionRef(line);
}

function stimulusMarkerRange(lines, block, markerRange, adjacent) {
  const explicit = parseStimulusRange(markerRange);
  if (explicit.length) return explicit;
  if (!adjacent || !block) return [];
  return stimulusBlockIntroRange(lines, block.start, block.end);
}

function rangedBlockConsumesStem(lines, trimmed) {
  const optIdx = lines.findIndex(line => stimulusOptionLine(line) || inlineOptionSet(line));
  if (optIdx === -1 || trimmed.start >= optIdx) return false;
  for (let i = 0; i < optIdx; i++) {
    if (i >= trimmed.start && i <= trimmed.end) continue;
    if (lines[i].trim() && !stimulusMarkerLine(lines[i])) return false;
  }
  return true;
}

function stripStimulusIntro(text) {
  const lines = String(text == null ? '' : text).replace(/\r\n?/g, '\n').split('\n');
  const kept = [];
  for (const rawLine of lines) {
    let line = rawLine.replace(STIMULUS_MARKER_INLINE, ' ');
    if (stimulusMarkerLine(line)) continue;
    if (STIMULUS_INTRO_PREFIX.test(line)) {
      line = line.replace(STIMULUS_INTRO_PREFIX, '');
      if (!line.trim()) continue;
    } else if (stimulusIntroLine(line)) {
      continue;
    }
    // LF01: OCR indentation on a governed stimulus body is layout, not content;
    // the list must render with uniform labels.
    kept.push(line.replace(/^[^\S\n]+/, ''));
  }
  return kept.join('\n').replace(/^\s*\n+|\n+\s*$/g, '').trim();
}

function stimulusTableNotation(text) {
  const lines = String(text == null ? '' : text).split('\n');
  let strongCount = 0;
  let numericRowCount = 0;
  for (const line of lines) {
    const t = line.trim();
    if (!t) continue;
    if (/^\|.*\|$/.test(t)) return true;
    if (/[-+|=]{3,}/.test(t) && /^[-+|= ]{4,}$/.test(t)) return true;
    if (stimulusStrongTableLine(t)) {
      strongCount++;
      if (strongCount >= 2) return true;
    } else if (t.length <= 120 && stimulusNumberTokens(t) >= 3) {
      numericRowCount++;
      if (numericRowCount >= 2) return true;
    }
  }
  return false;
}

function stimulusNeedsImage(stim) {
  if (!stim || typeof stim !== 'object') return false;
  if (stim.source === 'marker') return true;
  if (STIMULUS_IMAGE_NOUN.test(stim.marker || '')) return true;
  return stimulusTableNotation(stim[OWNED_BODY] ?? stripStimulusIntro(stim.text));
}

function extractStimulusMarkers(raw, num) {
  const lines = raw.split('\n');
  const markers = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const standalone = line.match(STIMULUS_MARKER_LINE);
    if (standalone) {
      markers.push({ at: i, line: i, inline: false, range: standalone[1] || standalone[2] || '', marker: line.trim() });
      continue;
    }
    STIMULUS_MARKER_INLINE.lastIndex = 0;
    let m;
    while ((m = STIMULUS_MARKER_INLINE.exec(line))) {
      if ((m.index > 0 && line[m.index - 1] === '[') || line[m.index + m[0].length] === ']') continue;
      markers.push({
        at: i + m.index / Math.max(1, line.length),
        line: i,
        inline: true,
        index: m.index,
        length: m[0].length,
        range: m[1] || '',
        marker: m[0]
      });
    }
  }
  if (!markers.length) return { text: raw, stimuli: [] };
  for (const mk of markers) {
    if (mk.inline) continue;
    const run = stimulusRun(lines, mk.line);
    const trimmed = trimStimulusRun(lines, run);
    const hasTableBlock = validStimulusBlock(lines, run.start, run.end);
    const hasRangedIntro = !rangedBlockConsumesStem(lines, trimmed)
      && stimulusBlockIntroRange(lines, trimmed.start, trimmed.end).length > 0;
    mk.adjacent = hasTableBlock || hasRangedIntro;
    mk.block = mk.adjacent ? trimmed : nearestStimulusBlock(lines, mk.line);
  }
  const removed = new Set();
  for (const mk of markers) {
    if (mk.block) {
      for (let i = mk.block.start; i <= mk.block.end; i++) removed.add(i);
    }
    if (!mk.inline) removed.add(mk.line);
  }
  const stimuli = markers.map(mk => {
    let text = '';
    if (mk.block) {
      text = lines.slice(mk.block.start, mk.block.end + 1)
        .filter(line => !stimulusMarkerLine(line))
        .join('\n')
        .trim();
    }
    return {
      at: mk.at,
      sourceNum: num,
      nums: stimulusMarkerRange(lines, mk.block, mk.range, mk.adjacent),
      marker: mk.marker,
      text,
      source: 'marker'
    };
  });
  const cleaned = [];
  const lineMap = [];
  for (let i = 0; i < lines.length; i++) {
    if (removed.has(i)) continue;
    let line = lines[i];
    // BLOCK-32: remove each inline marker from the right, so an earlier removal
    // cannot shift the offsets of the markers still ahead of it.
    const inlineHere = markers.filter(mk => mk.inline && mk.line === i).sort((a, b) => b.index - a.index);
    for (const mk of inlineHere) {
      line = line.slice(0, mk.index) + ' ' + line.slice(mk.index + mk.length);
    }
    cleaned.push(line);
    lineMap.push(i);
  }
  return { text: cleaned.join('\n'), stimuli, lineMap };
}

function extractStimulusIntros(raw, num) {
  const lines = raw.split('\n');
  const removed = new Set();
  const stimuli = [];
  for (let i = 0; i < lines.length; i++) {
    if (removed.has(i) || !stimulusIntroLine(lines[i])) continue;
    const run = stimulusRun(lines, i);
    const evidence = stimulusEvidence(lines, run.start, run.end);
    const introNums = stimulusIntroRange(lines[i]);
    const singleNums = introNums.length ? introNums : stimulusSingleQuestionRef(lines[i]);
    if (validStimulusBlock(lines, run.start, run.end) && evidence.table) {
      const content = trimStimulusRun(lines, run);
      for (let j = content.start; j <= content.end; j++) removed.add(j);
      stimuli.push({
        at: i,
        sourceNum: num,
        nums: singleNums,
        marker: lines[i].trim(),
        text: lines.slice(content.start, content.end + 1).join('\n').trim(),
        source: 'intro'
      });
    }
  }
  if (!removed.size) return { text: raw, stimuli: [] };
  return {
    text: lines.filter((line, i) => !removed.has(i)).join('\n'),
    stimuli
  };
}

function lineIndexAt(text, index) {
  return text.slice(0, index).split('\n').length - 1;
}

function tailDuplicateOptionSet(lines, start, end) {
  const text = lines.slice(start, end).join('\n');
  const first = text.split('\n').find(line => line.trim());
  if (!first || !stimulusOptionLine(first)) return false;
  const scan = text.replace(/(^|\n|\s)([A-F])\/[^\S\n]+/g, (m, lead, letter) => lead + letter + '.' + m.slice(lead.length + 2));
  const matches = optionLabelMatches(text, scan);
  return REQUIRED_OPTION_LETTERS.split('').every(letter => matches.some(match => match.letter === letter));
}

function hasMalformedMarkerLine(lines, start, end) {
  for (let i = start; i < end; i++) {
    const line = lines[i];
    if (stimulusMarkerLine(line)) continue;
    STIMULUS_MARKER_INLINE.lastIndex = 0;
    const inlineMatch = STIMULUS_MARKER_INLINE.exec(line);
    if (inlineMatch && line[inlineMatch.index - 1] !== '[' && line[inlineMatch.index + inlineMatch[0].length] !== ']') {
      continue;
    }
    if (/\[\s*(?:image|diagram)\b|\b(?:image|diagram)(?:\s*:[^\]]*)?\s*\]/i.test(line)) return true;
  }
  return false;
}

function lineHasMarkerToken(line) {
  if (stimulusMarkerLine(line)) return true;
  STIMULUS_MARKER_INLINE.lastIndex = 0;
  const m = STIMULUS_MARKER_INLINE.exec(line);
  return Boolean(m && line[m.index - 1] !== '[' && line[m.index + m[0].length] !== ']');
}

const STIMULUS_DIRECTIVE_START = /^(?:carefully\s+)?(?:use|study|read|consider|refer\s+to|based\s+on|the\s+following|questions?)\b/i;

function sharedSectionBoundary(line, index, lines) {
  return explicitSectionHeading(line) || /^(?:objective|theory|multiple[- ]choice)\s+questions\s*[:.]?$/i.test(line.trim())
    || corroboratedSectionHeading(lines, index) > index;
}

function nextStimulusAnchor(lines, index, nums) {
  const line = lines[index].trim();
  if (!STIMULUS_DIRECTIVE_START.test(line)) return false;
  const next = stimulusIntroTargets(line);
  return next.length > 0 && next.every(num => !nums.includes(num));
}

// LF02 BLOCK-15: a separately printed directive owns its own interval even
// when its declared range overlaps the current one. A repeated rubric for the
// same range is still absorbed, and a directive with no body of its own never
// opens a new scope.
function startsSeparateStimulusScope(lines, index, nums, limit) {
  const line = lines[index].trim();
  if (!STIMULUS_DIRECTIVE_START.test(line)) return false;
  const next = stimulusIntroTargets(line);
  if (!next.length) return false;
  if (next.every(num => !nums.includes(num))) return true;
  if (next.every(num => nums.includes(num)) && next.length === nums.length) return false;
  let body = index + 1;
  while (body < limit && !lines[body].trim()) body++;
  if (body >= limit) return false;
  const text = lines[body].trim();
  if (stimulusStructuralLine(text) || sharedSectionBoundary(text, body, lines)) return false;
  return !(STIMULUS_DIRECTIVE_START.test(text) && stimulusIntroTargets(text).length);
}

function readMarkerFirstStimulus(lines, from, sourceNum, limit) {
  for (let i = from + 1; i < limit; i++) {
    const line = lines[i];
    if (stimulusStructuralLine(line) || sharedSectionBoundary(line, i, lines) || lineHasMarkerToken(line)) break;
    if (!STIMULUS_DIRECTIVE_START.test(line.trim())) continue;
    const nums = stimulusIntroTargets(line);
    if (!nums.length) continue;
    if (!STIMULUS_IMAGE_NOUN.test(line) || !/\babove\b[^\n]*\bquestions?\b/i.test(line)) break;
    if (hasMalformedMarkerLine(lines, from, i + 1)) return null;
    const explicit = extractMarkerRangeFromLines(lines, from, from);
    const raw = lines.slice(from + 1, i + 1).join('\n');
    const text = (sourceNum === null ? raw : raw.replace(/[^\S\n]+/g, ' ')).trim();
    return { from, to: i + 1, stimulus: { sourceNum, nums: explicit.length ? explicit : nums,
      marker: lines[from].trim(), text, source: 'marker' } };
  }
  return null;
}

// An explicit range proposes a source interval. Work on the original lines:
// only its anchor is an intro, even if a line of its body looks like a rubric.
function readRangedStimulus(lines, from, sourceNum, limit = lines.length) {
  const intro = lines[from].trim();
  if (stimulusMarkerLine(intro)) return readMarkerFirstStimulus(lines, from, sourceNum, limit);
  if (!STIMULUS_DIRECTIVE_START.test(intro) || /\babove\b[^\n]*\bquestions?\b/i.test(intro) || lineHasMarkerToken(intro)) return null;
  const nums = stimulusIntroTargets(intro);
  if (!nums.length) return null;
  if (STIMULUS_IMAGE_NOUN.test(intro)) {
    let marker = from + 1;
    while (marker < limit && !lines[marker].trim()) marker++;
    if (marker >= limit || !stimulusMarkerLine(lines[marker])) return null;
    let end = marker + 1;
    while (end < limit && !lines[end].trim()) end++;
    // Prose/caption between the marker and the next proven boundary still
    // needs the legacy marker attachment rules, including Option D wrap safety.
    if (end < limit && !stimulusStructuralLine(lines[end]) && !sharedSectionBoundary(lines[end], end, lines)
        && !(end > marker + 1 && nextStimulusAnchor(lines, end, nums))) return null;
    const explicit = extractMarkerRangeFromLines(lines, marker, marker);
    return { from, to: marker + 1, stimulus: { sourceNum, nums: explicit.length ? explicit : nums,
      marker: lines[marker].trim(), text: intro, source: 'marker' } };
  }
  let to = from + 1;
  for (; to < limit; to++) {
    const line = lines[to];
    if (sharedSectionBoundary(line, to, lines) || (stimulusStructuralLine(line) && !stimulusListEntry(line))) break;
    if (!lines[to - 1].trim()) {
      if (startsSeparateStimulusScope(lines, to, nums, limit)) break;
      if (regionLineKind(line) === 'text' && !stimulusListEntry(line) && optionLinesAhead(lines, to, limit)) break;
    }
    if (lineHasMarkerToken(line)) return null;
  }
  while (to > from + 1 && !lines[to - 1].trim()) to--;
  if (hasMalformedMarkerLine(lines, from, to)) return null;
  const suffix = STIMULUS_INTRO_PREFIX.test(intro) ? intro.replace(STIMULUS_INTRO_PREFIX, '').trim() : '';
  const body = (suffix ? [suffix] : []).concat(lines.slice(from + 1, to)).map(line => line.trim()).join('\n').trim();
  if (!body || !body.split('\n').some(line => line && !MISSING_TEXT_RE.test(line))) return null;
  const raw = lines.slice(from, to).join('\n');
  const text = (sourceNum === null ? raw : raw.replace(/[^\S\n]+/g, ' ')).trim();
  return { from, to, stimulus: { sourceNum, nums, marker: intro, text, source: 'intro', [OWNED_BODY]: body } };
}

function extractMarkerRangeFromLines(lines, start, end) {
  for (let i = start; i <= end; i++) {
    const standalone = lines[i].match(STIMULUS_MARKER_LINE);
    if (standalone) return parseStimulusRange(standalone[1] || standalone[2] || '');
    STIMULUS_MARKER_INLINE.lastIndex = 0;
    const m = STIMULUS_MARKER_INLINE.exec(lines[i]);
    if (m && lines[i][m.index - 1] !== '[' && lines[i][m.index + m[0].length] !== ']') {
      const r = parseStimulusRange(m[1] || '');
      if (r.length) return r;
    }
  }
  return [];
}

function tableFollowedByPlainProse(lines, introIdx, markerIdx) {
  let sawTable = false;
  for (let i = introIdx + 1; i < markerIdx; i++) {
    const t = lines[i].trim();
    if (!t) continue;
    if (stimulusTableLine(t)) {
      sawTable = true;
      continue;
    }
    if (sawTable && !/^fig(?:ure)?\.?\s*\d+$/i.test(t) && !stimulusIntroLine(t)) return true;
  }
  return false;
}

function extractAnchoredInterQuestionBlocks(raw, num) {
  // BLOCK-30: each separately anchored intro/marker pair keeps its own stimulus.
  let text = raw;
  const stimuli = [];
  for (let pass = 0; pass < 8; pass++) {
    const one = extractOneAnchoredInterQuestionBlock(text, num);
    if (!one.stimuli.length) break;
    for (const stim of one.stimuli) stimuli.push(stim);
    text = one.text;
  }
  return { text, stimuli };
}

function completeOptionTail(raw) {
  const scanRaw = raw.replace(/(^|\n|\s)([A-F])\/[^\S\n]+/g, (m, lead, letter) => lead + letter + '.' + m.slice(lead.length + 2));
  const matches = optionLabelMatches(raw, scanRaw);
  const best = bestOptionCandidate(matches, raw);
  if (!best || !hasCompleteOptionSet(best.picked)) return null;
  let last = best.picked.reduce((a, b) => b.start > a.start ? b : a);
  const pickedLetters = new Set(best.picked.map(option => option.letter));
  for (const letter of 'EF') {
    if (pickedLetters.has(letter)) continue;
    const loose = LOOSE[letter].exec(raw.slice(last.end));
    if (!loose) continue;
    const start = last.end + loose.index;
    last = { letter, start, end: start + loose[0].length };
  }
  return raw.slice(last.end).trim() ? last : null;
}

function extractOneAnchoredInterQuestionBlock(raw, num) {
  const last = completeOptionTail(raw);
  if (!last) return { text: raw, stimuli: [] };
  const lines = raw.split('\n');
  const tailStart = lineIndexAt(raw, last.end) + 1;
  if (tailStart >= lines.length) return { text: raw, stimuli: [] };
  let tailEnd = tailStart;
  while (tailEnd < lines.length) {
    const line = lines[tailEnd];
    if (stimulusQuestionLine(line) || stimulusDividerLine(line) || stimulusKeyHeading(line)
      || KEY_LINE.test(line) || PLACEHOLDER.test(line)) break;
    tailEnd++;
  }
  if (tailEnd <= tailStart || tailDuplicateOptionSet(lines, tailStart, tailEnd)) {
    return { text: raw, stimuli: [] };
  }
  if (hasMalformedMarkerLine(lines, tailStart, tailEnd)) return { text: raw, stimuli: [] };
  let firstNonBlank = -1;
  let lastNonBlank = -1;
  const markers = [];
  const intros = [];
  for (let i = tailStart; i < tailEnd; i++) {
    if (lines[i].trim()) {
      if (firstNonBlank < 0) firstNonBlank = i;
      lastNonBlank = i;
    }
    if (lineHasMarkerToken(lines[i])) markers.push(i);
    if (stimulusIntroLine(lines[i])) intros.push(i);
  }
  if (firstNonBlank < 0) return { text: raw, stimuli: [] };
  let extractStart = -1;
  let extractEnd = -1;
  let primaryIntro = -1;
  if (markers.length && intros.length) {
    const firstMarker = markers[0];
    const aboveIntro = intros.slice().reverse().find(idx => idx > firstMarker && /\babove\b/i.test(lines[idx]));
    if (aboveIntro !== undefined) {
      extractStart = firstMarker;
      extractEnd = aboveIntro;
      primaryIntro = aboveIntro;
    }
  }
  if (extractStart < 0 && markers.length && markers[0] === firstNonBlank) {
    const onlyHeaderCaptionOrTable = lines.slice(markers[0] + 1, lastNonBlank + 1).every(line => {
      const t = line.trim();
      return !t || lineHasMarkerToken(line) || stimulusIntroLine(t) || stimulusTableLine(t) || /^fig(?:ure)?\.?\s*\d+$/i.test(t);
    });
    if (onlyHeaderCaptionOrTable) {
      extractStart = markers[0];
      extractEnd = lastNonBlank;
      primaryIntro = intros.find(idx => idx > extractStart) ?? -1;
    }
  }
  if (extractStart < 0 && intros.length) {
    const anchorIntro = intros.find(idx =>
      stimulusIntroRange(lines[idx]).length > 0
      || stimulusSingleQuestionRef(lines[idx]).length > 0
      || markers.some(m => m >= idx)
    );
    if (anchorIntro !== undefined && !markers.some(m => m < anchorIntro)) {
      const nextMarker = markers.find(m => m > anchorIntro);
      const hasBodyAfter = lines.slice(anchorIntro + 1, lastNonBlank + 1).some(line => {
        const t = line.trim();
        return Boolean(t && !MISSING_TEXT_RE.test(t));
      });
      const bareVisual = STIMULUS_IMAGE_NOUN.test(lines[anchorIntro]) && anchorIntro === lastNonBlank;
      if ((hasBodyAfter || bareVisual) && (nextMarker === undefined || !tableFollowedByPlainProse(lines, anchorIntro, nextMarker))) {
        let end = lastNonBlank;
        if (nextMarker !== undefined) {
          end = nextMarker;
          while (end + 1 <= lastNonBlank) {
            const t = lines[end + 1].trim();
            // BLOCK-30: stop before a following intro line, which anchors its
            // own marker instead of being absorbed into this block.
            if (!t || lineHasMarkerToken(lines[end + 1]) || stimulusTableLine(t) || /^fig(?:ure)?\.?\s*\d+$/i.test(t)) {
              end++;
            } else {
              break;
            }
          }
          while (end > nextMarker && !lines[end].trim()) end--;
        }
        extractStart = anchorIntro;
        extractEnd = end;
        primaryIntro = anchorIntro;
      }
    }
  }
  if (extractStart < 0) return { text: raw, stimuli: [] };
  const preStartText = lines.slice(0, extractStart).join('\n');
  if (!raw.slice(last.end, preStartText.length).trim()) return { text: raw, stimuli: [] };
  const slice = lines.slice(extractStart, extractEnd + 1);
  const blockMarkers = markers.filter(m => m >= extractStart && m <= extractEnd);
  const anchorLine = blockMarkers.length ? blockMarkers[0] : (primaryIntro >= 0 ? primaryIntro : extractStart);
  const explicitNums = extractMarkerRangeFromLines(lines, extractStart, extractEnd);
  const introRangeNums = stimulusBlockIntroRange(lines, extractStart, extractEnd);
  const text = slice.filter(line => !stimulusMarkerLine(line))
    .map(line => line.replace(STIMULUS_MARKER_INLINE, ' ').trimRight())
    .join('\n')
    .trim();
  const stimuli = [{
    at: anchorLine,
    sourceNum: num,
    nums: explicitNums.length ? explicitNums : introRangeNums,
    marker: lines[anchorLine].trim(),
    text,
    source: blockMarkers.length ? 'marker' : 'intro'
  }];
  const cleaned = lines.map((line, i) => (i >= extractStart && i <= extractEnd ? '' : line));
  return { text: cleaned.join('\n'), stimuli };
}

function extractLegacyLeadingStimuli(lines) {
  if (!lines.length) return [];
  // BLOCK-31: spaced initials in the passage are text, not option evidence.
  if (countedOptionMatches(lines.join('\n')).length >= 2) return [];
  let start = 0;
  while (start < lines.length && (!lines[start].trim() || sectionTitleLine(lines[start]))) start++;
  if (start >= lines.length) return [];
  const body = lines.slice(start).join('\n');
  const extracted = extractStimuli(body, null);
  if (extracted.stimuli.length) {
    const owner = extracted.stimuli[extracted.stimuli.length - 1];
    // BLOCK-29: plain caption lines after the anchored block belong to the
    // leading stimulus; there is no question in the head to receive them.
    const caption = String(extracted.text || '').split('\n')
      .map(line => line.trim())
      .filter(line => line && !stimulusStructuralLine(line) && !stimulusMarkerLine(line));
    if (caption.length) {
      owner.text = [owner.text, caption.join('\n')].filter(Boolean).join('\n');
    }
    for (const stim of extracted.stimuli) stim[SHARED_LINE] += start;
    return extracted.stimuli;
  }
  const bodyLines = body.split('\n');
  const markerIndex = bodyLines.findIndex(line => stimulusMarkerLine(line));
  const introIndex = bodyLines.findIndex(line =>
    stimulusIntroLine(line) && (stimulusIntroRange(line).length > 0 || stimulusSingleQuestionRef(line).length > 0)
  );
  if (markerIndex < 0 && introIndex < 0) return [];
  if (hasMalformedMarkerLine(bodyLines, 0, bodyLines.length)) return [];
  const anchor = markerIndex >= 0 ? markerIndex : introIndex;
  const explicit = markerIndex >= 0 ? extractMarkerRangeFromLines(bodyLines, markerIndex, markerIndex) : [];
  const introRange = introIndex >= 0 ? stimulusBlockIntroRange(bodyLines, 0, bodyLines.length - 1) : [];
  return [{
    sourceNum: null,
    nums: explicit.length ? explicit : introRange,
    marker: bodyLines[anchor].trim(),
    text: bodyLines.filter(line => !stimulusMarkerLine(line)).join('\n').trim(),
    source: markerIndex >= 0 ? 'marker' : 'intro',
    [SHARED_LINE]: start + anchor
  }];
}

function extractLeadingStimuli(text) {
  return splitRegions(text)[OWNED_STIMULI] || [];
}

function extractStimuli(raw, num) {
  const marked = extractStimulusMarkers(raw, num);
  const intro = extractStimulusIntros(marked.text, num);
  for (const stim of intro.stimuli) if (marked.lineMap) stim.at = marked.lineMap[stim.at];
  const ordered = marked.stimuli.concat(intro.stimuli).sort((a, b) => a.at - b.at);
  return {
    text: intro.text,
    stimuli: ordered.map(stim => ({
      sourceNum: stim.sourceNum,
      nums: stim.nums,
      marker: stim.marker,
      text: stim.text,
      source: stim.source,
      [SHARED_LINE]: stim.at
    }))
  };
}

function collectStimulusBodies(items, leadingStimuli) {
  const list = Array.isArray(items) ? items : [];
  const byNum = new Map();
  const bodies = new Map();
  for (const item of list) {
    if (!item || typeof item !== 'object') continue;
    if (Object.prototype.hasOwnProperty.call(item, 'needsImage')) delete item.needsImage;
    if (Number.isInteger(item.num)) byNum.set(item.num, item);
  }
  let order = 0;
  const flagMissing = target => {
    if (!target || typeof target !== 'object') return;
    if (!Array.isArray(target.flags)) target.flags = [];
    if (!target.flags.includes(MISSING_TEXT_FLAG)) target.flags.push(MISSING_TEXT_FLAG);
  };
  const applyOne = (stim, defaultSourceNum, ownerItem) => {
    if (!stim || typeof stim !== 'object') return;
    order++;
    stim.id = 'stim-' + order;
    stim.order = order;
    if (!Number.isInteger(stim.sourceNum) && defaultSourceNum !== undefined) stim.sourceNum = defaultSourceNum;
    const nums = [];
    for (const n of Array.isArray(stim.nums) ? stim.nums : []) {
      if (!Number.isInteger(n) || n <= 0 || nums.includes(n)) continue;
      nums.push(n);
    }
    nums.sort((a, b) => a - b);
    stim.nums = nums;
    stim.missing = [];
    const img = stimulusNeedsImage(stim);
    stim.needsImage = img;
    const ct = img ? '' : (stim[OWNED_BODY] ?? stripStimulusIntro(stim.text));
    const hasMissing = MISSING_TEXT_RE.test(stim.text || '');
    for (const n of nums) {
      const target = byNum.get(n);
      if (target) {
        if (ct) {
          if (!bodies.has(target)) bodies.set(target, []);
          bodies.get(target).push(ct);
        }
        if (img) target.needsImage = true;
        if (hasMissing) flagMissing(target);
      } else {
        stim.missing.push(n);
      }
    }
    if (hasMissing && !nums.length && ownerItem) flagMissing(ownerItem);
  };
  const leading = Array.isArray(leadingStimuli) ? leadingStimuli.filter(s => s && typeof s === 'object') : [];
  if (leading.length && list[0] && typeof list[0] === 'object') {
    const itemStims = Array.isArray(list[0].stimuli) ? list[0].stimuli : [];
    for (const stim of leading) applyOne(stim, undefined, list[0]);
    for (const stim of itemStims) applyOne(stim, list[0].num, list[0]);
    list[0].stimuli = leading.concat(itemStims);
    for (let i = 1; i < list.length; i++) {
      const item = list[i];
      if (!item || !Array.isArray(item.stimuli)) continue;
      for (const stim of item.stimuli) applyOne(stim, item.num, item);
    }
  } else {
    for (const stim of leading) applyOne(stim, undefined, null);
    for (const item of list) {
      if (!item || !Array.isArray(item.stimuli)) continue;
      for (const stim of item.stimuli) applyOne(stim, item.num, item);
    }
  }
  return bodies;
}

function applyStimulusFlags(items, leadingStimuli) {
  const list = Array.isArray(items) ? items : [];
  const bodies = collectStimulusBodies(list, leadingStimuli);
  projectConstantText(list, [], bodies, [], true);
  return list;
}

function hasCompleteOptionSet(matches) {
  return REQUIRED_OPTION_LETTERS.split('').every(letter => matches.some(match => match.letter === letter));
}

function optionInlineMatches(raw) {
  const found = [];
  for (const m of raw.matchAll(/(?:^|[^\w])([A-Fa-f])[^\S\n]*(?:\n[^\S\n]*)?[.)][^\S\n]*/g)) {
    const at = m[0].indexOf(m[1]);
    if (at > 0 && m[0][at - 1] === '(') continue;
    found.push({ letter: m[1].toUpperCase(), start: m.index + m[0].indexOf(m[1]), end: m.index + m[0].length });
  }
  return found;
}

function parseQuestion(chunk) {
  const { num, text } = chunk || {};
  const normalized = String(text == null ? '' : text).replace(/\r\n?/g, '\n').replace(/[^\S\n]+/g, ' ');
  const inter = extractAnchoredInterQuestionBlocks(normalized, num);
  const extracted = extractStimuli(inter.text, num);
  const stimuli = (chunk?.[OWNED_STIMULI] || []).concat(extracted.stimuli, inter.stimuli.map(stim => ({
    sourceNum: stim.sourceNum,
    nums: stim.nums,
    marker: stim.marker,
    text: stim.text,
    source: stim.source,
    [SHARED_LINE]: stim.at
  }))).sort(sourceOrder);
  const raw = extracted.text.replace(/\n{3,}/g, '\n\n');
  // Options stay one line; stems keep blank-line paragraphs and fold single wraps.
  const clean = s => s.replace(/\s+/g, ' ').trim();
  const cleanBlock = s => s
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map(line => line.replace(/[^\S\n]+/g, ' ').trim())
    .reduce((paragraphs, line) => {
      if (!line) {
        if (paragraphs.open.length) {
          paragraphs.done.push(paragraphs.open.join(' '));
          paragraphs.open = [];
        }
        return paragraphs;
      }
      paragraphs.open.push(line);
      return paragraphs;
    }, { done: [], open: [] });
  const scanRaw = raw.replace(/(^|\n|\s)([A-F])\/[^\S\n]+/g, (m, lead, letter) => lead + letter + '.' + m.slice(lead.length + 2));
  let matches = optionLabelMatches(raw, scanRaw);
  const parenMatches = matches.filter(match => match.parenLower !== undefined);
  const firstParenSet = list => {
    const set = [];
    for (const match of list) {
      if (set.some(item => item.letter === match.letter)) continue;
      set.push(match);
    }
    return set;
  };
  const orderedABCD = set => set.map(match => match.letter).join('') === 'ABCD';
  const lowerParenSet = firstParenSet(parenMatches.filter(match => match.parenLower));
  const upperParenSet = firstParenSet(parenMatches.filter(match => !match.parenLower));
  const allParenSet = firstParenSet(parenMatches);
  if (lowerParenSet.length && orderedABCD(lowerParenSet)) {
    // D-91: a later label-like repeat of an already selected lowercase label
    // stays inside that option's text instead of resplitting the set.
    matches = matches.filter(match => !match.parenLower || lowerParenSet.includes(match));
  } else if (lowerParenSet.length && orderedABCD(allParenSet)) {
    // BLOCK-10: one complete ordered parenthesized A-D set may mix case; the
    // first occurrence of each letter wins and every later repeat, whatever its
    // case or letter, stays inside that option's text.
    matches = matches.filter(match => match.parenLower === undefined || allParenSet.includes(match));
  } else if (upperParenSet.length && orderedABCD(upperParenSet)) {
    // A complete uppercase set keeps its own boundaries when an out-of-order
    // lowercase label appears elsewhere.
    matches = matches.filter(match => !match.parenLower);
  } else if (lowerParenSet.length && hasCompleteOptionSet(matches.filter(match => !match.parenLower))) {
    // A complete non-lowercase option set keeps its own boundaries over an
    // incidental lowercase parenthetical in the stem or option text.
    matches = matches.filter(match => !match.parenLower);
  } else if (lowerParenSet.length) {
    // Field contract (SPEC §3.5, D-109): option labels—including partial or
    // unlinked-passage lowercase (a)-(d) sets—never stay inside question_text;
    // keep the first occurrence of each letter so repeats stay in option text.
    matches = matches.filter(match => match.parenLower === undefined || allParenSet.includes(match));
  }
  const initialismSpans = spacedInitialismSpans(raw, matches);
  if (initialismSpans.length) {
    // EC-160/EC-161: a spaced dotted initial run is text, not an option
    // boundary, but only when the real A-D set survives without it. A covered
    // label is restored when no other candidate carries its letter, so a
    // trailing initialism cannot hide a real option line.
    const covered = match =>
      initialismSpans.some(span => match.start < span[1] && match.end > span[0]);
    const narrowed = matches.filter(match => !covered(match));
    if (narrowed.length !== matches.length) {
      const restored = [];
      const missing = REQUIRED_OPTION_LETTERS.split('')
        .filter(letter => !narrowed.some(match => match.letter === letter));
      if (missing.length) {
        const tokens = initialismTokens(raw);
        for (const letter of missing) {
          const keep = restoredOptionMatch(raw, tokens, letter, covered);
          if (keep) restored.push(keep);
        }
      }
      const kept = narrowed.concat(restored)
        .sort((a, b) => a.start - b.start || b.end - a.end);
      if (hasCompleteOptionSet(kept)) matches = kept;
    }
  }
  // LF01 BLOCK-9: a set can look complete while one of its letters is only a
  // parenthetical reference, so the real inline label scan must still run.
  const referenceInSet = matches.some(match => parentheticalReference(raw, match));
  if (!hasCompleteOptionSet(matches) || referenceInSet) {
    const loose = dropReferenceLabels(raw, optionInlineMatches(raw).concat(matches)
      .sort((a, b) => a.start - b.start || b.end - a.end));
    const deduped = [];
    for (const item of loose) {
      const last = deduped[deduped.length - 1];
      if (last && item.start < last.end) continue;
      deduped.push(item);
    }
    matches = deduped;
  }
  const best = bestOptionCandidate(matches, raw);
  const pos = {};
  if (best) {
    for (const p of best.picked) pos[p.letter] = { start: p.start, end: p.end };
  }
  for (const X of 'EF') {
    const P = X === 'E' ? 'D' : 'E';
    if (pos[X] || !pos[P]) continue;
    const lm = LOOSE[X].exec(raw.slice(pos[P].end));
    if (lm) {
      const s = pos[P].end + lm.index;
      pos[X] = { start: s, end: s + lm[0].length };
    }
  }
  const requiredLater = { A: ['B', 'C', 'D'], B: ['C', 'D'], C: ['D'] };
  for (const X of 'ABC') {
    if (pos[X] || !requiredLater[X].every(letter => pos[letter])) continue;
    const prevLetter = 'ABC'.slice(0, 'ABC'.indexOf(X)).split('').reverse().find(letter => pos[letter]);
    const nextLetter = 'ABCD'.slice('ABCD'.indexOf(X) + 1).split('').find(letter => pos[letter]);
    const prev = prevLetter ? pos[prevLetter] : null;
    const next = pos[nextLetter];
    const lm = new RegExp('\\n[^\\S\\n]*' + X + '[^\\S\\n]+(?=[a-z])', 'g');
    let match;
    while ((match = lm.exec(raw))) {
      if (match.index >= next.start) break;
      if (prev && match.index <= prev.end) continue;
      if (!raw.slice(0, match.index).trim()) continue;
      pos[X] = { start: match.index, end: match.index + match[0].length };
      break;
    }
  }
  const marks = Object.entries(pos).sort((a, b) => a[1].start - b[1].start);
  const stem = cleanBlock(raw.slice(0, marks[0]?.[1].start ?? raw.length));
  const q = {
    num,
    question: stem.done.concat(stem.open.length ? [stem.open.join(' ')] : []).join('\n\n'),
    a: '', b: '', c: '', d: '', e: '', f: '',
    flags: []
  };
  marks.forEach(([letter, p], i) => (q[letter.toLowerCase()] = clean(raw.slice(p.end, marks[i + 1]?.[1].start))));
  if (num === null) q.flags.push('question number missing');
  if (q.question.length < 10) q.flags.push('question text missing or very short');
  for (const l of 'abcdef') {
    if (!q[l] && l <= 'd') q.flags.push(`option ${l.toUpperCase()} missing`);
    if (q[l] && q[l].length > 500) q.flags.push(`option ${l.toUpperCase()} over 500 characters`);
  }
  if (hasUnnumberedDuplicateSet(raw, matches)) q.flags.push('a letter appears twice (merged questions?)');
  for (const l of 'abcdef') {
    if (q[l] && structuralOptionText(q[l])) {
      q.flags.push(`option ${l.toUpperCase()} contains section heading or instruction`);
    }
  }
  if (q.e || q.f) q.flags.push('E/F options present');
  if (chunk && chunk.sectionInstruction) q.sectionInstruction = chunk.sectionInstruction;
  if (MISSING_TEXT_RE.test(normalized)
    || MISSING_TEXT_RE.test(raw)
    || stimuli.some(stim => MISSING_TEXT_RE.test(stim.text || ''))) {
    q.flags.push(MISSING_TEXT_FLAG);
  }
  if (stimuli.length) q.stimuli = stimuli;
  return q;
}

function inferMissingGapNums(items) {
  const list = Array.isArray(items) ? items : [];
  let i = 0;
  while (i < list.length) {
    const cur = list[i];
    if (!cur || !Number.isInteger(cur.num)) { i++; continue; }
    let j = i + 1;
    while (j < list.length && list[j] && list[j].num === null) j++;
    const count = j - i - 1;
    const next = list[j];
    if (count >= 1 && count <= 5 && next && Number.isInteger(next.num) && next.num - cur.num - 1 === count) {
      const complete = list.slice(i + 1, j).every(item =>
        ['a', 'b', 'c', 'd'].every(letter => String(item[letter] || '').trim().length > 0)
      );
      if (complete) {
        for (let k = 0; k < count; k++) {
          const item = list[i + 1 + k];
          item.num = cur.num + k + 1;
          if (Array.isArray(item.flags)) {
            item.flags = item.flags.filter(flag => flag !== 'question number missing');
          }
          if (Array.isArray(item.stimuli)) {
            item.stimuli.forEach(stim => { if (stim && stim.sourceNum == null) stim.sourceNum = item.num; });
          }
        }
      }
    }
    i = j;
  }
  return list;
}

function flagNumberingGaps(items) {
  for (let i = 1; i < items.length; i++) {
    const prev = items[i - 1].num;
    const cur = items[i].num;
    if (prev == null || cur == null || cur <= prev + 1) continue;
    const first = prev + 1;
    const last = cur - 1;
    items[i].flags.push(first === last ? `question ${first} missing (numbering gap)` : `questions ${first}-${last} missing (numbering gap)`);
  }
  return items;
}

function sectionTitleLine(t) {
  const h = (t || '').trim();
  if (!h || h.length > 120) return false;
  if (/^\s*\d{1,3}\s*[.)]\s/.test(h)) return false;
  if (/^\s*[A-F]\s*[.)]\s/i.test(h)) return false;
  if (/\?/.test(h)) return false;
  if (!/\b(?:19|20)\d{2}\b/.test(h)) return false;
  return /\b(?:WASSCE|WASCE|WAEC|SSCE|NECO|GCE|JAMB|UTME|POST\s*UTME|STRUCTURED|IMPROVISED|OBJECTIVE|QUESTIONS?|ANSWERS?|PAPER|SECTION|C\s*\.?\s*R\s*\.?\s*[SK]|CHRISTIAN\s+RELIGIOUS)\b/i.test(h);
}

function splitSections(raw) {
  raw = raw.replace(SECTION_DIVIDER, m => ' '.repeat(m.length));
  const lines = [], starts = [];
  let prev = 0;
  const nl = /\r\n|\n|\r/g;
  let nm;
  while ((nm = nl.exec(raw))) {
    lines.push(raw.slice(prev, nm.index));
    starts.push(prev);
    prev = nm.index + nm[0].length;
  }
  lines.push(raw.slice(prev));
  starts.push(prev);
  const ne = lines.map((t, i) => ({ t, i })).filter(x => x.t.trim());
  const pairs = t => (t.match(INLINE_PAIR) || []).length;
  const isKey = t => KEY_LINE.test(t) || PLACEHOLDER.test(t) || pairs(t) >= 2;
  const isStem = t => !isKey(t) && STEM_LINE.test(t);
  function boundary(k, how) {
    const line = lines[k] || '';
    let qEnd = k;
    const dropped = [];
    while (qEnd > 0) {
      const t = lines[qEnd - 1];
      if (!t.trim() || !sectionTitleLine(t)) break;
      dropped.unshift(t.trim());
      qEnd--;
    }
    if (dropped.length && qEnd > 0 && lines[qEnd - 1].trim()) {
      dropped.length = 0;
      qEnd = k;
    }
    const include = isKey(line) || pairs(line) >= 2;
    const boundaryText = dropped.length ? dropped.join('\n') + '\n' + line : line;
    return { questions: raw.slice(0, starts[qEnd]), answers: raw.slice(include ? starts[k] : (starts[k + 1] ?? raw.length)), how, boundary: boundaryText };
  }
  for (const { t, i } of ne) {
    if (/[=\-*_~#>+@|]{3,}/.test(t) && KEY_WORD.test(t) && t.trim().length <= 120 && !/\?/.test(t) && !/^\s*\d{1,3}[.)]/.test(t)) return boundary(i, 'divider');
  }
  if (ne.length && ne.every(x => isKey(x.t))) return { questions: '', answers: raw, how: 'key-only', boundary: '' };
  for (const { t, i } of ne) {
    const h = t.trim();
    if (!h || h.length > 120 || !KEY_WORD.test(h) || /\?/.test(h) || /^\s*\d{1,3}\s*[.)]/.test(h) || /^\s*[A-F]\s*[.)]/i.test(h)) continue;
    const pos = ne.findIndex(x => x.i === i);
    const after = ne.slice(pos + 1, pos + 7);
    if (after.length && after.every(x => isKey(x.t))) return boundary(i, 'header');
    if (after[0] && isKey(after[0].t) && after.filter(x => isKey(x.t)).length >= 2) return boundary(i, 'header');
    if (pairs(t) >= 2) return boundary(i, 'header');
  }
  let lastStem = -1;
  ne.forEach(x => { if (isStem(x.t)) lastStem = x.i; });
  if (lastStem >= 0) {
    for (const { t, i } of ne) {
      if (i <= lastStem || !isKey(t) && pairs(t) < 3) continue;
      const pos = ne.findIndex(x => x.i === i);
      const win = ne.slice(pos, pos + 5);
      if (win.filter(x => isKey(x.t) || pairs(x.t) >= 3).length >= 3) return boundary(i, 'structure');
    }
  }
  return { questions: raw, answers: '', how: 'none', boundary: '' };
}

function salvageNormalize(raw) {
  let inserts = 0;
  let text = raw.replace(/([^\s\d])(\d{1,3})\.(\s*)(?=[A-Z"'(]|$)/gm, (m, pre, n, sp) => {
    inserts++;
    return pre + '\n' + n + '.' + (sp || ' ');
  });
  text = text.replace(/([^\r\n])([ \t]+)(\d{1,3})\.(\s*)(?=[A-Z][a-z])/g, (m, pre, ws, n, sp) => {
    inserts++;
    return pre + '\n' + n + '.' + (sp || ' ');
  });
  text = text.replace(/([a-z])([A-F])\./g, (m, pre, letter) => {
    inserts++;
    return pre + ' ' + letter + '.';
  });
  text = text.replace(/([^A-Za-z\s])([A-F])\.(?![ \t\r\n]|$)/g, (m, pre, letter) => {
    inserts++;
    return pre + ' ' + letter + '.';
  });
  return { text, inserts };
}

function splitSectionsWithSalvage(raw) {
  const strict = splitSections(raw);
  const repair = salvageNormalize(raw);
  if (repair.inserts < 2) return { parts: strict, salvaged: false, inserts: 0 };
  const repaired = splitSections(repair.text);
  const before = splitQuestions(strict.questions).length;
  const after = splitQuestions(repaired.questions).length;
  if (after <= before) return { parts: strict, salvaged: false, inserts: 0 };
  return { parts: repaired, salvaged: true, inserts: repair.inserts };
}

function keyPairs(t) {
  const pairs = [];
  const r = /(\d{1,3})\s*[.\-:)]*\s*\(?([A-Fa-f])\)?(?![A-Za-z])/g;
  let m;
  while ((m = r.exec(t))) pairs.push({ num: +m[1], letter: m[2].toUpperCase() });
  return pairs;
}

function parseKeyDetailed(t) {
  const key = {};
  const seen = {};
  const conflicts = [];
  for (const { num, letter } of keyPairs(t)) {
    if (!seen[num]) seen[num] = [];
    if (!seen[num].includes(letter)) seen[num].push(letter);
    key[num] = letter;
  }
  Object.keys(seen).sort((a, b) => a - b).forEach(num => {
    if (seen[num].length > 1) conflicts.push({ num: +num, letters: seen[num] });
  });
  return { key, conflicts };
}

function parseKey(t) {
  return parseKeyDetailed(t).key;
}

const PASSAGE_DIVIDER_LINE = /^\s*={3,}\s*$/;
const PASSAGE_GAP_TOKEN = /\.{2,}\s*\d{1,3}\.?\s*\.{2,}/;
const PASSAGE_SECTION_LINE = /^(?:section|part|paper)[^\S\n]+(?:[a-z]|\d+|[ivxlcdm]+)\b(.*)$/i;
const PASSAGE_SECTION_SEPARATOR = /^(?:[:–—]|[.-](?=\s|$))/;
const PASSAGE_SECTION_ROLE = /^(?:comprehension|reading\s+skills)$/i;
const PASSAGE_INTRO_CUE = /^\s*(?:(?:carefully\s+)?(?:read|study|use|consider|refer\s+to|the\s+following|below|above)\b[^\n]*\b(?:answer\b[^\n]{0,40}\bquestions?|questions?\s+(?:\d{1,3}|that\s+follow|below|on\s+it))|answer\s+(?:all\s+)?(?:the\s+)?(?:following\s+)?questions?(?:\s+(?:\d{1,3}|that\s+follow|below|on\s+it)|\s*[.!?:]?\s*$))/i;
const PASSAGE_DEICTIC_RUBRIC = /^\s*(?:carefully\s+)?(?:read|study|consider|refer\s+to)\s+(?:(?:each|the|this)\s+following\s+(?:passage|extract)|(?:each|the|this)\s+(?:passage|extract)\s+(?:below|above))(?:\s+carefully)?\s*[.!?:]?\s*$/i;
const PASSAGE_INTRO_START = /^\s*(?:carefully\s+)?(?:read|study|use|consider|refer\s+to|answer|the\s+following)\b/i;
const PASSAGE_ANSWER_DIRECTIVE = /\banswer\s+(?:all\s+)?(?:the\s+)?(?:following\s+)?questions?\b/i;
const PASSAGE_RANGE = /\bquestions?\b[^.\n]{0,40}?\b(\d{1,3})\s*(?:to|and|[-–—])\s*(\d{1,3})\b/i;
const PASSAGE_RUBRIC_TAIL = /^(?:(?:(?:below|above)\s+)?(?:(?:and|to)\s+)?answer\b|(?:the\s+)?questions?\s*(?=$|\d|that\s+follow|below|on\s+it)|that\s+follow\b|on\s+it\b|(?:to\s+|and\s+)?\d{1,3}\b)/i;

function passageIntroEnd(lines, start) {
  const first = String(lines[start] || '').trim();
  if (!first || PASSAGE_GAP_TOKEN.test(first) || !PASSAGE_INTRO_START.test(first)) return -1;
  let joined = first;
  let end = start + 1;
  if (!(PASSAGE_INTRO_CUE.test(first) && /[.!?:]$/.test(first))) {
    for (let i = start + 1; i < lines.length && i < start + 4; i++) {
      if (/[.!?:]$/.test(joined) || PASSAGE_RANGE.test(joined)) break;
      const next = String(lines[i] || '').trim();
      if (!next || PASSAGE_DIVIDER_LINE.test(next) || PASSAGE_SECTION_LINE.test(next) || PASSAGE_GAP_TOKEN.test(next)) break;
      const wrappedSubject = !PASSAGE_INTRO_CUE.test(joined) && /\b(?:the|following|below|above|read|study|use|consider|to)$/i.test(joined)
        && /^(?:the\s+)?(?:passage|extract|comprehension)\b/i.test(next);
      if (!wrappedSubject && !PASSAGE_RUBRIC_TAIL.test(next)) break;
      joined += ' ' + next;
      end = i + 1;
      if (joined.length > 280) return -1;
    }
  }
  if (joined.length > 280) return -1;
  if (!PASSAGE_INTRO_CUE.test(joined)) {
    const after = String(lines[end] || '').trim();
    const closedDeictic = PASSAGE_DEICTIC_RUBRIC.test(joined)
      && (/[.!?:]$/.test(joined) || !after || !/^[a-z]/.test(after));
    if (!closedDeictic) return -1;
  }
  if (STIMULUS_IMAGE_NOUN.test(joined) && !/\b(?:passage|extract|comprehension)\b/i.test(joined)) return -1;
  return end;
}

function sectionRemainder(line) {
  const text = line.trim();
  if (text.length > 90 || /\?$/.test(text) || PASSAGE_GAP_TOKEN.test(text)) return null;
  const match = PASSAGE_SECTION_LINE.exec(text);
  return match ? match[1].trim() : null;
}

function explicitSectionHeading(line) {
  const title = sectionRemainder(line);
  return title !== null && (!title || PASSAGE_SECTION_SEPARATOR.test(title) || PASSAGE_SECTION_ROLE.test(title));
}

function corroboratedSectionHeading(lines, start) {
  // A free-form title needs a corroborating rubric. Casing and the last
  // consumed line cannot tell a title from the start of an OCR-wrapped sentence.
  const title = sectionRemainder(lines[start]);
  if (!title || /[.!?]/.test(title)) return -1;
  let next = start + 1;
  while (next < lines.length && !lines[next].trim()) next++;
  const end = passageIntroEnd(lines, next);
  return end > next && PASSAGE_ANSWER_DIRECTIVE.test(lines.slice(next, end).join(' ')) ? end : -1;
}

// Resolve source ownership before rendering the body. Leave all subsequent
// lines in the body, even if they resemble a title or rubric.
function readPassageBody(text, hasRubric = false) {
  const lines = String(text == null ? '' : text).replace(/\r\n?/g, '\n').split('\n')
    .filter(line => !STIMULUS_MARKER_LINE.test(line) && !PASSAGE_DIVIDER_LINE.test(line));
  let start = 0;
  let range = null;
  let sawRubric = hasRubric;
  while (start < lines.length) {
    while (start < lines.length && !lines[start].trim()) start++;
    if (start >= lines.length) break;
    if (explicitSectionHeading(lines[start])) { start++; continue; }
    if (sawRubric) break;
    const headingEnd = corroboratedSectionHeading(lines, start);
    const next = headingEnd > start ? headingEnd : passageIntroEnd(lines, start);
    if (next <= start) break;
    const slice = lines.slice(start, next).join(' ');
    if (!range) range = passageRange(slice);
    if (PASSAGE_ANSWER_DIRECTIVE.test(slice) || Boolean(range)) sawRubric = true;
    start = next;
  }
  return { text: lines.slice(start).join('\n').replace(/\n{3,}/g, '\n\n').trim(), range };
}

function passageRange(text) {
  const match = text.match(PASSAGE_RANGE);
  if (!match) return null;
  const from = +match[1];
  const to = +match[2];
  return from > 0 && to >= from && to - from <= 50 ? { from, to } : null;
}

function ownedLineMask(lines, claims) {
  const mask = new Uint8Array(lines.length);
  for (const { from, to } of claims) mask.fill(1, from, to);
  return mask;
}

function projectQuestionLines(lines, claims) {
  const owned = ownedLineMask(lines, claims);
  return lines.map((line, index) => owned[index] ? '' : line).join('\n');
}

function governedImageAnchor(line) {
  if (stimulusMarkerLine(line)) {
    const marker = STIMULUS_MARKER_LINE.exec(line);
    return parseStimulusRange(marker[1] || marker[2] || '').length > 0;
  }
  return STIMULUS_DIRECTIVE_START.test(line.trim()) && STIMULUS_IMAGE_NOUN.test(line)
    && stimulusIntroTargets(line).length > 0;
}

function passageImagePreamble(lines, from, to, above) {
  let start = from;
  while (start < to && (!lines[start].trim() || explicitSectionHeading(lines[start]))) start++;
  let sawMarker = false;
  let rubricTargets = above ? stimulusIntroTargets(lines[above.line]) : [];
  let namedRubric = rubricTargets.length > 0;
  for (let i = start; i < to;) {
    const line = lines[i];
    if (!line.trim() || explicitSectionHeading(line)) { i++; continue; }
    if (governedImageAnchor(line)) {
      // LF02 BLOCK-16: a governed image scope whose declared range excludes the
      // passage's own targets is a separate stimulus, not this passage's image.
      const markerRange = extractMarkerRangeFromLines(lines, i, i);
      if (markerRange.length && rubricTargets.length
          && !markerRange.some(num => rubricTargets.includes(num))) { i++; continue; }
      return start;
    }
    if (stimulusMarkerLine(line)) {
      if (namedRubric) return start;
      sawMarker = true;
      i++;
      continue;
    }
    const end = passageIntroEnd(lines, i);
    if (end <= i || end > to) break;
    const introTargets = stimulusIntroTargets(lines.slice(i, end).map(t => t.trim()).join(' '));
    if (introTargets.length) {
      if (sawMarker) return start;
      namedRubric = true;
      rubricTargets = introTargets;
    }
    i = end;
  }
  return above && governedImageAnchor(lines[above.line]) ? start : -1;
}

// LF02 BLOCK-16: an explicitly governed visual scope inside a printed passage
// keeps its own source lines, so its image evidence survives to the projection.
function governedImageSpans(lines, from, to) {
  const spans = [];
  for (let i = from; i < to; i++) {
    if (!governedImageAnchor(lines[i])) continue;
    if (stimulusMarkerLine(lines[i])) {
      spans.push({ from: i, to: i + 1 });
      continue;
    }
    const claim = readRangedStimulus(lines, i, null, to);
    if (!claim || claim.from !== i || claim.to > to) continue;
    if (!stimulusNeedsImage(claim.stimulus)) { i = claim.to - 1; continue; }
    spans.push({ from: i, to: claim.to });
    i = claim.to - 1;
  }
  return spans;
}

const OCRComprehension = (function () {
// Pure comprehension-context detection and scoped (a)-(d) option parsing.
// Canonical engine for the browser and Node.js; no DOM, storage, or network use.

const HEADING = /^[^\S\n]*(?:PASSAGE|COMPREHENSION(?:\s+PASSAGE)?|EXTRACT)[^\S\n]+([IVXLC]+|\d{1,3})\b[^\S\n]*[:.\-–—]?[^\S\n]*(.*)$/i;
const INSTRUCTION = /^\s*(?:read|study|use|refer\s+to|the\s+following)\b/i;
const QUESTION_START = /^\s*(\d{1,3})\s*[.)]\s+\S/;
const KEY_HEADING = /^\s*(?:ANSWERS?|KEY|SCHEME|SOLUTIONS?)\b[^\n]{0,80}$/i;
const KEY_ENTRY = /^\s*\(?\d{1,3}\)?\s*[.)\-:]?\s*\(?[A-F]\)?\s*(?:$|[-–—/|:,;=]\s)/i;
const DIVIDER = /^\s*={3,}\s*$/;
const OPTION_MARK = /\(([a-d])\)/gi;

function headingOf(line) {
  const match = String(line == null ? '' : line).match(HEADING);
  if (!match) return null;
  const rest = String(match[2] || '').trim();
  if (/[?]$/.test(rest)) return null;
  return { label: match[1].toUpperCase(), rest };
}

function isKeyLine(line) {
  const text = String(line == null ? '' : line).trim();
  if (!text || text.length > 80) return false;
  return stimulusKeyHeading(text) || KEY_ENTRY.test(text) || keyRunLine(text);
}

function isBoundary(lines, index) {
  const line = lines[index];
  if (headingOf(line)) return true;
  if (DIVIDER.test(line)) return true;
  if (isKeyLine(line)) return true;
  if (!KEY_HEADING.test(line)) return false;
  let next = index + 1;
  while (next < lines.length && !lines[next].trim()) next++;
  return isKeyLine(lines[next]);
}

function paragraphs(lines) {
  const out = [];
  let blank = false;
  for (const line of lines) {
    const text = String(line == null ? '' : line).trim();
    if (!text) {
      blank = out.length > 0;
      continue;
    }
    if (blank) out.push('');
    blank = false;
    out.push(text);
  }
  return out.join('\n').trim();
}

function splitOptions(stem) {
  const text = String(stem == null ? '' : stem);
  const marks = [];
  OPTION_MARK.lastIndex = 0;
  let match;
  while ((match = OPTION_MARK.exec(text))) {
    marks.push({ letter: match[1].toLowerCase(), start: match.index, end: match.index + match[0].length });
  }
  if (marks.length !== 4) return null;
  for (let i = 0; i < 4; i++) {
    if (marks[i].letter !== 'abcd'[i]) return null;
  }
  const question = text.slice(0, marks[0].start).trim();
  if (question.length < 3) return null;
  const options = [];
  for (let i = 0; i < 4; i++) {
    const stop = i === 3 ? text.length : marks[i + 1].start;
    const value = text.slice(marks[i].end, stop).trim();
    if (!value) return null;
    options.push(value);
  }
  return { question, options };
}

function instructionRange(lines, headingIndex, occupied) {
  let above = headingIndex - 1;
  while (above >= 0 && !occupied[above] && !lines[above].trim()) above--;
  if (above < 0 || occupied[above] || !INSTRUCTION.test(lines[above])) return null;
  const range = passageRange(lines[above]);
  return range && { line: above, ...range };
}

function separateGovernedScope(lines, index, questionIndex, occupied) {
  const line = lines[index];
  if (!governedImageAnchor(line) && !(STIMULUS_DIRECTIVE_START.test(line.trim()) && stimulusIntroTargets(line).length)) return false;
  let next = index + 1;
  while (next < lines.length && !occupied[next] && !QUESTION_START.test(lines[next]) && !isBoundary(lines, next)) next++;
  const stem = !occupied[next] && QUESTION_START.exec(lines[next] || '');
  const nums = stimulusMarkerLine(line)
    ? extractMarkerRangeFromLines(lines, index, index) : stimulusIntroTargets(line);
  return stem && nums.includes(+stem[1]) && (governedImageAnchor(line) || readRangedStimulus(lines, index, null, next))
    && completeOptionTail(lines.slice(questionIndex, index).join('\n'));
}

function scan(lines, occupied = new Uint8Array(lines.length)) {
  const contexts = [];
  const claims = [];
  const warnings = [];
  for (let i = 0; i < lines.length; i++) {
    if (occupied[i] || !headingOf(lines[i])) continue;
    const title = String(lines[i]).trim();
    const above = instructionRange(lines, i, occupied);
    const removeFrom = above ? above.line : i;
    let start = -1;
    for (let j = i + 1; j < lines.length; j++) {
      if (occupied[j] || isBoundary(lines, j)) break;
      if (QUESTION_START.test(lines[j])) {
        start = j;
        break;
      }
    }
    if (start < 0) {
      warnings.push(title + ' has no linked questions; read as ordinary text.');
      continue;
    }
    const bodyLines = lines.slice(i + 1, start);
    // A numbered visual directive or ranged marker owns its own data. A
    // printed PASSAGE wrapper cannot convert that evidence into prose.
    const visual = passageImagePreamble(lines, i + 1, start, above);
    if (visual >= 0) {
      claims.push({ from: i, to: visual });
      i = start - 1;
      continue;
    }
    const visuals = governedImageSpans(lines, i + 1, start);
    const body = readPassageBody(paragraphs(visuals.length
      ? bodyLines.filter((line, index) =>
        !visuals.some(span => i + 1 + index >= span.from && i + 1 + index < span.to))
      : bodyLines));
    const range = above || body.range;
    const targets = [];
    let end = start;
    let questionIndex = start;
    for (; end < lines.length; end++) {
      const line = lines[end];
      if (occupied[end] || headingOf(line) || DIVIDER.test(line) || (end > start && sharedSectionBoundary(line, end, lines))
          || (isKeyLine(line) && (end + 1 >= lines.length || isKeyLine(lines[end + 1])))) break;
      const match = QUESTION_START.exec(line);
      if (!match && end > questionIndex && separateGovernedScope(lines, end, questionIndex, occupied)) break;
      if (!match) continue;
      questionIndex = end;
      const num = +match[1];
      if (range && (num < range.from || num > range.to)) {
        if (targets.length) break;
        continue;
      }
      if (num > 0 && targets.indexOf(num) === -1) targets.push(num);
    }
    if (!targets.length || (targets.length < 2 && !body.text)) {
      warnings.push(title + (targets.length ? ' has no passage text; left unlinked.' : ' has no linked questions; read as ordinary text.'));
      continue;
    }
    if (!body.text) {
      warnings.push(title + ' has no passage text; left unlinked.');
      if (!bodyLines.some(line => STIMULUS_INTRO.test(line) && STIMULUS_IMAGE_NOUN.test(line))) {
        claims.push({ from: removeFrom, to: start });
        i = start - 1;
      }
      continue;
    }
    const expectedCount = range ? range.to - range.from + 1 : targets.length;
    if (range && (targets[0] !== range.from || targets[targets.length - 1] !== range.to)) {
      warnings.push(title + ' names questions ' + range.from + '-' + range.to
        + ' but ' + targets.length + ' were found; check the paste.');
    }
    for (let g = 1; g < targets.length; g++) {
      if (targets[g] !== targets[g - 1] + 1) {
        warnings.push(title + ' questions are not contiguous near ' + targets[g] + '; check the paste.');
        break;
      }
    }
    contexts.push({
      id: 'ctx-' + (contexts.length + 1),
      order: contexts.length + 1,
      type: 'comprehension',
      title,
      text: body.text,
      targets,
      expectedCount,
      evidence: {
        heading: title,
        startLine: i + 1,
        questionStartLine: start + 1,
        questionEndLine: end,
        source: range ? 'instruction' : 'heading'
      }
    });
    let cursor = removeFrom;
    for (const span of visuals) {
      if (span.from > cursor) claims.push({ from: cursor, to: span.from });
      cursor = Math.max(cursor, span.to);
    }
    if (cursor < start) claims.push({ from: cursor, to: start });
    i = start - 1;
    continue;
  }
  return { contexts, warnings, claims };
}

function detect(raw) {
  const lines = String(raw == null ? '' : raw).replace(/\r\n?/g, '\n').split('\n');
  const { contexts, warnings, claims } = scan(lines);
  return { text: projectQuestionLines(lines, claims), contexts, warnings };
}

const OCRComprehension = {
  detect,
  scan,
  splitOptions
};
return OCRComprehension;
})();

const OCRCloze = (function () {
// Pure cloze-context detection and A-D option-table parsing.
// Canonical engine for the browser and Node.js; no DOM, storage, or network use.

const INSTRUCTION = /\bnumbered\s+gaps?\b/i;
const INSTRUCTION_COLUMNS = /(?:lettered\s+A\s+to\s+D|four\s+options|columns?\s+[A-D]\s*(?:to|and|[-–—,])\s*[A-D])/i;
const HEADER = /^\s*A\s{2,}B\s{2,}C\s{2,}D\s*$/;
const ROW = /^\s*(\d{1,3})\s*[.)]\s+(\S.*)$/;
const SECTION = /^\s*(?:SECTION|PART)\s+[A-Z0-9IVXLC]+\b/i;
const GAP = /\.{3,}\s*(\d{1,3})\.?\s*\.{2,}/g;
const MAX_OPTION = 500;
const MAX_SLOTS = 999;

function expandTabs(line) {
  const text = String(line == null ? '' : line);
  if (text.indexOf('\t') === -1) return text;
  let out = '';
  for (const char of text) {
    if (char !== '\t') out += char;
    else do out += ' '; while (out.length % 8 !== 0);
  }
  return out;
}

function gapNumbers(text) {
  const numbers = [];
  GAP.lastIndex = 0;
  let match;
  while ((match = GAP.exec(text))) {
    const num = Number(match[1]);
    if (num > 0 && num <= MAX_SLOTS && numbers.indexOf(num) === -1) numbers.push(num);
  }
  return numbers;
}

function withGapMarkers(raw) {
  GAP.lastIndex = 0;
  return raw.replace(GAP, (match, digits) => '[[gap:' + Number(digits) + ']]');
}

function paragraphs(lines) {
  const out = [];
  let blank = false;
  for (const line of lines) {
    const text = expandTabs(line).trim();
    if (!text) {
      blank = out.length > 0;
      continue;
    }
    if (blank) out.push('');
    blank = false;
    out.push(text);
  }
  const raw = out.join('\n').trim();
  return { raw, text: withGapMarkers(raw) };
}

// Segment starts per row, split on runs of two or more spaces.
function segments(body, offset) {
  const starts = [];
  let last = offset;
  for (const match of body.matchAll(/\s{2,}/g)) {
    if (match.index > last) starts.push(last);
    last = match.index + match[0].length;
  }
  if (last < body.length) starts.push(last);
  return starts;
}

// Column starts come from repeated row alignment, never from the header line,
// whose indent does not match the numbered rows.
function columnStarts(rows) {
  const votes = [[], [], [], []];
  rows.forEach(row => {
    for (let i = 0; i < 4 && i < row.starts.length; i++) votes[i].push(row.starts[i]);
  });
  const starts = [];
  for (const column of votes) {
    if (column.length < 2) return null;
    const counts = {};
    let best = column[0];
    let bestCount = 0;
    for (const value of column) {
      const count = counts[value] = (counts[value] || 0) + 1;
      if (count > bestCount || (count === bestCount && value < best)) { best = value; bestCount = count; }
    }
    if (bestCount * 2 < rows.length) return null;
    starts.push(best);
  }
  for (let k = 1; k < 4; k++) if (starts[k] <= starts[k - 1]) return null;
  return starts;
}

// Keep a boundary outside the middle of a word so an overflowing cell is never
// cut in half; the extra words belong to the previous cell.
function snap(body, index) {
  let i = index;
  if (i <= 0) return 0;
  if (i >= body.length) return body.length;
  if (/\s/.test(body[i - 1]) || /\s/.test(body[i])) return i;
  while (i < body.length && !/\s/.test(body[i])) i++;
  return i;
}

function cellsOf(row, starts) {
  // Require two row-derived anchors before correcting a local one-column drift.
  const leftAnchors = starts.slice(1).filter(start =>
    row.starts.indexOf(start) === -1 && row.starts.indexOf(start - 1) !== -1).length;
  const edges = [row.offset];
  for (let k = 1; k < 4; k++) {
    const local = leftAnchors >= 2 && row.starts.indexOf(starts[k]) === -1 ? starts[k] - 1 : starts[k];
    edges.push(Math.max(snap(row.body, local), edges[k - 1]));
  }
  edges.push(row.body.length);
  const cells = [];
  for (let c = 0; c < 4; c++) cells.push(row.body.slice(edges[c], edges[c + 1]));
  return cells.map(cell => cell.replace(/\s+/g, ' ').trim());
}

function readRows(lines, headerIndex) {
  const rows = [];
  let end = -1;
  for (let i = headerIndex + 1; i < lines.length; i++) {
    const line = expandTabs(lines[i]).replace(/\s+$/, '');
    if (!line.trim()) {
      if (rows.length) break;
      continue;
    }
    const match = ROW.exec(line);
    if (!match) break;
    const offset = line.length - match[2].length;
    rows.push({ num: Number(match[1]), body: line, offset, starts: segments(line, offset) });
    end = i;
  }
  return { rows, end };
}

function titleAbove(lines, instructionIndex) {
  let seen = 0;
  for (let i = instructionIndex - 1; i >= 0 && seen < 2; i--) {
    const text = expandTabs(lines[i]).trim();
    if (!text) continue;
    seen++;
    if (SECTION.test(text) && text.length <= 80) return { title: text, line: i };
  }
  return null;
}

function findHeader(lines, instructionIndex) {
  const limit = Math.min(lines.length, instructionIndex + 80);
  for (let i = instructionIndex + 1; i < limit; i++) {
    if (HEADER.test(expandTabs(lines[i]))) return i;
    if (ROW.test(expandTabs(lines[i]))) return -1;
  }
  return -1;
}

// Refuse the whole group on any doubt: no partial cloze contexts or guessed
// options. The rows then stay in the paste as ordinary numbered questions.
function readTable(lines, instructionIndex, warnings) {
  const header = findHeader(lines, instructionIndex);
  if (header < 0) return null;
  const table = readRows(lines, header);
  const rows = table.rows;
  if (rows.length < 2) {
    warnings.push('a cloze table near line ' + (header + 1) + ' has fewer than two rows; read as ordinary questions.');
    return null;
  }
  const found = titleAbove(lines, instructionIndex);
  const title = found ? found.title : 'Cloze passage';
  const passage = paragraphs(lines.slice(instructionIndex + 1, header));
  const body = readPassageBody(passage.raw, true).text;
  const gaps = gapNumbers(body);
  const say = reason => {
    warnings.push(title + ' cloze table for ' + rows[0].num + '-' + rows[rows.length - 1].num
      + ' ' + reason + '; read as ordinary questions.');
    return null;
  };
  if (gaps.length < 2) return say('has no numbered gaps in the passage');
  const numbers = rows.map(row => row.num);
  const ordered = numbers.every((num, index) => index === 0 || num > numbers[index - 1]);
  if (!ordered || gaps.length !== numbers.length || gaps.some((num, index) => num !== numbers[index])) {
    return say('does not match the passage gaps ' + gaps[0] + '-' + gaps[gaps.length - 1]);
  }
  const starts = columnStarts(rows);
  if (!starts) return say('has no stable four-column alignment');
  for (const row of rows) {
    const cells = cellsOf(row, starts);
    for (let c = 0; c < 4; c++) {
      if (!cells[c]) return say('is missing the ' + 'ABCD'[c] + ' option for gap ' + row.num);
      if (cells[c].length > MAX_OPTION) return say('has an option longer than ' + MAX_OPTION + ' characters at gap ' + row.num);
    }
    row.cells = cells;
  }
  return { title, text: withGapMarkers(body), rows, header, end: table.end, from: found ? found.line : instructionIndex };
}

// A blocked set keeps a refused group in the source text so the caller can
// parse its rows as ordinary questions instead of dropping them.
function scan(lines, blocked) {
  const warnings = [];
  const contexts = [];
  const items = [];
  const claims = [];

  for (let i = 0; i < lines.length; i++) {
    const instruction = expandTabs(lines[i]);
    if (!INSTRUCTION.test(instruction) || !INSTRUCTION_COLUMNS.test(instruction)) continue;
    const table = readTable(lines, i, warnings);
    if (!table) continue;
    if (blocked && table.rows.some(row => blocked.has(row.num))) continue;
    const context = {
      id: 'cloze-' + (contexts.length + 1),
      order: contexts.length + 1,
      type: 'cloze',
      title: table.title,
      text: table.text,
      targets: table.rows.map(row => row.num),
      expectedCount: table.rows.length,
      linkedCount: table.rows.length,
      evidence: {
        heading: table.title,
        startLine: i + 1,
        questionStartLine: table.header + 2,
        questionEndLine: table.end + 1,
        source: 'table'
      }
    };
    contexts.push(context);
    table.rows.forEach((row, index) => {
      items.push({ num: row.num, question: 'Choose the option that best fills gap ' + row.num + '.',
        a: row.cells[0], b: row.cells[1], c: row.cells[2], d: row.cells[3], e: '', f: '', flags: [],
        contextRef: context.id, contextPosition: String(index + 1), contextSlot: '' });
    });
    claims.push({ from: table.from, to: table.end + 1 });
    i = table.end;
  }

  return { contexts, items, warnings, claims };
}

function detect(raw, blocked) {
  const lines = String(raw == null ? '' : raw).replace(/\r\n?/g, '\n').split('\n');
  const { contexts, items, warnings, claims } = scan(lines, blocked);
  projectConstantText(items, contexts);
  return { text: projectQuestionLines(lines, claims), contexts, items, warnings };
}

const OCRCloze = { detect, scan, columnStarts, cellsOf };
return OCRCloze;
})();

function comprehensionEngine() {
  return OCRComprehension;
}

function clozeEngine() {
  return OCRCloze;
}

function mergeClozeItems(items, extra) {
  if (!extra.length) return items;
  const seen = new Set(items.map(item => item.num));
  const merged = items.slice();
  for (const item of extra) {
    if (seen.has(item.num)) continue;
    seen.add(item.num);
    merged.push(item);
  }
  const rank = item => (item.num == null ? Infinity : item.num);
  return merged.sort((a, b) => rank(a) - rank(b));
}

function renumberContexts(contexts, items) {
  const ids = new Map();
  contexts.forEach((context, index) => ids.set(context.id, "ctx-" + (index + 1)));
  contexts.forEach((context, index) => {
    context.id = ids.get(context.id);
    context.order = index + 1;
  });
  for (const item of items) {
    if (item && item.contextRef && ids.has(item.contextRef)) item.contextRef = ids.get(item.contextRef);
  }
}

function bindComprehension(contexts, items, warnings, engine) {
  const byNum = new Map();
  for (const item of items) {
    if (item && Number.isInteger(item.num) && !byNum.has(item.num)) byNum.set(item.num, item);
  }
  for (const context of contexts) {
    if (context.type === "cloze") continue;
    let linked = 0;
    context.targets.forEach((num, index) => {
      const item = byNum.get(num);
      if (!item) {
        warnings.push(`question ${num} for ${context.title} was not parsed`);
        return;
      }
      if (item.contextRef) {
        warnings.push(`question ${num} is claimed by more than one passage`);
        return;
      }
      const split = engine.splitOptions(item.question);
      if (split) {
        item.question = split.question;
        item.a = split.options[0];
        item.b = split.options[1];
        item.c = split.options[2];
        item.d = split.options[3];
        item.flags = item.flags.filter(flag => !/^option [ABCD] missing$/.test(flag));
      } else if (/\(a\)/i.test(item.question) || ['a', 'b', 'c', 'd'].some(letter => !item[letter])) {
        warnings.push(`question ${num} has no complete (a)-(d) option set`);
      }
      item.contextRef = context.id;
      item.contextPosition = String(index + 1);
      item.contextSlot = "";
      linked++;
    });
    context.linkedCount = linked;
  }
}

// Constant Text has one writer. Context links, ranged prose and image evidence
// are resolved before projecting a saveable body onto any question.
function projectConstantText(items, contexts, stimulusBodies = new Map(), warnings = [], clearUnowned = false) {
  const byRef = new Map(contexts.map(context => [context.id, context.text]));
  for (const item of items) {
    if (!item || typeof item !== 'object') continue;
    const context = byRef.get(item.contextRef);
    const stimulus = stimulusBodies.get(item)?.join('\n\n');
    if (context && stimulus && context !== stimulus) {
      item.flags.push('conflicting shared text');
      warnings.push(`question ${item.num} has both passage text and a different ranged stimulus; check the paste.`);
    }
    if (context || stimulus) item.constantText = context || stimulus;
    else if (clearUnowned) delete item.constantText;
  }
}

function linkComprehension(contexts, items, warnings, engine) {
  bindComprehension(contexts, items, warnings, engine);
  projectConstantText(items, contexts);
}

function keyWarnings(key, conflicts, contexts, warnings) {
  for (const conflict of conflicts) {
    warnings.push(`answer key gives question ${conflict.num} more than one letter`);
  }
  if (!key) return;
  for (const context of contexts) {
    for (const num of context.targets) {
      if (!key[num]) warnings.push(`no answer-key entry for question ${num}`);
    }
  }
}

function parseBody(text) {
  const salvage = splitSectionsWithSalvage(text);
  const sections = salvage.parts;
  const fixed = FIXES.reduce((body, [pattern, replacement]) => body.replace(pattern, replacement), sections.questions);
  const header = parseHeader(fixed);
  const regioned = splitQuestionRegions(fixed);
  let items = regioned.chunks.map(item => parseQuestion(item));
  items = inferMissingGapNums(items);
  items = flagNumberingGaps(items);
  return { salvage, sections, header, items, regions: regioned.regions, leadingStimuli: regioned[OWNED_STIMULI] };
}

function detectContexts(source, engine, cloze, blocked) {
  const lines = String(source).replace(/\r\n?/g, '\n').split('\n');
  const table = cloze.scan(lines, blocked);
  const passage = engine.scan(lines, ownedLineMask(lines, table.claims));
  return {
    text: projectQuestionLines(lines, table.claims.concat(passage.claims)),
    contexts: passage.contexts.concat(table.contexts),
    clozeItems: table.items || [],
    warnings: table.warnings.concat(passage.warnings || [])
  };
}

function collidingNumbers(clozeItems, items) {
  const seen = new Set(items.map(item => item.num));
  return Array.from(new Set(clozeItems.filter(item => seen.has(item.num)).map(item => item.num)));
}

function dedupeCloze(contexts, clozeItems, warnings) {
  const claimed = new Set(), dropped = new Set(), kept = [];
  for (const context of contexts) {
    if (context.type !== "cloze") { kept.push(context); continue; }
    if (context.targets.some(num => claimed.has(num))) {
      dropped.add(context.id);
      const first = context.targets[0], last = context.targets[context.targets.length - 1];
      const contiguous = context.targets.every((num, i) => i === 0 || num === context.targets[i - 1] + 1);
      warnings.push("duplicate cloze group for gaps "
        + (contiguous ? first + "-" + last : context.targets.join(", "))
        + " ignored; kept the first occurrence.");
      continue;
    }
    context.targets.forEach(num => claimed.add(num));
    kept.push(context);
  }
  return { contexts: kept, items: clozeItems.filter(item => !dropped.has(item.contextRef)) };
}

function parsePaste(raw) {
  const source = raw || "";
  const engine = comprehensionEngine();
  const cloze = clozeEngine();
  let detected = detectContexts(source, engine, cloze, null);
  let parsed = parseBody(detected.text);
  if (cloze) {
    let clash = collidingNumbers(detected.clozeItems, parsed.items);
    if (clash.length) {
      detected = detectContexts(source, engine, cloze, new Set(clash));
      parsed = parseBody(detected.text);
      const again = collidingNumbers(detected.clozeItems, parsed.items);
      if (again.length) {
        const all = detected.clozeItems.map(item => item.num).concat(again);
        detected = detectContexts(source, engine, cloze, new Set(all));
        parsed = parseBody(detected.text);
        clash = Array.from(new Set(clash.concat(again)));
      }
      detected.warnings.push("numbered gap rows " + clash.join(", ")
        + " collide with an ordinary question; read as ordinary questions.");
    }
  }
  const deduped = dedupeCloze(detected.contexts, detected.clozeItems, detected.warnings);
  detected.contexts = deduped.contexts;
  detected.clozeItems = deduped.items;
  const { salvage, sections, header } = parsed;
  const stimulusBodies = collectStimulusBodies(parsed.items, parsed.leadingStimuli);
  let items = mergeClozeItems(parsed.items, detected.clozeItems);
  if (salvage.salvaged) {
    items.forEach(item => {
      item.flags.push("OCR boundaries repaired; verify question and option split");
    });
  }
  const keyInfo = sections.answers ? parseKeyDetailed(sections.answers) : { key: null, conflicts: [] };
  const warnings = detected.warnings.slice();
  if (engine) bindComprehension(detected.contexts, items, warnings, engine);
  projectConstantText(items, detected.contexts, stimulusBodies, warnings);
  renumberContexts(detected.contexts, items);
  keyWarnings(keyInfo.key, keyInfo.conflicts, detected.contexts, warnings);
  return {
    version: PARSER_VERSION,
    sections,
    header,
    contexts: detected.contexts,
    items,
    regions: parsed.regions || [],
    key: keyInfo.key,
    keyConflicts: keyInfo.conflicts,
    sectionEvidence: {
      how: sections.how,
      boundary: sections.boundary,
      salvaged: salvage.salvaged,
      inserts: salvage.inserts,
      contexts: detected.contexts.map(context => context.evidence)
    },
    warnings
  };
}

const OCRParserCore = {
  version: PARSER_VERSION,
  FIXES,
  OPTION,
  KEY_LINE,
  PLACEHOLDER,
  STEM_LINE,
  KEY_WORD,
  INLINE_PAIR,
  LOOSE,
  MISSING_TEXT_FLAG,
  parseHeader,
  pickSubjectIndex,
  pickCategoryIndex,
  splitRegions,
  splitQuestions,
  splitBulletQuestions,
  splitQuestionItems,
  splitQuestionRegions,
  parseQuestion,
  parseStimulusRange,
  stripStimulusIntro,
  stimulusNeedsImage,
  extractLeadingStimuli,
  extractStimuli,
  applyStimulusFlags,
  flagNumberingGaps,
  splitSections,
  salvageNormalize,
  splitSectionsWithSalvage,
  keyPairs,
  parseKeyDetailed,
  parseKey,
  parsePaste,
  comprehensionEngine,
  clozeEngine,
  linkComprehension
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = OCRParserCore;
}
if (typeof window !== "undefined") {
  window.OCRParser = OCRParserCore;
  window.OCRComprehension = OCRComprehension;
  window.OCRCloze = OCRCloze;
}
