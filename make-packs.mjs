// The private Claude copy can hold only 512 files, so there each syllabification and weight practice page has one file of recordings per accent.
// Run: node make-packs.mjs <output folder>. Upload the files to audio/ of the private copy. The public site does not use them.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
const src=readFileSync(new URL('index.html',import.meta.url),'utf8').match(/\/\/ --- logic[^\n]*\n([\s\S]*?)\/\/ --- end logic/)[1];
const {SHEETS,SETS,heard}=new Function(src+'return {SHEETS,SETS,heard}')();
const pages=[...SHEETS.map((s,i)=>['syllables-'+(i+1),s.words.map(([{p}])=>p.join(''))]),...Object.entries(SETS).filter(([,s])=>s.pack).map(([k,s])=>[k,s.items.map(heard)])];
mkdirSync(process.argv[2],{recursive:true});
for(const dir of ['us','gb'])for(const [k,words] of pages)writeFileSync(`${process.argv[2]}/${dir}-${k}.json`,
  JSON.stringify(Object.fromEntries(words.map(w=>[w,readFileSync(new URL(`audio/${dir}/${w}.wav`,import.meta.url)).toString('base64')]))));
