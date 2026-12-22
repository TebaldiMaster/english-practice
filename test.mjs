// Run: node test.mjs
import assert from 'node:assert';
import {readFileSync,existsSync} from 'node:fs';
const src=readFileSync(new URL('index.html',import.meta.url),'utf8').match(/\/\/ --- logic[^\n]*\n([\s\S]*?)\/\/ --- end logic/)[1];
const {words,isWords,isName,CLIPS,STORY,hasIdeas,isCopy,SHEETS,judgeSyllables}=new Function(src+'return {words,isWords,isName,CLIPS,STORY,hasIdeas,isCopy,SHEETS,judgeSyllables}')();
assert.equal(words(0),'zero');
assert.equal(words(40),'forty');
assert.equal(words(1005),'one thousand and five');
assert.equal(words(2999),'two thousand nine hundred and ninety-nine');
assert.equal(new Set(Array.from({length:3000},(_,n)=>words(n))).size,3000);
for(let n=0;n<3000;n++)assert(isWords(words(n),n)&&isWords(words(n,' ').toUpperCase(),n)&&!isWords(words(n),n+1));
assert(isWords('a hundred and five',105)&&isWords('twelve hundred',1200)&&isWords('Twenty one',21));
assert(!isWords('fourty',40)&&!isWords('twenty and one',21)&&!isWords('40',40)&&!isWords('',0));
for(const c of Object.values(CLIPS).flat())assert(!/[[\]]/.test(c.text)&&['us','gb'].every(d=>existsSync(new URL(`audio/${d}/${c.file}.wav`,import.meta.url))),c.file);
assert(isName('A Semi-colon',['semicolon','semi colon'])&&!isName('colon',['semicolon']));
for(const [text,example,ideas] of STORY)assert(hasIdeas(example,ideas)&&hasIdeas(text,ideas)&&isCopy(text,text)&&isCopy(text.split(' ').slice(0,9).join(' '),text)&&!isCopy(example,text)&&!hasIdeas('eu gosto de futebol',ideas),example);
const pt=['A raposa quer pegar o queijo do corvo','A raposa elogia o corvo','As penas dela são lindas','Se a voz for boa, ela será a rainha das aves','O corvo ficou feliz e cantou','O queijo caiu e a raposa pegou'];
pt.forEach((v,i)=>assert(hasIdeas(v,STORY[i][2]),v));
assert.deepEqual(SHEETS.map(s=>s.words.length),[27,27,28,27,27,28,27,27,27,27,27,24,27,27]);
for(const {words} of SHEETS)for(const alts of words)for(const a of alts){
  const w=a.p.join('/');
  assert(a.k>=0&&!/[^a-z/]/i.test(w)&&a.p.every(x=>/[aeiouy]/i.test(x))&&a.p.join('')===alts[0].p.join(''),w);
  assert.equal(judgeSyllables(w,a.k,alts),'',w);assert.equal(judgeSyllables(w.replace(/\//g,' ').toUpperCase(),a.k,alts),'',w);
  for(const d of '.·')assert.equal(judgeSyllables(w.replaceAll('/',d),a.k,alts),'',w);
  assert(judgeSyllables(w,null,alts)&&judgeSyllables(a.p.join(''),0,alts)&&judgeSyllables(w+'x',a.k,alts),w);
}
const at=(s,n)=>SHEETS[s].words[n-1],wrong=(s,n,v,k)=>assert(judgeSyllables(v,k,at(s,n)),v);
assert.equal(at(2,6)[0].p.join('/'),'ath/lete');assert.equal(at(2,28)[0].p.join('/'),'com/pete');
assert.equal(at(5,24)[0].p.join('/'),'stir/ring');assert.equal(at(5,28)[0].p.join('/'),'purr/ing');
wrong(2,3,'statement',0);wrong(4,2,'ar/tis/tic',0);wrong(4,26,'im/mor/tal',2);wrong(8,4,'mu/scle',0);
console.log('ok');
