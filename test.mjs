// Run: node test.mjs
// It runs before every push (.githooks/pre-push) and on GitHub after every push (.github/workflows/test.yml).
// After an intended change to the content: node test.mjs --update, then read the changes of snapshot.txt with git diff.
import assert from 'node:assert';
import {readFileSync,writeFileSync,existsSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
const html=readFileSync(new URL('index.html',import.meta.url),'utf8');
const src=html.match(/\/\/ --- logic[^\n]*\n([\s\S]*?)\/\/ --- end logic/)[1];
const {words,isWords,isName,CLIPS,STORY,hasIdeas,isCopy,SHEETS,judgeSyllables,TOPICS,NONE,parseGaps,prepName,isPrep,quizCard,drillCard,SIGNS,MIXED,mixedCard,GUIDES,ORDINALS,COUNT,SETS,heard,said,judgeSounds,WORD_INFO,wordInfo}=new Function(src+'return {words,isWords,isName,CLIPS,STORY,hasIdeas,isCopy,SHEETS,judgeSyllables,TOPICS,NONE,parseGaps,prepName,isPrep,quizCard,drillCard,SIGNS,MIXED,mixedCard,GUIDES,ORDINALS,COUNT,SETS,heard,said,judgeSounds,WORD_INFO,wordInfo}')();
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
// Punctuation page 1: every name in the answer shown is accepted.
const MARKS=new Function('return '+html.match(/const MARKS=(\[[\s\S]*?\]\]);/)[1])();
for(const [m,,names,shown=names[0]] of MARKS)assert(shown.replace(/ \(U.\)/g,'').split(', ').every(n=>isName(n,names)),m);
assert(['quotes','dash'].every(n=>MARKS.some(m=>m[3]?.includes(n)&&isName(n,m[2]))));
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
// The topics with three exercise pages for each subject.
assert.equal(Object.keys(SETS).length,131);
for(const [k,s] of Object.entries(SETS)){
  assert.equal(s.items.length,10,k);assert(GUIDES[k.split('-')[0]+'-rules']||GUIDES[k.replace(/-\d+$/,'')]?.sub||k.startsWith('listenpast-'),k);
  assert.equal(new Set(s.items.map(e=>e.ask)).size,10,k);
  for(const e of s.items){
    if(e.sounds){const ok=e.sounds.map(x=>x.right);assert(judgeSounds(ok,e.sounds)===''&&judgeSounds(ok.slice(1),e.sounds)&&e.note&&e.sounds.every((x,n)=>new Set(x.options).size===3&&x.options.filter(o=>!judgeSounds(ok.with(n,o),e.sounds)).length===1),e.ask)}
    else if(e.choices)assert(e.choices.filter(e.check).length===1&&new Set(e.choices).size===e.choices.length&&e.note,e.ask);
    else assert(s.hint&&e.answer.split(' / ').every(a=>e.check(a)&&e.check(a.toUpperCase()+'.'))&&!e.check('')&&!e.check(e.ask),e.ask);
  }
}
// The question pages: ten exercises for each topic, all nine question words on the pages for all of them, and typical answers.
for(const k of ['present-1','present-2','present-3','present-4','past-4','past-5','past-6','past-7'])assert.equal(Object.keys(SETS).filter(x=>x.startsWith(k+'-')).length,10,k);
const marked=Object.entries(SETS).filter(([k,s])=>s.kind==='ask');
assert.equal(new Set(marked.flatMap(([,s])=>s.items.map(e=>e.ask.replace(/ \([a-z ]+\)$/,'')))).size,marked.length*10);
for(const [k,s] of marked)if(/^(present-4|past-7)-/.test(k))for(const e of s.items)assert(/\*.+\*/.test(e.ask)&&/ \((what|which|who|with whom|whose|where|when|why|how)( [a-z]+)*\)$/.test(e.ask)===(k.split('-')[2]<6),k+e.ask);
for(const k of ['present-2','past-5'])for(let n=4;n<11;n++){
  const all=SETS[`${k}-${n}`].items.map(e=>(n<7?e.ask.replace('_',e.answer):e.answer).toLowerCase()).join(' ');
  for(const w of 'what which who whom whose where when why how'.split(' '))assert(new RegExp(`\\b${w}\\b`).test(all),`${k}-${n} ${w}`);
}
for(const [k,n,v] of [['present-1-5',2,'What’s your favorite color?'],['present-1-9',6,'whom do you love'],['present-2-10',4,'Who does he talk to every day?'],['past-4-9',5,'who did you see at the party']])assert(SETS[k].items[n-1].check(v),k+v);
for(const [k,n,v] of [['present-1-9',3,'Where they live?'],['present-1-9',10,'How does she makes the soup'],['past-4-7',3,'Did your sister bought a new computer'],['present-2-6',7,'who’s'],['present-4-10',1,'Whom drives the children to school?']])assert(!SETS[k].items[n-1].check(v),k+v);
// Weight practice: the answer agrees with the sounds, every page has the three answers, and no word comes back.
const weights=Array.from({length:10},(_,i)=>SETS['weight-'+(i+4)]),weighed=[...SETS['weight-2'].items,...weights.flatMap(s=>s.items)];
assert.equal(new Set(weighed.map(heard)).size,110);
for(const s of weights)assert(s.choices.every(c=>s.items.filter(e=>e.answer===c).length>2),s.nav);
for(const {ask,answer,note} of weighed){
  const [,vowel,coda]=ask.match(/\/[^æɛɪʊʌəaeoɔiu]*(aɪ|aʊ|ɔɪ|eɪ|oʊ|[ɔiu]ː|[æɛɪʊʌə])(.*)\/$/);
  assert.equal(answer,['light','heavy','super-heavy'][vowel.length-1+(coda.match(/tʃ|dʒ|./g)||[]).length],ask);
  // A nasal after the vowel is in the nucleus, not in the coda.
  if(/^[mnŋ]/.test(coda))assert(note.includes(`The nucleus is /${vowel+coda[0]}/.`)&&!/The coda is \/[mnŋ]/.test(note),ask);
}
// The word-to-IPA pages do not repeat words of the IPA-to-word page or of each other.
const used=['phonetics-2','phonetics-4','phonetics-5'].flatMap(k=>SETS[k].items.flatMap(e=>k==='phonetics-2'?e.answer.split(' / '):e.ask));
assert.equal(new Set(used).size,used.length);
const ask=(k,n)=>SETS[k].items[n-1].check;
for(const [k,n,v] of [['time-1-1',3,'a quarter past ten'],['time-1-1',5,'ten minutes after six'],['time-1-1',1,'three oclock'],['time-1-1',4,'a quarter till nine'],['time-2-1',7,'two thousand twenty-six'],['time-2-1',8,'the 4th of July'.replace('4th','fourth')],['math-1',1,'One plus one is two'],['math-1',4,'twelve divided by two is equal to six'],['math-1',5,"two plus two isn't equal to five"],['math-1',5,'two plus two doesn’t equal five'],['math-1',3,'two multiplied by three is six'],['math-2',1,'a half'],['math-2',10,'twenty five per cent'],['connected-3',7,'What is it?'],['time-3-3',5,"He won't be late."],['time-3-3',6,'are you going to travel in July?'],['time-5-3',6,'the thirty first of october'],['time-2-2',4,'Saturday and Sunday']])assert(ask(k,n)(v),v);
for(const [k,n,v] of [['time-1-1',4,'quarter to eight'],['time-1-1',5,'six past ten'],['time-1-1',3,'10:15'],['math-1',5,'two plus two equals five'],['math-1',6,'three is greater than seven'],['math-2',8,'nine point eighteen'],['math-2',1,'one second'],['time-2-1',2,'twelveth'],['time-3-3',8,'the train leave at six'],['time-3-3',5,'he will be late']])assert(!ask(k,n)(v),v);
// In grammar and dictation, small words and apostrophes count, but the type of apostrophe and the final mark do not.
for(const [k,n,v] of [['past-1-3',2,"we weren't late for class"],['past-1-3',3,'Were you at home last night?'],['past-3-3',3,'They didn`t come to class.'],['listenpast-3',3,'where did you go last night']])assert(ask(k,n)(v),v);
for(const [k,n,v] of [['past-3-2',4,'we’re'],['past-1-3',2,'We werent late for class'],['past-3-3',1,'Did you see game'],['past-3-3',3,"They didn't came to class"],['listenpast-2',10,'one'],['listenpast-3',1,'The store is closed on Sunday']])assert(!ask(k,n)(v),v);
assert(['past1','past2','past3'].every(k=>CLIPS[k].length===10&&CLIPS[k].every(c=>/^[A-Z][^_]+[.?]$/.test(c.text))));
// The irregular verb tables are in order, have no repeated verbs, and agree with the short table and the exercises.
const verbs=GUIDES['past-2'].tables.slice(1).flatMap(t=>t[2]),past=Object.fromEntries(verbs);
assert.equal(verbs.length,167);assert.deepEqual(verbs.map(v=>v[0]),[...new Set(verbs.map(v=>v[0]))].sort());
for(const [b,p] of GUIDES['past-2'].tables[0][2])assert.equal(past[b],p,b);
for(const e of SETS['past-2-2'].items)assert.equal(past[e.ask.match(/\((.+)\)/)[1]],e.answer,e.ask);

