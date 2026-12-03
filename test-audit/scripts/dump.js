// Dumps parsePaste / parseQuestion / parseKey output for every fixture (production path = parsePaste).
const fs=require('fs'),path=require('path');
const SNAP=process.argv[2], OUT=process.argv[3];
const core=require(path.join(SNAP,'src/parser/core.js'));
fs.mkdirSync(OUT,{recursive:true});
const keysSeen={};
for(const f of fs.readdirSync(path.join(SNAP,'fixtures/expected')).sort()){
  const spec=JSON.parse(fs.readFileSync(path.join(SNAP,'fixtures/expected',f),'utf8'));
  const id=f.replace('.json','');
  const inp=spec.input_file?path.join(SNAP,spec.input_file):path.join(SNAP,'fixtures/inputs',id+'.txt');
  const text=fs.readFileSync(inp,'utf8');
  const r=core.parsePaste(text);
  for(const it of r.items) for(const k of Object.keys(it)) keysSeen[k]=(keysSeen[k]||0)+1;
  fs.writeFileSync(path.join(OUT,id+'.json'),JSON.stringify({kind:spec.kind,input:path.relative(SNAP,inp),paste:r},null,1));
}
console.log(keysSeen);
