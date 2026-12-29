// The private Claude copy can hold only 512 files, so there each syllabification page has one file of recordings per accent.
// Run: node make-packs.mjs <output folder>. Upload the files to audio/ of the private copy. The public site does not use them.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
const src=readFileSync(new URL('index.html',import.meta.url),'utf8').match(/\/\/ --- logic[^\n]*\n([\s\S]*?)\/\/ --- end logic/)[1];
const {SHEETS}=new Function(src+'return {SHEETS}')();
mkdirSync(process.argv[2],{recursive:true});
for(const dir of ['us','gb'])SHEETS.forEach((s,i)=>writeFileSync(`${process.argv[2]}/${dir}-syllables-${i+1}.json`,
  JSON.stringify(Object.fromEntries(s.words.map(([{p}])=>[p.join(''),readFileSync(new URL(`audio/${dir}/${p.join('')}.wav`,import.meta.url)).toString('base64')])))));
