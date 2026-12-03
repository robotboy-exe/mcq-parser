// Probe: compare base vs mutant parser on hand-written vectors (synthetic, not fixtures).
const path=require('path');const [,, A, id]=process.argv;
const base=require(path.join(A,'snap/src/parser/core.js')), mut=require(path.join(A,'probe',id,'src/parser/core.js'));
const V=[
 'Q text here please\n(a) one (a) still one\n(b) two\n(c) three\n(d) four',
 'Q text here please\n(A) one\n(b) two (B) still two\n(C) three\n(d) four',
 'Q text here please (a) one (b) two (a) back (c) three (d) four',
 'Q text here please\n(a) alpha\n(b) beta\n(c) gamma\n(d) delta\n(a) repeated',
 'Q text here please\n(A) one\n(b) two\n(C) three\n(d) four (a) four again',
 'Q text here please\n(A) one (D) ref\n(b) two\n(C) three\n(d) four'];
for(const t of V){const b=base.parseQuestion({num:1,text:t}),m=mut.parseQuestion({num:1,text:t});const f=x=>JSON.stringify([x.question,x.a,x.b,x.c,x.d,x.flags]);if(f(b)!==f(m))console.log(id,'DIFF',JSON.stringify(t),'\n  base',f(b),'\n  mut ',f(m));}
const P='PASSAGE I\nRead the passage and answer questions 1 and 2.\nThe sun rises in the east and sets in the west every single day.\n\n1. Where does the sun rise? (a) east (b) west (c) north (d) south\n2. Where does it set? (a) east (b) west (c) north (d) south\n';
const fb=JSON.stringify(base.parsePaste(P).items),fm=JSON.stringify(mut.parsePaste(P).items);if(fb!==fm)console.log(id,'DIFF passage-inline\n  base',fb.slice(0,300),'\n  mut ',fm.slice(0,300));
console.log(id,'probe done');
