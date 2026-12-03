'use strict';
// Mutations of the "missing" markers: matching rules and exact flag / warning texts.
const C = 'src/parser/core.js';
const M = [
  ['X01', C, 'PLACEHOLDER never matches', "const PLACEHOLDER = /^\\s*\\(?\\d{1,3}\\)?\\s*[.)\\-:]?\\s*[\\[(]?\\s*(?:missing|not\\s+given|not\\s+available|n\\s*[/\\\\]\\s*a|unavailable|no\\s+answer)/i;", 'const PLACEHOLDER = /(?!)/;'],
  ['X02', C, 'MISSING_TEXT_RE never matches', 'const MISSING_TEXT_RE = /\\[[^\\]]*missing[^\\]]*\\]/i;', 'const MISSING_TEXT_RE = /(?!)/;'],
  ['X03', C, 'MISSING_TEXT_FLAG wording changed', "const MISSING_TEXT_FLAG = '[missing text] placeholder';", "const MISSING_TEXT_FLAG = '[missing text] marker';"],
  ['X04', C, '"option X missing" wording changed', 'q.flags.push(`option ${l.toUpperCase()} missing`);', 'q.flags.push(`option ${l.toUpperCase()} absent`);'],
  ['X05', C, '"question number missing" wording changed (parseQuestion only)', "if (num === null) q.flags.push('question number missing');", "if (num === null) q.flags.push('question number absent');"],
  ['X06', C, 'numbering-gap wording changed', "`question ${first} missing (numbering gap)`", "`question ${first} absent (numbering gap)`"],
  ['X07', C, 'stimulus.missing never filled', '        stim.missing.push(n);', ''],
  ['X08', C, 'stimulus [missing text] no longer flags its target questions', '        if (hasMissing) flagMissing(target);', ''],
  ['X09', C, 'in-question [missing text] no longer flagged', '    q.flags.push(MISSING_TEXT_FLAG);\n  }\n  if (stimuli.length)', '  }\n  if (stimuli.length)'],
  ['X10', C, 'cloze "is missing the X option" wording changed', "return say('is missing the ' + 'ABCD'[c] + ' option for gap ' + row.num);", "return say('lacks the ' + 'ABCD'[c] + ' option for gap ' + row.num);"],
  ['X11', C, '"no answer-key entry" warning removed', 'if (!key[num]) warnings.push', 'if (false) warnings.push'],
  ['X12', C, '"question text missing or very short" wording changed', "q.flags.push('question text missing or very short');", "q.flags.push('question text too short');"],
  ['X13', C, 'a stimulus body made only of [missing] lines is accepted', "if (!body || !body.split('\\n').some(line => line && !MISSING_TEXT_RE.test(line))) return null;", 'if (!body) return null;'],
  ['X14', C, 'inferMissingGapNums keeps the "question number missing" flag', "item.flags = item.flags.filter(flag => flag !== 'question number missing');", ''],
  ['X15', C, 'comprehension split keeps "option X missing" flags', 'item.flags = item.flags.filter(flag => !/^option [ABCD] missing$/.test(flag));', '']
];
module.exports = { M };
