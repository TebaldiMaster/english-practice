// Run: node test.mjs
import assert from 'node:assert';
import {readFileSync,existsSync} from 'node:fs';
const src=readFileSync(new URL('index.html',import.meta.url),'utf8').match(/\/\/ --- logic[^\n]*\n([\s\S]*?)\/\/ --- end logic/)[1];
const {words,isWords,isName,CLIPS,STORY,hasIdeas,isCopy,SHEETS,judgeSyllables,TOPICS,NONE,parseGaps,prepName,isPrep,quizCard,drillCard,SIGNS,MIXED,mixedCard,GUIDES,ORDINALS,COUNT,SETS,said,judgeSounds}=new Function(src+'return {words,isWords,isName,CLIPS,STORY,hasIdeas,isCopy,SHEETS,judgeSyllables,TOPICS,NONE,parseGaps,prepName,isPrep,quizCard,drillCard,SIGNS,MIXED,mixedCard,GUIDES,ORDINALS,COUNT,SETS,said,judgeSounds}')();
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
assert.equal(TOPICS.length,5);
const seen=new Set;
for(const t of TOPICS){
  assert.deepEqual([t.quiz.length,t.texts.length,t.drill.length],[3,3,3]);
  for(const r of t.rules)assert(/^[a-z /]+: ./.test(r[0])&&r.length>2&&r.slice(1).every(u=>u.split(' → ').length===2),r[0]);
  for(const [kind,make] of [['quiz',quizCard],['drill',drillCard]])for(const set of t[kind]){
    assert.equal(set.length,kind==='quiz'?10:t===TOPICS[4]?10:12,t.nav+kind);
    for(const l of set){
      const c=make(l,t),right=c.choices.filter(c.check);
      assert(parseGaps(l).length===3&&right.length===c.ans.split('|').length&&right.length<c.choices.length&&c.sentence.split('_').length===2,l);
      assert(kind==='drill'||c.note?.endsWith('.')||c.note?.endsWith('...'),l);
      assert(!seen.has(t.nav+c.sentence),l);seen.add(t.nav+c.sentence);
    }
    // every preposition of the topic is practised in every multiple-choice set
    if(kind==='quiz')for(const x of t.choices)assert(set.some(l=>make(l,t).check(x)),t.nav+x);
  }
  for(const [title,text] of t.texts){
    const gaps=parseGaps(text).filter((_,i)=>i%2);
    assert.equal(gaps.length,10,title);assert(gaps.every(g=>t.choices.includes(prepName(g))),title);
  }
}
// Mixed punctuation practice: every sign of the tables appears, and common marks appear more often.
const signs=SIGNS.flatMap(t=>t.rows),times=Object.fromEntries(signs.map(s=>[s.sign,0])),asked=new Set;
assert.deepEqual(SIGNS.map(t=>t.rows.length),[12,12,11,12]);
assert.equal(MIXED.length,10);
for(const page of MIXED){
  assert.equal(page.length,10);assert(page.some(l=>l[0]==='>')&&page.some(l=>l[0]!=='>'));
  for(const l of page){
    const c=mixedCard(l),r=signs.find(s=>s.sign===c.key);
    assert(r&&!asked.has(l),l);asked.add(l);times[c.key]++;
    if(c.big)assert(r.names.every(n=>c.check(n)&&c.check('a '+n.toUpperCase()))&&!c.check('mark')&&c.example&&!/~/.test(c.answer),l);
    else assert(c.choices.length===3&&new Set(c.choices).size===3&&c.choices.filter(c.check).length===1&&c.sentence.split('_').length===c.m.length+1,l);
  }
}
const order='. , “” ’ - ? : ! ; ()'.split(' ').map(k=>times[k]);
assert(order.every((n,i)=>!i||n<=order[i-1])&&Object.values(times).every(n=>n>0)&&times['()']>times['§'],JSON.stringify(times));
// Explanation pages: every line has a use and an example, and every source number exists.
assert.equal(ORDINALS.length,COUNT.length);
for(const [k,g] of Object.entries(GUIDES)){
  for(const r of g.rules){
    assert(/: ./.test(r[0])&&r.length>2&&r.at(-1).startsWith('^ ')&&r.slice(1,-1).every(u=>u.split(' → ').length===2),k+r[0]);
    if(r.at(-1)!=='^ -')for(const n of r.at(-1).slice(2).split(' '))assert(g.sources[n-1],k+r[0]);
  }
  for(const [title,cols,rows] of g.tables)assert(rows.length&&rows.every(r=>r.length===cols.length&&r.every(Boolean)),title);
  for(const s of g.sources)assert(s[1].startsWith('https://'),s[0]);
}
// Semi-vowels can be in the nucleus, but only in a diphthong.
for(const k of ['syllables-rules','weight-rules'])assert(/^yes, but only together with a vowel/.test(GUIDES[k].tables[0][2][1][2]),k);
// The five topics with three exercise pages each.
assert.equal(Object.keys(SETS).length,29);
for(const [k,s] of Object.entries(SETS)){
  assert.equal(s.items.length,10,k);assert(GUIDES[k.split('-')[0]+'-rules']||GUIDES[k.slice(0,-2)].sub,k);
  assert.equal(new Set(s.items.map(e=>e.ask)).size,10,k);
  for(const e of s.items){
    if(e.sounds){const ok=e.sounds.map(x=>x.right);assert(judgeSounds(ok,e.sounds)===''&&judgeSounds(ok.slice(1),e.sounds)&&e.note&&e.sounds.every((x,n)=>new Set(x.options).size===3&&x.options.filter(o=>!judgeSounds(ok.with(n,o),e.sounds)).length===1),e.ask)}
    else if(e.choices)assert(e.choices.filter(e.check).length===1&&new Set(e.choices).size===e.choices.length&&e.note,e.ask);
    else assert(s.hint&&e.answer.split(' / ').every(a=>e.check(a)&&e.check(a.toUpperCase()+'.'))&&!e.check('')&&!e.check(e.ask),e.ask);
  }
}
// The word-to-IPA pages do not repeat words of the IPA-to-word page or of each other.
const used=['phonetics-2','phonetics-4','phonetics-5'].flatMap(k=>SETS[k].items.flatMap(e=>k==='phonetics-2'?e.answer.split(' / '):e.ask));
assert.equal(new Set(used).size,used.length);
const ask=(k,n)=>SETS[k].items[n-1].check;
for(const [k,n,v] of [['time-1-1',3,'a quarter past ten'],['time-1-1',5,'ten minutes after six'],['time-1-1',1,'three oclock'],['time-1-1',4,'a quarter till nine'],['time-2-1',7,'two thousand twenty-six'],['time-2-1',8,'the 4th of July'.replace('4th','fourth')],['math-1',1,'One plus one is two'],['math-1',4,'twelve divided by two is equal to six'],['math-1',5,"two plus two isn't equal to five"],['math-1',5,'two plus two doesn’t equal five'],['math-1',3,'two multiplied by three is six'],['math-2',1,'a half'],['math-2',10,'twenty five per cent'],['connected-3',7,'What is it?'],['time-3-3',5,"He won't be late."],['time-3-3',6,'are you going to travel in July?'],['time-5-3',6,'the thirty first of october'],['time-2-2',4,'Saturday and Sunday']])assert(ask(k,n)(v),v);
for(const [k,n,v] of [['time-1-1',4,'quarter to eight'],['time-1-1',5,'six past ten'],['time-1-1',3,'10:15'],['math-1',5,'two plus two equals five'],['math-1',6,'three is greater than seven'],['math-2',8,'nine point eighteen'],['math-2',1,'one second'],['time-2-1',2,'twelveth'],['time-3-3',8,'the train leave at six'],['time-3-3',5,'he will be late']])assert(!ask(k,n)(v),v);
console.log('ok');
