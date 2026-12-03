// Probes how the parser treats "missing" markers (synthetic inputs, not fixtures).
// Usage: node probe-missing.js <snapshot-root>
const path = require('path');
const core = require(path.join(path.resolve(process.argv[2]), 'src/parser/core.js'));
const show = (label, text) => {
  const r = core.parsePaste(text);
  console.log('== ' + label);
  for (const i of r.items) console.log('  Q' + i.num, JSON.stringify(i.question), [i.a, i.b, i.c, i.d].join(' | '), JSON.stringify(i.flags));
  console.log('  key', JSON.stringify(r.key), 'answers-section', JSON.stringify((r.sections.answers || '').slice(0, 80)), 'warnings', JSON.stringify(r.warnings));
};
const opts = '\nA. one\nB. two\nC. three\nD. four\n';
show('P1 stem starting "Missing"', '11. Which is right?' + opts + '\n12. Missing persons are usually reported to the' + opts + '\n13. Last question here?' + opts);
show('P2 stem starting "No answer"', '11. Which is right?' + opts + '\n12. No answer was given by the witness because' + opts + '\n13. Last question here?' + opts);
show('P3 stem starting "Not available"', '11. Which is right?' + opts + '\n12. Not available in the shop today was the' + opts);
show('P4 bracketed [missing] inside a real stem', '1. Fill in the [missing] word: The cat sat on the' + opts);
show('P5 option text "[Option missing]"', '1. Which is right?\nA. one\nB. two\nC. three\nD. [Option missing]\n');
show('P6 key with placeholder first', '1. Which is right?' + opts + '\n2. Second question here?' + opts + '\nANSWERS\n1. [missing]\n2. B\n');
show('P7 key with N/A and no heading', '1. Which is right?' + opts + '\n2. Second question here?' + opts + '\n1. N/A\n2. B\n');
show('P8 unheaded key, no placeholder', '1. Which is right?' + opts + '\n2. Second question here?' + opts + '\n1. A\n2. B\n');
show('P9 unheaded key, placeholder second', '1. Which is right?' + opts + '\n2. Second question here?' + opts + '\n1. A\n2. [Missing from source text]\n');
show('P10 unheaded key, placeholder first', '1. Which is right?' + opts + '\n2. Second question here?' + opts + '\n1. [Missing from source text]\n2. B\n');
show('P11 headed key, placeholder in middle (bank-2025 shape)', '1. Which is right?' + opts + '\n2. Second question here?' + opts + '\n3. Third question here?' + opts + '\nANSWERS\n1. A\n2. [Missing from source text]\n3. C\n');
