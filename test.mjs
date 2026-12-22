// Run: node test.mjs
import assert from 'node:assert';
import {readFileSync,existsSync} from 'node:fs';
const src=readFileSync(new URL('index.html',import.meta.url),'utf8').match(/\/\/ --- logic[^\n]*\n([\s\S]*?)\/\/ --- end logic/)[1];
const {words,isWords,isName,CLIPS,STORY,hasIdeas,isCopy}=new Function(src+'return {words,isWords,isName,CLIPS,STORY,hasIdeas,isCopy}')();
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
console.log('ok');