// Every word of the syllabification lists has a complete information pop-up, and nothing else is in the list.
const listed=new Set(SHEETS.flatMap(s=>s.words.map(a=>a[0].p.join(''))));
assert.deepEqual(Object.keys(WORD_INFO).sort(),[...listed].sort());
for(const [w,x] of Object.entries(WORD_INFO))assert(x.meaning&&x.picture.length<12&&x.similar.every(y=>/^[^*=]+\*?$/.test(y))&&!/undefined|[|=*→]/.test(wordInfo(w).replace(/<[^>]*>/g,'')),w);

// Draws the real pages with a minimal document. Every page must open from the menu, and every link and recording must exist.
const script=html.match(/<script>\n([\s\S]*?)<\/script>/)[1];
const site=saved=>{
  const el={'#main':{},'#nav':{},'#sheet':{},'#print-note':{},'#info':{close(){},showModal(){}}},location={hash:''},on={};
  for(const e of Object.values(el))e.addEventListener=(k,f)=>e['on'+k]=f;
  const document={documentElement:{classList:{add(){},remove(){},contains(){}}},querySelector:s=>el[s]||null,querySelectorAll:()=>[],addEventListener(){}};
  new Function('document','location','localStorage','window','addEventListener','scrollTo',script)(document,location,{getItem:()=>JSON.stringify(saved),setItem(){}},{print(){}},(k,f)=>on[k]=f,()=>{});
  return k=>{
    location.hash='#'+k;on.hashchange();
    const b={dataset:{print:'1'},closest:()=>b};
    return {nav:el['#nav'].innerHTML,main:el['#main'].innerHTML,print:()=>{el['#sheet'].innerHTML='';el['#main'].onclick({target:b});return el['#sheet'].innerHTML}};
  };
};
const text=h=>h.replace(/<(?!\/?(?:strong|b|mark|span|a|small)\b)[^>]*>/g,'\n').replace(/<[^>]*>/g,' ').replace(/&#(\d+);/g,(_,n)=>String.fromCharCode(n)).split('\n').map(l=>l.replace(/\s+/g,' ').trim()).filter(Boolean);
const list=(s,re)=>[...s.matchAll(re)].map(m=>m[1]);
const pages=new Set(['home']),now=new Map;
const blank=site({}),homeText=blank('home').main;
for(const k of pages){
  const {nav,main}=blank(k);
  assert(k==='home'||main!==homeText,`The link #${k} does not open a page.`);
  assert(!/undefined|NaN|\[object/.test(nav+main),k);
  for(const to of list(nav+main,/href="#([^"]*)"/g))pages.add(to);
  for(const w of list(main,/data-word="([^"]*)"/g))assert(existsSync(new URL(`audio/us/${w}.wav`,import.meta.url))&&existsSync(new URL(`audio/gb/${w}.wav`,import.meta.url)),`${k}: no recording of ${w}`);
}
// Every word on these pages has a US and a UK button.
for(const k of ['phonetics-2','phonetics-4','phonetics-5','weight-1','weight-2',...weights.map((_,i)=>'weight-'+(i+4))])for(const d of ['us','gb'])assert.equal(list(blank(k).main,new RegExp(`data-word="([^"]*)" data-dir="${d}"`,'g')).length,10,k);
// The text of every page, with all the answers shown. Some pages have three sets of exercises.
for(const n of [0,1,2]){
  const saved={fable:n};
  for(const k of pages)for(const x of ['quiz','text','drill'])if(k.endsWith('-'+x))saved[k]=n;
  const empty=site(saved),shown={...saved},all=()=>Object.fromEntries(Array.from({length:60},(_,i)=>[i,{s:'shown'}]));
  for(const k of pages){
    for(const g of list(empty(k).main,/<form class="card[^>]* data-g="([^"]*)"/g))shown[g]=all();
    if(k.endsWith('-text'))shown[k+n]=all();
  }
  shown['fable-'+n]=all();
  const full=site(shown);
  // The printed results: every exercise page has the button, and every question has an explanation.
  for(const k of pages){
    const {main,print}=full(k),cards=list(main,/<form class="card[^>]* data-g="([^"]*)"/g).length||list(main,/(<mark title)/g).length;
    assert.equal(/data-print/.test(main),cards>0,k);
    if(!cards)continue;
    assert.equal(empty(k).print(),'',`${k}: printed without answers`);
    const items=list(print(),/<li value(.*?)<\/li>/gs);
    assert.equal(items.length,cards,k);
    for(const x of items)assert(/Why: .{8}|Example answer: /.test(x)&&!/undefined|NaN|\[object/.test(x),k+x);
  }
  for(const k of pages)if(!n||/-(quiz|text|drill)$|^punctuation-3$/.test(k))now.set(n?`${k} (set ${n+1})`:k,text(full(k).main));
}
// Mistakes come first with every wrong answer, also after a correction. A question without an answer stays secret.
{
  const x=text(site({'numbers-1':{3:{s:'ok',v:'thirteen',w:['threeteen']},4:{s:'ok',v:'fifteen'},6:{s:'no',v:'thirty eigth',w:['thirty eigth']}}})('numbers-1').print()).join('\n');
  for(const w of ['1 at the first try','Mistakes to review (2)','threeteen','(correct after a mistake)','thirty eigth','Answer: thirty-eight','Not answered yet: 1, 2, 3, 6, 8, 9, 10.'])assert(x.includes(w),w+'\n'+x);
  assert(!/twenty|ninety-nine/.test(x)&&x.indexOf('threeteen')<x.indexOf('fifteen'),x);
  const y=text(site({sentences:{0:{s:'no',v:'comma',w:['comma']}}})('punctuation-2').print()).join('\n');
  assert(/Comma: separates.*[\s\S]*Why: Question mark: ends a question\./.test(y),y);
}
now.set('menu',text(blank('home').nav));
now.set('word information',Object.keys(WORD_INFO).flatMap(w=>text(wordInfo(w))));
now.set('recordings',['us','gb'].flatMap(d=>readdirSync(new URL(`audio/${d}/`,import.meta.url)).sort().map(f=>`${d}/${f} ${createHash('sha256').update(readFileSync(new URL(`audio/${d}/${f}`,import.meta.url))).digest('hex').slice(0,12)}`)));
const file=new URL('snapshot.txt',import.meta.url);
if(process.argv.includes('--update'))writeFileSync(file,[...now].map(([k,l])=>`## ${k}\n${l.join('\n')}\n`).join('\n'));
const before=new Map(readFileSync(file,'utf8').trim().split(/\n*^## /m).filter(Boolean).map(s=>{const [k,...l]=s.split('\n');return [k,l.filter(Boolean)]}));
const changes=[...new Set([...before.keys(),...now.keys()])].flatMap(k=>{
  const a=before.get(k)||[],b=now.get(k)||[];
  if(a.join('\n')===b.join('\n'))return [];
  const d=[...a.filter(l=>!b.includes(l)).map(l=>'  was: '+l),...b.filter(l=>!a.includes(l)).map(l=>'  now: '+l)];
  return [`${k}${now.has(k)?'':' (this page is gone)'}`,...(d.length?d:['  the order or the number of lines is different'])];
});
if(changes.length){
  console.error(`The content is different from snapshot.txt:\n${changes.slice(0,40).join('\n')}${changes.length>40?`\n  and ${changes.length-40} more lines`:''}\nIf you wanted this change, run: node test.mjs --update`);
  process.exit(1);
}
console.log(`ok: ${pages.size} pages`);
