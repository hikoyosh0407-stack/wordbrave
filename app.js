'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rnd=n=>Math.floor(Math.random()*n),shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const app=$('#app');
const today=()=>{const d=new Date();return Math.floor((d-d.getTimezoneOffset()*6e4)/864e5)};

/* ---------- 保存 ---------- */
const DEF={st:{},hero:'brave',hero2:'knight',ph:{},stage:1,days:{},first:{n:0,ok:0},set:{snd:1,think:1.2,max:0,hand:1}};
const D0={rv:0,vs:0,rw:0,pf:0,gp:0,ls:0,bw:0,cb:0,tw:0};
// 保存データの形をそろえる。なかま機能より前のデータは、もう倒したてきを仲間に入れて引きつぐ
function norm(x){
  const s={...JSON.parse(JSON.stringify(DEF)),...x,set:{...DEF.set,...(x.set||{})},cnt:{...D0,...(x.cnt||{})},pal:x.pal||'',mon:x.mon||{},dt:{...(x.dt||{})},ru:{...(x.ru||{})},spr:{...(x.spr||{})},eq:x.eq||''};
  // 2026-12-18 せいれい：はじめの1体（ほのお）は さいしょから いる
  if(!s.spr.fire)s.spr.fire={xp:0,d:today()};if(!s.eq)s.eq='fire';
  // 2026-12-15 親の決定で1日の上限をなくす（前の既定6回のままの端末も一度だけ「なし」にする。あとで変えるのは自由）
  if(!x.m1){s.set.max=0;s.m1=1}
  if(!x.mon)for(let n=1;n<s.stage;n++){const f=n%5===0?BOSSES[(n/5-1)%BOSSES.length]:FOES[(n-1-Math.floor(n/5))%FOES.length],m=MON.find(m=>m.n===f.n);if(m&&!s.mon[m.id])s.mon[m.id]={d:0,w:[],g:1}}
  return s;
}
let S=norm({});
try{S=norm(JSON.parse(localStorage.getItem('wb-save')||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem('wb-save',JSON.stringify(S))}catch(e){toast('保存できませんでした')}};
const D=window.WORDS;
const day=()=>S.days[today()]||(S.days[today()]={b:0,ok:0,ng:0});
const stat=w=>S.st[w]||{b:-1,r:0,x:0,d:0};
const GAP=[0,1,3,7,14,30];
function mark(w,ok,rev){
  const s=S.st[w.w]||(S.st[w.w]={b:0,r:0,x:0,d:0}),t=today(),n=s.r+s.x===0;
  if(n&&!rev){S.first.n++;if(ok)S.first.ok++}
  if(ok){s.r++;if(rev){s.b=Math.max(s.b,1);s.d=t+1}else{if(s.d<=t||n)s.b=Math.min(5,s.b+1);s.d=Math.max(s.d,t+GAP[s.b])}day().ok++}
  else{s.x++;s.b=0;s.d=t;s.m=t;day().ng++}
}
const weak=()=>D.words.filter(w=>{const s=S.st[w.w];return s&&s.x>0&&s.b<2}).sort((a,b)=>(stat(b.w).m||0)-(stat(a.w).m||0)||stat(b.w).x-stat(a.w).x);

/* ---------- 音 ---------- */
let AC;
function beep(seq){if(!S.set.snd)return;try{AC=AC||new(window.AudioContext||webkitAudioContext)();if(AC.state==='suspended')AC.resume();let t=AC.currentTime;
  for(const[f,d,ty]of seq){const o=AC.createOscillator(),g=AC.createGain();o.type=ty||'square';o.frequency.value=f;g.gain.setValueAtTime(.06,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d);t+=d*.75}}catch(e){}}
const SE={ok:()=>beep([[660,.07],[990,.12]]),big:()=>beep([[520,.06],[780,.06],[1170,.2]]),ng:()=>beep([[190,.12,'sawtooth'],[130,.2,'sawtooth']]),win:()=>beep([[523,.12],[659,.12],[784,.12],[1046,.35]]),lose:()=>beep([[392,.18],[330,.18],[262,.4]]),tap:()=>beep([[440,.04]]),join:()=>beep([[523,.09],[523,.09],[784,.14],[698,.09],[1046,.4]])};
let voice;const pick=()=>{const v=speechSynthesis.getVoices().filter(v=>/^en[-_]US/i.test(v.lang));voice=v.find(x=>/Samantha|Ava|Allison|Google US/i.test(x.name))||v[0]};
if('speechSynthesis'in window){pick();speechSynthesis.onvoiceschanged=pick}
function say(t,force){if(!('speechSynthesis'in window)||(!S.set.snd&&!force))return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t.replace(/[～~]/g,' ').replace(/人/g,'someone').replace(/（.*?）/g,''));u.lang='en-US';if(voice)u.voice=voice;u.rate=.92;speechSynthesis.speak(u)}catch(e){}}

/* ---------- 出題 ---------- */
const kj=s=>(s.match(/[一-龥々]{2}/g)||[]);
function clash(a,b){
  if(a.w===b.w||a.b===b.b)return true;
  for(const x of a.s)for(const y of b.s)if(x===y||(x.length>1&&y.includes(x))||(y.length>1&&x.includes(y))||kj(x).some(k=>y.includes(k)))return true;
  return false;
}
const show=w=>w.w.replace(/（.*?）/g,'');
function wrongs(w,en){
  const out=[],pool=shuf(D.words),near=en?pool.filter(x=>x.w[0].toLowerCase()===w.w[0].toLowerCase()).slice(0,40):[];
  for(const cond of[x=>x.c===w.c,x=>(x.c==='熟')===(w.c==='熟'),()=>true])
    for(const x of[...(out.length<2?near:[]),...pool]){if(out.length>=3)return out;if(cond(x)&&!clash(w,x)&&!out.some(o=>clash(o,x)))out.push(x)}
  return out;
}
function makeQ(w,rev,noAudio,ts){
  const b=stat(w.w).b;let t='en';
  if(rev)t='en';else if(b===1)t=Math.random()<.5?'en':'ja';else if(b===2)t=w.p?'gap':'ja';else if(b>2)t=['listen','gap','ja'][rnd(3)];
  // ことばの塔：階のテーマの出し方にする（はじめて見る語は、いみから）
  if(!rev&&ts)t=b<0&&ts.includes('en')?'en':ts[rnd(ts.length)];
  if(t==='gap'&&!w.p)t='ja';if(t==='listen'&&(noAudio||!('speechSynthesis'in window)||!S.set.snd))t='ja';
  const en=t==='ja'||t==='gap';
  return{w,t,rev,en,ch:shuf([w,...wrongs(w,en)]),lim:{en:9,ja:11,gap:16,listen:11}[t]};
}
function qHtml(q,open){
  const w=q.w,K={en:'いみは？',ja:'英語では？',gap:'（　）に入るのは？',listen:'聞いて、いみは？'}[q.t];
  let h=`<div class="k">${q.rev?'🔥 リベンジ！　':''}${K}</div>`;
  if(q.t==='en')h+=`<div class="w en ${show(w).length>16?'s':''}">${esc(show(w))}</div>`;
  if(q.t==='ja')h+=`<div class="w ${w.b.length>9?'s':''}">${esc(w.b)}</div>`;
  if(q.t==='gap')h+=`<div class="w s en">${esc(w.e.slice(0,w.p[0]))}<span class="gap">${open?esc(w.e.slice(...w.p)):'&nbsp;'}</span>${esc(w.e.slice(w.p[1]))}</div><div class="jj">${esc(w.j)}</div>`;
  if(q.t==='listen')h+=open?`<div class="w en">${esc(show(w))}</div>`:`<button class="spk" data-spk aria-label="もう一度聞く">🔊</button>`;
  return h;
}
const chHtml=q=>q.ch.map((x,i)=>`<button data-i="${i}" class="${q.en?'en':''}">${esc(q.en?show(x).replace(/\s*[～~]$/,''):x.b)}</button>`).join('');
function build(n){
  const t=today(),W=shuf(D.words),s=w=>S.st[w.w];
  const wk=weak().filter(w=>stat(w.w).d<=t),due=W.filter(w=>s(w)&&s(w).d<=t&&!wk.includes(w)).sort((a,b)=>stat(a.w).d-stat(b.w).d);
  const fresh=shuf(D.words.filter(w=>!s(w)).slice(0,20));
  const pw=new Set((S.mon[S.pal]||{w:[]}).w),pd=due.filter(w=>pw.has(w.w)).slice(0,4);
  const out=[...wk.slice(0,4),...pd,...due.filter(w=>!pd.includes(w)).slice(0,3)].slice(0,n);
  for(const w of[...fresh,...due,...wk,...W])if(out.length<n&&!out.includes(w))out.push(w);
  return shuf(out);
}

/* ---------- 共通 ---------- */
let TM=[];const hush=()=>{tell.id++;if('speechSynthesis'in window)speechSynthesis.cancel()};const later=(f,ms)=>{const i=setTimeout(f,ms);TM.push(i);return i},stop=()=>{TM.forEach(clearTimeout);TM=[]};
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),2600)}
const heroOf=(p)=>{const id=p===2?S.hero2:S.hero;return id==='photo'&&S.ph[p]?{img:S.ph[p],body:HEROES[p===2?'knight':'brave'],n:'しゃしん'}:HEROES[id]||HEROES.brave};

/* ---------- なかま ---------- */
// つぎのてき＝まだ仲間でない番号の小さいもの。全部そろったら、★の少ないものとまた会う
const LAP=ALL.filter(m=>m.v<3);
function nextFoe(){const f=LAP.find(m=>!S.mon[m.key]);if(f)return f;const lo=Math.min(...LAP.map(m=>S.mon[m.key].g)),l=LAP.filter(m=>S.mon[m.key].g===lo);return l[S.stage%l.length]}
const owned=()=>ALL.filter(m=>S.mon[m.key]).length;
const sums=()=>({...S.cnt,dt:Object.keys(S.dt).length,ru:Object.keys(S.ru).length,days:Object.values(S.days).filter(d=>d.b>0).length,ok:D.words.filter(w=>stat(w.w).b>=3).length});
// ★2＝持っていることばの半分が2回つづけて正解（日をあけて）／★3＝8割を「おぼえた」。一度ついた★はへらない
function starOf(m){const n=m.w.length,c=k=>m.w.filter(w=>stat(w).b>=k).length;return!n?1:c(3)>=Math.ceil(n*.8)?3:c(2)>=Math.ceil(n*.5)?2:1}
const stars=g=>`<span class="stars" role="img" aria-label="ほし${g}つ">${'★'.repeat(g)}<i>${'★'.repeat(3-g)}</i></span>`;
// バトルのあとに1回よぶ。仲間入りと成長をまとめて返す
function party(foe,log){
  const ws=log.map(g=>g.w.w),news=[],up=[];
  const join=m=>{if(S.mon[m.key])return;S.mon[m.key]={d:today(),w:ws,g:1};news.push(m.key);if(!S.pal)S.pal=m.key};
  if(foe)join(foe);const x=sums();SECRET.forEach(m=>{if(m.c(x)>=m.g)join(monOf(m.id))});
  const p=S.mon[S.pal];if(p&&!p.w.length)p.w=ws;
  for(const k in S.mon){const m=S.mon[k],g=starOf(m);if(g>m.g){m.g=g;if(!news.includes(k))up.push(k)}}
  return{news,up};
}
/* ---------- せいれい ---------- */
const spOf=id=>SPIRITS.find(s=>s.id===id);
const spLook=id=>{const s=spOf(id),o=S.spr[id];return o&&spLv(o.xp)>=5?goldSp(s):s};
const spAmt=id=>{const s=spOf(id),o=S.spr[id];return s.v*spLv(o?o.xp:0)};
const spFx=id=>FXT[spOf(id).fx](spOf(id),spAmt(id));
// 条件の数。l＝種類ごとの「2回思い出せた」語の数
function spx(){const l={};D.words.forEach(w=>{if(stat(w.w).b>=2)l[w.c]=(l[w.c]||0)+1});
  return{...S.cnt,dt:Object.keys(S.dt).length,ru:Object.keys(S.ru).length,sn:LAP.filter(m=>m.area===5&&S.mon[m.key]).length,cn:LAP.filter(m=>m.area===6&&S.mon[m.key]).length,l:new Proxy(l,{get:(t,k)=>t[k]||0}),days:Object.values(S.days).filter(d=>d.b>0).length,ok:D.words.filter(w=>stat(w.w).b>=3).length,
    sp:Object.keys(S.spr).length,gd:Object.keys(S.spr).filter(k=>spLv(S.spr[k].xp)>=5).length}}
// 条件をみたした せいれいは、1回のバトルで1体ずつ 出てくる（まとめて出ないように）
function spGet(){const x=spx(),s=SPIRITS.find(s=>!S.spr[s.id]&&s.need(x)>=s.g);if(!s)return null;S.spr[s.id]={xp:0,d:today()};return s.id}
const rar=s=>`<span class="rar" style="background:${RARE[s.r][1]}">${RARE[s.r][0]}</span>`;
const xpBar=o=>{const n=spLv(o.xp);if(n>=5)return'<div class="xp gold"><i style="width:100%"></i></div><div class="sub">マスター！</div>';const a=SPXP[n-1],b=SPXP[n];return`<div class="xp"><i style="width:${(o.xp-a)/(b-a)*100}%"></i></div><div class="sub">つぎの Lvまで ${b-o.xp}</div>`};
const left=()=>D.exam?Math.round((new Date(D.exam+'T00:00')-new Date(new Date().toDateString()))/864e5):null;
const unlock=()=>{beep([[1,.01]]);if('speechSynthesis'in window&&!unlock.d){unlock.d=1;try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u)}catch(e){}}};

/* ---------- ホーム ---------- */
function home(){
  stop();hush();const d=S.days[today()]||{b:0},l=left(),wk=weak().length,lock=S.set.max&&d.b>=S.set.max,f=nextFoe(),pal=monOf(S.pal);
  app.innerHTML=`<div class="top"><div class="day">きょう ${[0,1,2].map(i=>`<span class="dot ${d.b>i?'on':''}"></span>`).join('')}</div>
   ${l!=null&&l>=0?`<div class="day">本番まで ${l}日</div>`:''}</div>
  <h1>ワードブレイブ</h1><div class="sub">${esc(D.title)}（${D.words.length}語）</div>
  ${S.nw===22?'':`<div class="join nw" id="nw"><b>アップデート！</b><div>いいかえの いせき・おかしのくに<br>たんてい じけん9〜16・せいれい 4体</div><button class="btn c" id="nwx">とじる</button></div>`}
  <div class="scene" id="sc"></div>
  <div class="stack">
   <button class="btn main" id="go" ${lock?'disabled':''}><span>たたかう<small>${lock?'きょうはここまで。つづきは明日':`No.${f.no} ${f.n}${f.boss?'（ボス）':''}${S.mon[f.key]?'':'を なかまにする'}`}</small></span></button>
   <div class="row"><button class="btn" id="tw" ${lock?'disabled':''}><span>ことばの塔<small>つぎは ${S.cnt.tw+1}階</small></span></button>
   <button class="btn" id="dt" ${lock?'disabled':''}><span>たんてい<small>じけん ${Object.keys(S.dt).length} / ${CASES.length}</small></span></button></div>
   <button class="btn" id="ru" ${lock?'disabled':''}><span>いいかえの いせき<small>とびら ${Object.keys(S.ru).length} / ${RUINS.length}</small></span></button>
   <button class="btn" id="vs2"><span>2人でたいせん<small>1台を机において、むかいあって早おし</small></span></button>
   <div class="row"><button class="btn" id="mon"><span>なかま<small>${owned()} / ${ALL.length}</small></span></button>
   <button class="btn" id="spb"><span>せいれい<small>${Object.keys(S.spr).length} / ${SPIRITS.length}</small></span></button></div>
   <button class="btn" id="wk" ${wk<4||lock?'disabled':''}><span>リベンジ<small>${wk<4?'4語たまると開く':`まちがえた ${wk}語`}</small></span></button>
   <div class="row"><button class="btn c" id="ch">キャラ</button><button class="btn c" id="rec">きろく</button></div></div>`;
  const sc=$('#sc'),a=sprite(heroOf(1),84),b=sprite(f,f.boss?116:84);a.style.left=pal?'22%':'12%';b.style.right='9%';sc.append(a,b);if(pal){const c=sprite(pal,56);c.style.left='4%';sc.append(c)}
  if(S.eq){const e=sprite(spLook(S.eq),40);e.classList.add('spf');e.style.left=pal?'33%':'24%';sc.append(e)}
  $('#tw').onclick=()=>{unlock();tower()};$('#dt').onclick=()=>{unlock();detective()};$('#ru').onclick=()=>{unlock();ruins()};if($('#nwx'))$('#nwx').onclick=()=>{S.nw=22;save();SE.tap();$('#nw').remove()};$('#mon').onclick=()=>zukan(0);$('#spb').onclick=()=>seirei();
  $('#go').onclick=()=>{unlock();battle(build(10))};$('#vs2').onclick=()=>{unlock();vsMenu()};
  $('#wk').onclick=()=>{unlock();battle(shuf(weak().slice(0,10)),1)};$('#ch').onclick=()=>chars(1);$('#rec').onclick=record;
}

/* ---------- ひとりで ---------- */
function battle(words,revenge,tw){
  stop();const f=tw?tw.foe:revenge?{n:'まちがいの かげ',a:FOES[3].a,p:{v:'#8fa0b8',r:'#e4572e'}}:nextFoe(),pal=monOf(S.pal),max=Math.round((f.boss?155:Math.min(140,words.length*14))*(tw?Math.min(1.25,1+tw.fl*.01):1));
  const SP=S.eq&&S.spr[S.eq]?spOf(S.eq):null,AM=SP?spAmt(SP.id):0,lv0=SP?spLv(S.spr[SP.id].xp):0;
  const me={hp:100,sh:SP&&SP.fx==='shield'?AM:0},en={hp:max},log=new Map();let Qs=words.map(w=>({w})),n=0,combo=0,busy=false;
  app.innerHTML=`<div class="battle"><div class="top"><button class="link" id="quit">やめる</button><div class="day" id="cnt"></div></div>
   <div class="bars"><div class="bar"><b><span>${esc(heroOf(1).n)}</span><span id="h1"></span></b><div class="hp" id="b1"><i></i></div>${me.sh?'<div class="sh" id="s1"><i></i></div>':''}</div>
   <div class="bar r"><b><span>${esc(f.n)}</span><span id="h2"></span></b><div class="hp" id="b2"><i></i></div></div></div>
   <div class="arena ${tw?'tower':f.area===5?'snow':f.area===6?'candy':f.boss?'boss':''}" id="ar"><div class="fig l"></div><div class="fig r"></div></div>
   <div class="q" id="q"></div><div class="time"><i id="tm"></i></div><div class="ch" id="c"></div></div>`;
  const L=$('.fig.l'),Rr=$('.fig.r'),ar=$('#ar');L.append(sprite(heroOf(1),88));let P;if(pal){P=document.createElement('div');P.className='fig p';P.append(sprite(pal,56));ar.append(P);L.classList.add('two')}Rr.append(sprite(f,f.boss?124:88));let G;if(SP){G=document.createElement('div');G.className='fig s';G.append(sprite(spLook(SP.id),36));ar.append(G)}
  $('#quit').onclick=tw?tower:home;
  const bars=()=>{$('#h1').textContent=Math.max(0,me.hp);$('#h2').textContent=Math.max(0,en.hp);
    $('#b1 i').style.width=Math.max(0,me.hp)+'%';$('#b2 i').style.width=Math.max(0,en.hp/max*100)+'%';$('#b1').classList.toggle('low',me.hp<35);if($('#s1'))$('#s1 i').style.width=Math.max(0,me.sh/AM*100)+'%';$('#b2').classList.toggle('low',en.hp/max<.3)};
  const pop=(side,t,big)=>{const e=document.createElement('div');e.className='dmg'+(big?' big':'');e.textContent=t;e.style[side]='16%';ar.append(e);setTimeout(()=>e.remove(),800)};
  const anim=(e,c)=>{e.classList.remove(c);void e.offsetWidth;e.classList.add(c)};
  const cmb=()=>{$('.combo',ar)?.remove();if(combo>1){const e=document.createElement('div');e.className='combo';e.textContent=combo+'れんぞく';ar.append(e)}};
  bars();next();
  function next(){
    stop();if(me.hp<=0||en.hp<=0||!Qs.length)return end();
    const it=Qs.shift(),q=makeQ(it.w,it.rev,0,tw&&tw.th.t);n++;busy=false;
    $('#cnt').textContent=(tw?tw.fl+'階　':'')+`のこり ${Qs.length+1}問`;
    const qe=$('#q'),c=$('#c'),tm=$('#tm');qe.className='q'+(q.rev?' rev':'');qe.innerHTML=qHtml(q);tm.style.transition='none';tm.style.transform='scaleX(1)';
    if(q.t==='listen'){say(q.w.w,1);$('[data-spk]').onclick=()=>say(q.w.w,1)}
    c.innerHTML='<div class="think">こころの中で答えてから…</div>';
    later(()=>{c.innerHTML=chHtml(q);const t0=performance.now();requestAnimationFrame(()=>{tm.style.transition=`transform ${q.lim}s linear`;tm.style.transform='scaleX(0)'});
      $$('button',c).forEach(b=>b.onclick=()=>answer(q,+b.dataset.i,(performance.now()-t0)/1e3));later(()=>answer(q,-1,q.lim),q.lim*1e3)},(q.t==='gap'?S.set.think+1:S.set.think)*1e3);
  }
  function answer(q,i,sec){
    if(busy)return;busy=true;stop();const ok=i>=0&&q.ch[i]===q.w,tm=$('#tm');tm.style.transition='none';tm.style.transform=`scaleX(${Math.max(0,1-sec/q.lim)})`;
    mark(q.w,ok,q.rev);const g=log.get(q.w.w)||{w:q.w,miss:0};if(!ok)g.miss++;g.ok=ok;log.set(q.w.w,g);save();
    $$('#c button').forEach((b,k)=>{b.disabled=true;b.classList.add(q.ch[k]===q.w?'ok':k===i?'ng':'dim')});$('#q').innerHTML=qHtml(q,1);
    if(ok){combo++;S.cnt.cb=Math.max(S.cnt.cb,combo);if(!q.rev){if(q.t==='gap')S.cnt.gp++;if(q.t==='listen')S.cnt.ls++}
      const hit=SP&&(SP.c==='all'||SP.c===q.w.c||(SP.c==='gap'&&q.t==='gap')||(SP.c==='ja'&&q.t==='ja')||(SP.c==='listen'&&q.t==='listen')||(SP.c==='rev'&&q.rev)||(SP.c==='boss'&&f.boss)||(SP.c==='tower'&&tw));
      const bo=!SP?0:SP.fx==='dmg'&&hit?AM:SP.fx==='fast'&&sec<4?AM:0,cap=3+(SP&&SP.fx==='combo'?AM:0);
      if(SP){S.spr[SP.id].xp+=hit&&SP.c!=='all'?2:1;if(SP.fx==='heal'&&q.rev){me.hp=Math.min(100,me.hp+AM);pop('left','+'+AM)}if(SP.fx==='streak'&&combo%3===0){me.hp=Math.min(100,me.hp+AM);pop('left','+'+AM);anim(G,'spg')}if(bo||(SP.fx==='heal'&&q.rev)||(SP.fx==='combo'&&combo>4))anim(G,'spg')}
      const d=(12+(sec<4?2:0)+Math.min(combo-1,cap))*(q.rev?2:1)+(q.rev&&P?5:0)+bo;if(q.rev){S.cnt.rv++;save();if(P)anim(P,'hitL')}en.hp-=d;anim(L,'hitL');setTimeout(()=>anim(Rr,'hurt'),150);pop('right',d,q.rev);q.rev?SE.big():SE.ok();cmb();bars();
      if(q.t!=='listen')setTimeout(()=>say(q.w.w),180);later(next,1150)}
    else{combo=0;cmb();let d=Math.max(5,(f.boss?20:17)-(SP&&SP.fx==='guard'?AM:0));if(me.sh>0){const a=Math.min(me.sh,d);me.sh-=a;d-=a;if(G)anim(G,'spg')}me.hp-=d;anim(Rr,'hitR');setTimeout(()=>anim(L,'hurt'),150);pop('left',d||'ガード');SE.ng();bars();
      if(g.miss<3)Qs.splice(Math.min(2,Qs.length),0,{w:q.w,rev:1});
      later(()=>{const p=D.pics&&D.pics[q.w.w];$('#c').innerHTML=`<div class="ans" style="grid-column:1/-1">${ansHtml(q.w)}${p?picSvg(p):''}<button class="btn c" id="nx">声に出して、つぎへ</button></div>`;say(q.w.w);
        $('#nx').onclick=e=>{e.currentTarget.disabled=true;SE.tap();next()};$('#nx').scrollIntoView({block:'end',behavior:'smooth'})},750)}
  }
  function end(){
    stop();const win=en.hp<=0||(me.hp>0&&me.hp/100>=en.hp/max);(win?Rr:L).classList.add('ko');win?SE.win():SE.lose();
    const b=document.createElement('div');b.className='banner';b.textContent=win?'かち！':'まけ…';ar.append(b);
    const lg=[...log.values()];day().b++;if(win){if(revenge)S.cnt.rw++;else{if(tw)S.cnt.tw=Math.max(S.cnt.tw,tw.fl);else S.stage++;if(f.boss)S.cnt.bw++;if(lg.every(g=>!g.miss))S.cnt.pf++}}
    const nw=party(win&&!revenge&&!tw?f:null,lg);if(tw)nw.tw={fl:tw.fl,win};nw.sp=spGet();if(SP){const l=spLv(S.spr[SP.id].xp);if(l>lv0)nw.lv=[SP.id,l]}save();later(()=>result(lg,win,revenge,nw),1300);
  }
}
const ansHtml=w=>`<div class="pair"><span class="en">${esc(show(w))}</span>　${esc(w.b)}</div><div class="ex"><span class="en">${esc(w.e)}</span><br><span class="sub">${esc(w.j)}</span></div>`;
function picSvg(p){const C=['#e4572e','#2e86de','#27ae60','#f39c12','#555555'],fs=(t,m)=>Math.min(m,Math.floor(570/[...t].reduce((a,c)=>a+(c>'⺀'?1:.58),0)));
  return`<svg class="pic" viewBox="0 0 600 400" role="img" aria-label="${esc(p[0])}"><defs>${C.map(v=>`<marker id="ah_${v.slice(1)}" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3.2" markerHeight="3.2" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${v}"/></marker>`).join('')}</defs><rect width="600" height="400" fill="#fffdf6"/><rect width="600" height="52" fill="#ffe9a8"/><text x="300" y="27" font-size="${fs(p[0],26)}" font-weight="bold" fill="#5a3b00" text-anchor="middle" dominant-baseline="central">${esc(p[0])}</text>${p[2]}<rect y="350" width="600" height="50" fill="#e3f0ff"/><text x="300" y="375" font-size="${fs(p[1],24)}" font-weight="bold" fill="#123a66" text-anchor="middle" dominant-baseline="central">${esc(p[1])}</text></svg>`}
const itemHtml=(w,x)=>`<button class="item ${x?'x':''}" data-say="${esc(w.w)}"><span class="en">${esc(show(w))}</span>　<span class="m">${esc(w.b)}</span><div class="sub">${esc(w.e)}</div></button>`;
const bindSay=()=>$$('[data-say]').forEach(b=>b.onclick=()=>say(b.dataset.say,1));
function result(log,win,revenge,nw={news:[],up:[]}){
  const ng=log.filter(g=>g.miss),ok=log.filter(g=>!g.miss),b=day().b,lock=S.set.max&&b>=S.set.max;
  app.innerHTML=`<div class="top"><h2>${nw.tw?(win?`${nw.tw.fl}階 クリア！`:`${nw.tw.fl}階 もう少し！`):win?'かち！':'おしい！ もう一度いどめる'}</h2><div class="day">きょう ${b}回</div></div>
  ${nw.news.map(k=>{const m=monOf(k),a=m.v<3&&LAP.filter(x=>x.v===m.v&&x.area===m.area);return`<div class="join" data-join="${k}"><b>${esc(m.n)}が なかまに なった！</b><div class="sub"><span class="en">${esc(m.en)}</span>　${m.v<3?KINDS[m.v]:'まぼろし'} No.${m.no}（${owned()} / ${ALL.length}）</div>${a&&a.every(x=>S.mon[x.key])?`<div style="font-weight:700;margin-top:6px">${AREAS[m.area]}が ぜんぶ そろった！</div>`:''}<div class="row"><button class="btn c" data-take="${k}">${S.pal===k?'いっしょ！':'つれていく'}</button><button class="btn c" data-card="${k}">カードを見る</button></div></div>`}).join('')}
  ${nw.sp?`<div class="join sp" data-spn="${nw.sp}"><div class="chest">たからばこが ひらいた！</div><b>${esc(spOf(nw.sp).n)}が 出てきた！</b><div class="sub">${rar(spOf(nw.sp))}　${esc(spFx(nw.sp))}</div><div class="row"><button class="btn c" data-eq="${nw.sp}">${S.eq===nw.sp?'そうび中':'そうびする'}</button><button class="btn c" data-spc="${nw.sp}">くわしく</button></div></div>`:''}
  ${nw.lv?`<div class="grow" data-spl="${nw.lv[0]}"><span>${esc(spOf(nw.lv[0]).n)}が Lv${nw.lv[1]}に なった！${nw.lv[1]>=5?'　マスター！ きんいろに なった':''}<br><small>${esc(spFx(nw.lv[0]))}</small></span></div>`:''}
  ${nw.up.map(k=>`<div class="grow" data-grow="${k}"><span>${esc(monOf(k).n)}が そだった！<br>${stars(S.mon[k].g)}${S.mon[k].g===3?'　きんいろの カードに なった':''}</span></div>`).join('')}
  <div class="stat" style="margin-bottom:14px"><div><b>${ok.length}</b>一発で正解</div><div><b>${ng.filter(g=>g.ok).length}</b>リベンジ成功</div><div><b>${ng.filter(g=>!g.ok).length}</b>つぎにねらう</div></div>
  ${ng.length?`<h2 style="font-size:17px;margin-bottom:8px">まちがえた語（おすと声が出る）</h2><div class="list">${ng.map(g=>itemHtml(g.w,1)).join('')}</div>`:'<div class="ans">1つもまちがえなかった。</div>'}
  <div class="stack" style="margin:18px 0 20px">${b===3?'<div class="ans" style="background:#fff1c9">きょうのぶん、クリア。ここでやめてもいい。</div>':''}
  ${lock?'<div class="ans">きょうはここまで。つづきは明日。</div>':`<button class="btn main" id="ag"><span>${nw.tw?(win?`${nw.tw.fl+1}階へ のぼる`:'この階に もう一度'):win&&!revenge?'つぎのてきへ':'もう一度たたかう'}</span></button>`}<button class="btn c" id="hm">ホーム</button></div>
  ${ok.length?`<h2 style="font-size:17px;margin-bottom:8px">一発で正解した語</h2><div class="list">${ok.map(g=>itemHtml(g.w)).join('')}</div>`:''}`;
  $$('[data-join]').forEach(e=>e.prepend(sprite(monOf(e.dataset.join),112)));$$('[data-grow]').forEach(e=>e.prepend(sprite(monOf(e.dataset.grow),52)));$$('[data-spn]').forEach(e=>e.prepend(sprite(spLook(e.dataset.spn),96)));$$('[data-spl]').forEach(e=>e.prepend(sprite(spLook(e.dataset.spl),44)));
  $$('[data-eq]').forEach(b=>b.onclick=()=>{S.eq=b.dataset.eq;save();SE.tap();b.textContent='そうび中'});$$('[data-spc]').forEach(b=>b.onclick=()=>spCard(b.dataset.spc,()=>result(log,win,revenge,nw)));
  $$('[data-take]').forEach(b=>b.onclick=()=>{S.pal=b.dataset.take;save();SE.tap();$$('[data-take]').forEach(x=>x.textContent=x.dataset.take===S.pal?'いっしょ！':'つれていく')});
  $$('[data-card]').forEach(b=>b.onclick=()=>card(b.dataset.card,()=>result(log,win,revenge,nw)));
  if((nw.news.length||nw.sp)&&result.seen!==nw)later(()=>{SE.join();later(()=>say(nw.news.length?monOf(nw.news[0]).en:spOf(nw.sp).en),700)},800);result.seen=nw;
  scrollTo(0,0);bindSay();$('#hm').onclick=home;if($('#ag'))$('#ag').onclick=()=>nw.tw?climb(nw.tw.fl+(nw.tw.win?1:0)):battle(build(10));
}

/* ---------- ことばの塔（2026-12-19） ---------- */
// 5階ごとに テーマがひとまわり。出し方を階で決めて、本番で弱いところ（熟語・聞く・穴うめ）を まんべんなく通る
const THEME=[{n:'じゅくごの階',s:'2語・3語の 組み合わせ',f:w=>w.c==='熟',t:['en','ja','gap']},{n:'耳の階',s:'聞いて いみを えらぶ',f:()=>true,t:['listen']},{n:'うごきの階',s:'動きのことば（動詞）',f:w=>w.c==='動',t:['en','ja','gap']},{n:'穴うめの階',s:'大問1と 同じ形',f:w=>!!w.p,t:['gap']},{n:'ボスの階',s:'いろいろ まざる 10問',f:()=>true,t:['ja','gap','listen'],boss:1}];
const thOf=fl=>THEME[(fl-1)%5];
function twFoe(fl){const v=Math.floor((fl-1)/10)%3,l=LAP.filter(m=>m.v===v&&!!m.boss===!!thOf(fl).boss);return l[(thOf(fl).boss?fl/5-1:fl*7)%l.length]}
function buildT(fl){
  const th=thOf(fl),t=today(),n=th.boss?10:8,P=D.words.filter(th.f),s=w=>S.st[w.w],W=shuf(P);
  const wk=weak().filter(w=>th.f(w)&&stat(w.w).d<=t).slice(0,3),due=W.filter(w=>s(w)&&s(w).d<=t&&!wk.includes(w)),seen=W.filter(w=>s(w)&&s(w).d>t).sort((a,b)=>stat(a.w).b-stat(b.w).b),fresh=shuf(P.filter(w=>!s(w)).slice(0,20));
  const out=[];for(const w of[...wk,...due,...(th.t.includes('en')?[...fresh,...seen]:[...seen,...fresh])])if(out.length<n&&!out.includes(w))out.push(w);
  return shuf(out);
}
function climb(fl){battle(buildT(fl),0,{fl,th:thOf(fl),foe:twFoe(fl)})}
function tower(){
  stop();hush();const c=S.cnt.tw,lo=Math.max(1,c-1),fs=[4,3,2,1,0].map(i=>lo+i);
  app.innerHTML=`<div class="top"><button class="link" id="bk">もどる</button><div class="day">クリア ${c}階</div></div><h2>ことばの塔</h2>
  <p class="sub" style="margin:6px 0 12px">階ごとに 出し方が かわる。5階ごとに ボス。まけても 下には 落ちない。クリアした階は 何回でも できる。</p>
  <div class="tw"><div class="roof"></div>${fs.map(fl=>{const th=thOf(fl),open=fl<=c+1;return`<button class="fl ${fl<=c?'done':open?'now':'no'}" data-f="${fl}" ${open?'':'disabled'}><b>${fl}階</b><span>${th.n}<small>${th.s}</small></span><i data-m="${fl}" class="${open?'':'sil'}"></i></button>`}).join('')}</div>
  <div class="stack" style="margin:18px 0"><button class="btn main c" id="go"><span>${c+1}階に いどむ</span></button></div>
  <p class="sub">${c<5?'5階まで のぼると、せいれいが 出てくる。':c<10?'10階まで のぼると、まぼろしの なかまが 来る。':c<30?'30階の てっぺんに、ミシックの せいれいが いる。':'てっぺんに 着いた！ 塔は まだ上に のびている。'}</p>`;
  $$('[data-m]').forEach(e=>e.append(sprite(twFoe(+e.dataset.m),44)));scrollTo(0,0);$('#bk').onclick=home;$('#go').onclick=()=>climb(c+1);$$('[data-f]').forEach(b=>b.onclick=()=>climb(+b.dataset.f));
}

/* ---------- たんてい（2026-12-19） ---------- */
// リスニング第3部の形。放送の前に選択肢を読む → 話と質問を聞く（2回まで）→ 質問が終わるまで答えられない
// 文を順に読み上げる。読み終わりの合図が来ない端末もあるので、長さから計算した時間でも先へ進む
function tell(parts,done){
  let mute=!('speechSynthesis'in window);const id=++tell.id,go=i=>{if(id!==tell.id)return;if(i>=parts.length)return done(mute);let nx=0;const next=()=>{if(nx||id!==tell.id)return;nx=1;clearTimeout(tm);later(()=>go(i+1),500)};
    const tm=later(next,('speechSynthesis'in window?parts[i].split(' ').length*620+3500:800));
    if('speechSynthesis'in window)try{const u=new SpeechSynthesisUtterance(parts[i]);u.lang='en-US';if(voice)u.voice=voice;u.rate=.92;const t0=performance.now(),n=parts[i].split(' ').length;
      // 一瞬で終わった＝音が出ていない
      u.onend=u.onerror=()=>{if(id===tell.id&&n>3&&performance.now()-t0<n*90)mute=true;next()};tell.u=u;speechSynthesis.speak(u)}catch(e){}};
  if('speechSynthesis'in window)speechSynthesis.cancel();later(()=>go(0),250);
}
tell.id=0;
const byId=k=>monOf(k);
function detective(){
  stop();hush();const n=Object.keys(S.dt).length,tot=Object.values(S.dt).reduce((a,x)=>a+x.g,0);
  app.innerHTML=`<div class="top"><button class="link" id="bk">もどる</button><div class="day">★ ${tot} / ${CASES.length*3}</div></div><h2>たんてい　${n} / ${CASES.length}</h2>
  <p class="sub" style="margin:6px 0 12px">3人の しょうげんを 英語で 聞いて、じけんを かいけつする。<b>質問を さいごまで 聞いてから</b> 答えよう。聞こえた単語が そのまま 答えとは かぎらない。</p>
  <div class="list">${CASES.map((c,i)=>{const o=S.dt[c.id],open=i<=n||o;return`<button class="item cs ${open?'':'no'}" data-c="${i}" ${open?'':'disabled'}><span class="m">じけん${i+1}　${open?esc(c.n):'？？？'}</span>${o?`　${stars(o.g)}`:''}<div class="sub">${open?esc(c.i):'前の じけんを かいけつすると 開く'}</div></button>`}).join('')}</div>`;
  scrollTo(0,0);$('#bk').onclick=home;$$('[data-c]').forEach(b=>b.onclick=()=>{unlock();caseRun(CASES[+b.dataset.c])});
}
function caseRun(c){
  const Q=c.q.map((q,i)=>({q,i,miss:0}));let first=0,solved=0;ask();
  function ask(){
    stop();hush();if(!Q.length)return close();
    const it=Q.shift(),[who,txt,qs,ch,ja,key]=it.q,m=byId(who),or=shuf(ch);let plays=0,done=false;
    app.innerHTML=`<div class="top"><button class="link" id="bk">やめる</button><div class="day">${c.q.map((_,i)=>`<span class="dot ${i<solved?'on':''}"></span>`).join('')}</div></div>
    <div class="sub"><b>${esc(c.n)}</b>　${it.miss?'🔥 もう一度 聞きなおす':esc(c.i)}</div>
    <div class="scene tell" id="sc"><div class="bub" id="bb">① まず 下の 4つを 読む<br>② 読めたら「聞く」</div></div>
    <button class="btn main c" id="pl"><span>▶ ${esc(m.n)}の しょうげんを 聞く</span></button>
    <div class="list" id="c" style="margin-top:14px">${or.map((x,i)=>`<button class="item en an" data-i="${i}" disabled>${i+1}　${esc(x)}</button>`).join('')}</div><div id="ex"></div>`;
    const s=sprite(m,104);s.style.left='8%';$('#sc').append(s);scrollTo(0,0);$('#bk').onclick=detective;
    const bb=t=>$('#bb').innerHTML=t,pl=$('#pl');
    pl.onclick=()=>{if(done)return;plays++;pl.disabled=true;$$('.an').forEach(b=>b.disabled=true);s.classList.add('talk');
      pl.firstChild.textContent='聞いている…';$('#ex').innerHTML='';bb(plays>1?'2回目。質問に 合う ところで 決める':'だれの、何の 話？');
      tell([txt,'Question.',qs],mu=>{s.classList.remove('talk');if(mu){plays--;bb('音が 出なかった。音量を たしかめて もう一度。だめなら 読んで 答えよう');$('#ex').innerHTML=`<div class="ans en" style="margin-top:14px">${esc(txt)}<br><br>${esc(qs)}</div>`}else bb('質問は 何を きいていた？');$$('.an').forEach(b=>b.disabled=false);
        if(plays<2){pl.disabled=false;pl.firstChild.textContent=mu?'▶ もう一度 聞く':'▶ もう一度 聞く（あと1回）'}else pl.style.display='none'})};
    $$('.an').forEach(b=>b.onclick=()=>{if(done)return;done=true;stop();hush();const ok=or[+b.dataset.i]===ch[0];
      $$('.an').forEach((x,k)=>{x.disabled=true;x.classList.add(or[k]===ch[0]?'ok':x===b?'ng':'dim')});ok?SE.big():SE.ng();
      if(ok){solved++;if(!it.miss)first++}else{it.miss++;Q.push(it)}
      pl.style.display='none';bb(ok?'その通り！':'その単語は 聞こえたね。でも…');
      $('#ex').innerHTML=`<div class="ans" style="margin-top:14px"><div class="sub">質問</div><div class="en" style="font-size:18px">${esc(qs)}</div><div>🔑 ${esc(key)}</div><div class="ex"><span class="en">${esc(txt)}</span><br><span class="sub">${esc(ja)}</span></div>
        <button class="btn c" id="ag">🔊 文を 見ながら もう一度</button><button class="btn main c" id="nx">${Q.length?'つぎへ':'じけんの 答えへ'}</button></div>`;
      $('#ag').onclick=()=>tell([txt,qs],()=>{});$('#nx').onclick=()=>{SE.tap();ask()};later(()=>$('#ex').scrollIntoView({block:'start',behavior:'smooth'}),700)});
  }
  function close(){
    const g=Math.max(1,first),o=S.dt[c.id],fresh=!o;S.dt[c.id]={g:Math.max(g,o?o.g:0),d:o?o.d:today()};day().b++;const nw=party(null,[]);nw.sp=spGet();save();
    app.innerHTML=`<div class="top"><h2>かいけつ！</h2><div class="day">じけん ${Object.keys(S.dt).length} / ${CASES.length}</div></div>
    <div class="join" id="jo"><b>${esc(c.n)}</b><div style="font-size:24px">${stars(g)}</div><p style="line-height:1.7;margin:8px 0 0;text-align:left">${esc(c.e)}</p><div class="sub" style="margin-top:6px">一発で わかった しょうげん ${first} / 3${first<3?'　（あとで もう一度 できる）':''}</div></div>
    ${nw.news.map(k=>`<div class="join" data-join="${k}"><b>${esc(monOf(k).n)}が なかまに なった！</b><div class="sub en">${esc(monOf(k).en)}</div></div>`).join('')}
    ${nw.sp?`<div class="join sp" data-spn="${nw.sp}"><div class="chest">たからばこが ひらいた！</div><b>${esc(spOf(nw.sp).n)}が 出てきた！</b><div class="sub">${rar(spOf(nw.sp))}　${esc(spFx(nw.sp))}</div><div class="row"><button class="btn c" id="eq">そうびする</button></div></div>`:''}
    <div class="stack" style="margin:16px 0"><button class="btn main c" id="ls"><span>じけんぼへ</span></button><button class="btn c" id="hm">ホーム</button></div>`;
    $('#jo').prepend(sprite(byId(c.by),112));$$('[data-join]').forEach(e=>e.prepend(sprite(monOf(e.dataset.join),112)));$$('[data-spn]').forEach(e=>e.prepend(sprite(spLook(e.dataset.spn),96)));
    if($('#eq'))$('#eq').onclick=()=>{S.eq=nw.sp;save();SE.tap();$('#eq').textContent='そうび中'};
    scrollTo(0,0);SE.win();$('#ls').onclick=S.set.max&&day().b>=S.set.max?home:detective;$('#hm').onclick=home;
  }
}

/* ---------- いいかえの いせき（2026-12-28） ---------- */
// 英検3級の読解の形。本文を読む → 答えの場所をさがす → 4つから「ちがうことばで 同じ意味」をえらぶ
const ruPairs=r=>r.q.map(q=>`<button class="item pr" data-say="${esc(q[4]+'. '+q[5])}"><span class="en">${esc(q[4])}</span><b>＝</b><span class="en">${esc(q[5])}</span></button>`).join('');
function ruins(){
  stop();hush();const n=Object.keys(S.ru).length,tot=Object.values(S.ru).reduce((a,x)=>a+x.g,0);
  app.innerHTML=`<div class="top"><button class="link" id="bk">もどる</button><div class="day">★ ${tot} / ${RUINS.length*3}</div></div><h2>いいかえの いせき　${n} / ${RUINS.length}</h2>
  <p class="sub" style="margin:6px 0 12px">本文を 読んで、<b>同じ意味の 答え</b>を さがすと、とびらが 開く。本文と 同じ単語が 入った 答えは、わなかもしれない。</p>
  <div class="list">${RUINS.map((r,i)=>{const o=S.ru[r.id],open=i<=n||o;return`<button class="item dr ${o?'done':open?'':'no'}" data-r="${i}" ${open?'':'disabled'}><i class="gt" aria-hidden="true"></i><span><span class="m">${i+1}　${open?esc(r.n):'？？？'}</span>${o?`　${stars(o.g)}`:''}<div class="sub">${open?esc(r.i):'前の とびらを 開けると 進める'}</div></span></button>`}).join('')}</div>
  ${n?`<h2 style="font-size:17px;margin:22px 0 8px">いいかえ手帳（おすと声が出る）</h2><div class="list">${RUINS.filter(r=>S.ru[r.id]).map(ruPairs).join('')}</div>`:''}`;
  scrollTo(0,0);bindSay();$('#bk').onclick=home;$$('[data-r]').forEach(b=>b.onclick=()=>{unlock();ruinRun(RUINS[+b.dataset.r])});
}
function ruinRun(r){
  const Q=r.q.map(q=>({q,miss:0}));let first=0,solved=0;ask();
  function ask(){
    stop();hush();if(!Q.length)return close();
    const it=Q.shift(),[txt,qs,ch,ja,a,b,key,ev]=it.q,or=shuf(ch);let done=false;
    const mk=(t,x)=>{const i=t.toLowerCase().indexOf(x.toLowerCase());return i<0?esc(t):esc(t.slice(0,i))+`<mark>${esc(t.slice(i,i+x.length))}</mark>`+esc(t.slice(i+x.length))};
    app.innerHTML=`<div class="top"><button class="link" id="bk">やめる</button><div class="day">${r.q.map((_,i)=>`<span class="dot ${i<solved?'on':''}"></span>`).join('')}</div></div>
    <div class="sub"><b>${esc(r.n)}</b>${it.miss?'　🔥 もう一度':''}</div>
    <div class="tab en" id="tx">${esc(txt)}</div><div class="rq en">${esc(qs)}</div>
    <div class="list" id="c"><div class="think" style="min-height:120px">本文の どこに 答えが ある？<br>指で さしてから…</div></div><div id="ex"></div>`;
    scrollTo(0,0);$('#bk').onclick=ruins;
    later(()=>{$('#c').innerHTML=or.map((x,i)=>`<button class="item en an" data-i="${i}">${i+1}　${esc(x)}</button>`).join('');
      $$('.an').forEach(bt=>bt.onclick=()=>{if(done)return;done=true;const ok=or[+bt.dataset.i]===ch[0];
        $$('.an').forEach((x,k)=>{x.disabled=true;x.classList.add(or[k]===ch[0]?'ok':x===bt?'ng':'dim')});ok?SE.big():SE.ng();
        if(ok){solved++;if(!it.miss)first++}else{it.miss++;Q.push(it)}
        $('#tx').innerHTML=mk(txt,ev||a);
        $('#ex').innerHTML=`<div class="ans" style="margin-top:14px"><div style="font-weight:800">${ok?'その通り！ 同じ意味！':'おしい！ 同じ意味は こっち'}</div><div class="pair"><span class="en">${esc(a)}</span>　＝　<span class="en">${esc(b)}</span></div><div>🔑 ${esc(key)}</div><div class="sub">${esc(ja)}</div>
          <button class="btn c" id="ag">🔊 声を 聞いて まねする</button><button class="btn main c" id="nx">${Q.length?'つぎへ':'とびらを 開ける'}</button></div>`;
        $('#ag').onclick=()=>say(a+'. '+b,1);$('#nx').onclick=()=>{SE.tap();ask()};later(()=>$('#ex').scrollIntoView({block:'end',behavior:'smooth'}),600)})},
      (it.miss?1.5:Math.min(6,1.5+txt.split(' ').length*.12))*1e3);
  }
  function close(){
    const g=first>=r.q.length?3:first>=3?2:1,o=S.ru[r.id];S.ru[r.id]={g:Math.max(g,o?o.g:0),d:o?o.d:today()};day().b++;const nw=party(null,[]);nw.sp=spGet();save();const n=Object.keys(S.ru).length;
    app.innerHTML=`<div class="top"><h2>とびらが 開いた！</h2><div class="day">とびら ${n} / ${RUINS.length}</div></div>
    <div class="join"><div class="bigd" aria-hidden="true"><i></i></div><b>${esc(r.n)}</b><div style="font-size:24px">${stars(g)}</div><div class="sub">一発で わかった 問題 ${first} / ${r.q.length}</div></div>
    ${nw.news.map(k=>`<div class="join" data-join="${k}"><b>${esc(monOf(k).n)}が なかまに なった！</b><div class="sub en">${esc(monOf(k).en)}</div></div>`).join('')}
    ${nw.sp?`<div class="join sp" data-spn="${nw.sp}"><div class="chest">たからばこが ひらいた！</div><b>${esc(spOf(nw.sp).n)}が 出てきた！</b><div class="sub">${rar(spOf(nw.sp))}　${esc(spFx(nw.sp))}</div><div class="row"><button class="btn c" id="eq">そうびする</button></div></div>`:''}
    <h2 style="font-size:17px;margin:6px 0 8px">手帳に 書きこまれた いいかえ</h2><div class="list">${ruPairs(r)}</div>
    <div class="stack" style="margin:16px 0"><button class="btn main c" id="ls"><span>いせきへ</span></button><button class="btn c" id="hm">ホーム</button></div>`;
    $$('[data-join]').forEach(e=>e.prepend(sprite(monOf(e.dataset.join),112)));$$('[data-spn]').forEach(e=>e.prepend(sprite(spLook(e.dataset.spn),96)));
    if($('#eq'))$('#eq').onclick=()=>{S.eq=nw.sp;save();SE.tap();$('#eq').textContent='そうび中'};
    scrollTo(0,0);bindSay();SE.win();$('#ls').onclick=S.set.max&&day().b>=S.set.max?home:ruins;$('#hm').onclick=home;
  }
}

/* ---------- 2人で ---------- */
function vsMenu(){
  app.innerHTML=`<div class="top"><button class="link" id="bk">もどる</button></div><h2>2人でたいせん</h2>
  <p class="sub">1台を机において、むかいあってすわる。同じ問題に早おし。先に正解したほうが攻撃できる。まちがえると、その問題はもう答えられない。相手がまちがえたあとの正解は、大ダメージ。</p>
  <div class="scene" id="sc"></div><div class="stack"><div><b>上の人のハンデ</b><div class="sub" style="margin:2px 0 8px">選べるようになるまで、おくらせる秒数</div>
  <div class="seg" id="hd">${[0,1,2,3].map(v=>`<button data-v="${v}" class="${S.set.hand===v?'on':''}">${v?v+'秒':'なし'}</button>`).join('')}</div></div>
  <button class="btn main" id="st"><span>はじめる<small>10問・下の人が1P</small></span></button><button class="btn c" id="cc">キャラをかえる</button></div>`;
  const a=sprite(heroOf(1),84),b=sprite(heroOf(2),84);a.style.left='12%';b.style.right='12%';$('#sc').append(a,b);
  $('#bk').onclick=home;$('#cc').onclick=()=>chars(1);$$('#hd button').forEach(x=>x.onclick=()=>{S.set.hand=+x.dataset.v;save();vsMenu()});$('#st').onclick=versus;
}
function versus(){
  stop();const Q=build(10),hp=[100,100],log=new Map();let k=0,lock=[0,0],over=true;
  const v=document.createElement('div');v.id='vs';
  const half=c=>`<div class="half ${c}"><div class="hp"><i style="width:100%"></i></div><div class="q"></div><div class="ch"></div></div>`;
  v.innerHTML=half('up')+`<div class="mid"><button class="quit">やめる</button><div class="fig r"></div><div class="fig l"></div></div>`+half('dn');
  document.body.append(v);const H=[$('.dn',v),$('.up',v)],F=[$('.fig.l',v),$('.fig.r',v)];F[0].append(sprite(heroOf(1),56));F[1].append(sprite(heroOf(2),56));
  const quit=()=>{stop();v.remove();home()};$('.quit',v).onclick=quit;
  const bars=()=>H.forEach((h,i)=>{const b=$('.hp',h);$('i',b).style.width=Math.max(0,hp[i])+'%';b.classList.toggle('low',hp[i]<35)});
  const msg=(i,t)=>$('.q',H[i]).innerHTML=`<div class="msg">${t}</div>`;
  next();
  function next(){
    stop();if(k>=Q.length||hp[0]<=0||hp[1]<=0)return end();
    const q=makeQ(Q[k++],0,1);if(q.t!=='gap')q.lim=10;lock=[0,0];over=false;const or=[q.ch,shuf(q.ch)];
    H.forEach((h,i)=>{$('.q',h).innerHTML=qHtml(q);$('.ch',h).innerHTML='<div class="think">よーい…</div>';
      later(()=>{if(over)return;$('.ch',h).innerHTML=chHtml({...q,ch:or[i]});$$('.ch button',h).forEach(b=>b.onpointerdown=e=>{e.preventDefault();hit(q,or,i,+b.dataset.i)})},(1.5+(i?S.set.hand:0)+(q.t==='gap'?1:0))*1e3)});
    later(()=>fin(q,or,-1),(q.lim+2)*1e3);
  }
  function hit(q,or,i,c){
    if(over||lock[i])return;const ok=or[i][c]===q.w;
    if(i===0){mark(q.w,ok,0);log.set(q.w.w,{w:q.w,miss:ok?0:1});save()}
    if(ok){const d=lock[1-i]?28:16;hp[1-i]-=d;F[i].classList.remove('hurt');F[1-i].classList.remove('hurt');void v.offsetWidth;F[1-i].classList.add('hurt');lock[1-i]?SE.big():SE.ok();bars();fin(q,or,i,d)}
    else{lock[i]=1;SE.ng();$$('.ch button',H[i]).forEach((b,x)=>{b.classList.add(x===c?'ng':'dim')});if(lock[1-i])fin(q,or,-1)}
  }
  function fin(q,or,w,d){
    if(over)return;over=true;stop();if(!log.has(q.w.w))log.set(q.w.w,{w:q.w,miss:1});
    H.forEach((h,i)=>{$('.ch',h).innerHTML=chHtml({...q,ch:or[i]});$$('.ch button',h).forEach((b,x)=>b.classList.add(or[i][x]===q.w?'ok':'dim'));
      msg(i,w<0?`${esc(show(q.w))}＝${esc(q.w.b)}`:w===i?`せいかい！ ${d}ダメージ`:`${esc(show(q.w))}＝${esc(q.w.b)}`)});
    say(q.w.w);later(next,2300);
  }
  function end(){
    stop();over=true;day().b++;S.cnt.vs++;const lg=[...log.values()],nw=party(null,lg);save();const r=hp[0]===hp[1]?-1:hp[0]>hp[1]?0:1;SE.win();
    H.forEach((h,i)=>{msg(i,r<0?'ひきわけ':r===i?'かち！':'おしい！');$('.ch',h).innerHTML=i?'<div class="think">おつかれさま</div>':'<button data-a="1">もう一戦</button><button data-a="0">おわる</button>'});
    if(r>=0)F[1-r].classList.add('ko');
    $$('.dn .ch button',v).forEach(b=>b.onclick=()=>{v.remove();+b.dataset.a&&!nw.news.length?versus():result(lg,r!==1,1,nw)});
  }
}

/* ---------- せいれい ---------- */
function seirei(){
  stop();const own=Object.keys(S.spr).length,gd=spx().gd,e=S.eq&&spOf(S.eq),o=e&&S.spr[S.eq];
  app.innerHTML=`<div class="top"><button class="link" id="bk">もどる</button><div class="day">きんいろ ${gd}</div></div><h2>せいれい　${own} / ${SPIRITS.length}</h2>
  ${e?`<div class="slot ${spLv(o.xp)>=5?'gold':''}" id="sl"><div><div class="sub">そうび中</div><b>${esc(e.n)}</b>　Lv${spLv(o.xp)}<div style="margin:4px 0">${esc(spFx(e.id))}</div>${xpBar(o)}</div></div>`:''}
  <div class="zk sp" id="zz"></div>
  <p class="sub" style="margin-top:16px">せいれいは、ことばを 思い出すと 出てくる。1体を そうびすると、バトルで 力を かしてくれる。そうびして 正解すると けいけんちが たまり、Lv5で きんいろに なる。カードを おすと 出し方が 見える。</p>`;
  if(e)$('#sl').prepend(sprite(spLook(e.id),72));
  const z=$('#zz');SPIRITS.forEach(s=>{const q=S.spr[s.id],b=document.createElement('button');b.className=(q?spLv(q.xp)>=5?'gold':'':'no')+(S.eq===s.id?' pal':'');b.style.borderColor=q?RARE[s.r][1]:'';b.setAttribute('aria-label',q?s.n:'まだ');
    b.append(sprite(spLook(s.id),56));const t=document.createElement('span');t.textContent=q?'Lv'+spLv(q.xp):'？';b.append(t);b.onclick=()=>{SE.tap();spCard(s.id,seirei)};z.append(b)});
  scrollTo(0,0);$('#bk').onclick=home;
}
function spCard(id,back){
  stop();const s=spOf(id),o=S.spr[id],x=spx(),n=o?spLv(o.xp):0;
  app.innerHTML=`<div class="top"><button class="link" id="bk">もどる</button><div class="day">${rar(s)}</div></div>
  <div class="mcard ${o?n>=5?'gold':'':'no'}" id="cd" style="border-color:${RARE[s.r][1]}">${o?`<h2>${esc(s.n)}</h2><button class="link en" data-say="${esc(s.en)}">🔊 ${esc(s.en)}</button><div style="font-size:20px;font-weight:800">Lv${n}${n>=5?'（マスター）':''}</div>
   <p style="margin:8px 0 0;line-height:1.6">${esc(s.t)}</p><div class="ans" style="margin-top:10px;text-align:left"><b>いまの力</b>${esc(spFx(id))}${n<5?`<span class="sub">Lv${n+1}になると：${esc(FXT[s.fx](s,s.v*(n+1)))}</span>`:''}${xpBar(o)}</div>
   <div class="sub" style="margin-top:6px">${new Date(o.d*864e5).toLocaleDateString('ja-JP',{timeZone:'UTC',month:'long',day:'numeric'})}に 出てきた</div>`
   :`<h2>？？？</h2><p style="margin:8px 0 0;line-height:1.6"><b>${esc(s.h)}</b><br>いま ${Math.min(s.g,s.need(x))} / ${s.g}</p>`}</div>
  ${o?`<div class="stack" style="margin:16px 0"><button class="btn c ${S.eq===id?'':'main'}" id="tk" ${S.eq===id?'disabled':''}>${S.eq===id?'そうび中':'そうびする'}</button></div>`:''}`;
  $('#cd').prepend(sprite(spLook(id),144));scrollTo(0,0);bindSay();$('#bk').onclick=back;if($('#tk'))$('#tk').onclick=()=>{S.eq=id;save();SE.tap();spCard(id,back)};
}

/* ---------- ずかん ---------- */
function zukan(v){
  stop();const L=v<3?LAP.filter(m=>m.v===v):ALL.filter(m=>m.v===3),cnt=a=>a.filter(m=>S.mon[m.key]).length,gold=Object.values(S.mon).filter(m=>m.g===3).length;
  app.innerHTML=`<div class="top"><button class="link" id="bk">もどる</button><div class="day">きんいろ ${gold}</div></div><h2>なかま　${owned()} / ${ALL.length}</h2>
  <div class="seg" style="margin:12px 0 4px">${[...KINDS,'まぼろし'].map((t,i)=>`<button data-v="${i}" class="${i===v?'on':''}">${t}</button>`).join('')}</div><div id="zz"></div>
  <p class="sub" style="margin-top:16px">${v<3?'たたかって勝つと、なかまになる。なかまは、そのとき出た ことばを 持っている。ことばを おぼえると ★がふえて、★3つで きんいろになる。つれていくと、その子のことばが 先に出る。':'まぼろしは、じょうけんを みたすと 自分から 来る。カードを おすと ヒントが 見える。'}</p>`;
  const z=$('#zz');(v<3?AREAS.map((a,i)=>[a,L.filter(m=>m.area===i)]):[['まぼろし',L]]).forEach(([a,ms])=>{const c=cnt(ms),h=document.createElement('div'),g=document.createElement('div');h.className='area';g.className='zk';
    h.innerHTML=`<span>${a}</span><span class="${c===ms.length?'full':'sub'}">${c===ms.length?'コンプリート':`${c} / ${ms.length}`}</span>`;
    ms.forEach(m=>{const o=S.mon[m.key],b=document.createElement('button');b.className=(o?o.g===3?'gold':'':'no')+(S.pal===m.key?' pal':'');b.setAttribute('aria-label',o?m.n:`No.${m.no} まだ`);b.append(sprite(m,56));const t=document.createElement('span');t.innerHTML=o?stars(o.g):`No.${m.no}`;b.append(t);b.onclick=()=>{SE.tap();card(m.key,()=>zukan(v))};g.append(b)});z.append(h,g)});
  scrollTo(0,0);$('#bk').onclick=home;$$('.seg button').forEach(b=>b.onclick=()=>zukan(+b.dataset.v));
}
function card(k,back){
  stop();const m=monOf(k),o=S.mon[k],ws=o?o.w.map(x=>D.words.find(w=>w.w===x)).filter(Boolean):[],C=b=>b>=3?'var(--green)':b>=1?'var(--gold)':b===0?'var(--red)':'#fff',need=o&&Math.ceil(o.w.length*(o.g===1?.5:.8)),have=o&&o.w.filter(x=>stat(x).b>=(o.g===1?2:3)).length;
  app.innerHTML=`<div class="top"><button class="link" id="bk">もどる</button><div class="day">No.${m.no}</div></div>
  <div class="mcard ${o?o.g===3?'gold':'':'no'}" id="cd">${o?`<h2>${esc(m.n)}</h2><button class="link en" data-say="${esc(m.en)}">🔊 ${esc(m.en)}</button><div style="font-size:22px">${stars(o.g)}</div><p style="margin:8px 0 0;line-height:1.6">${esc(m.t)}</p><div class="sub" style="margin-top:6px">${m.v<3?`${AREAS[m.area]}・${KINDS[m.v]}`:'まぼろし'}${o.d?`　${new Date(o.d*864e5).toLocaleDateString('ja-JP',{timeZone:'UTC',month:'long',day:'numeric'})}に なかまになった`:''}</div>`
   :`<h2>？？？</h2><p style="margin:8px 0 0;line-height:1.6">${m.v<3?(nextFoe().key===k?'つぎの たたかいで 会える。':`${AREAS[m.area]}に いる。番号の じゅんに 出てくる。`):`<b>${esc(m.h)}</b><br>いま ${Math.min(m.g,m.c(sums()))} / ${m.g}`}</p>`}</div>
  ${o?`<div class="stack" style="margin:16px 0"><button class="btn c ${S.pal===k?'':'main'}" id="tk" ${S.pal===k?'disabled':''}>${S.pal===k?'いっしょ！':'つれていく'}</button>
  ${o.g<3?`<div class="ans">${o.w.length?`${o.g===1?'★★まで：日をあけて 2回 思い出せた ことば':'★★★まで：「おぼえた」ことば'}　${Math.min(have,need)} / ${need}`:'まだ ことばを 持っていない。つれていくと、つぎの たたかいの ことばを おぼえる。'}</div>`:''}</div>
  ${ws.length?`<h2 style="font-size:17px;margin-bottom:8px">持っている ことば（おすと声が出る）</h2><div class="list">${ws.map(w=>itemHtml(w).replace('<span class="en">',`<i class="dotb" style="background:${C(stat(w.w).b)}"></i><span class="en">`)).join('')}</div><div class="leg" style="margin:10px 0 4px"><span><i style="background:var(--green)"></i>おぼえた</span><span><i style="background:var(--gold)"></i>もう少し</span><span><i style="background:var(--red)"></i>ねらう</span></div>`:''}`:''}`;
  $('#cd').prepend(sprite(m,144));scrollTo(0,0);bindSay();$('#bk').onclick=back;if($('#tk'))$('#tk').onclick=()=>{S.pal=k;save();SE.tap();card(k,back)};
}

/* ---------- キャラ ---------- */
function chars(p){
  const cur=p===2?S.hero2:S.hero;
  app.innerHTML=`<div class="top"><button class="link" id="bk">もどる</button></div><h2>キャラ</h2>
  <div class="seg" style="margin:12px 0 16px"><button data-p="1" class="${p===1?'on':''}">1P（じぶん）</button><button data-p="2" class="${p===2?'on':''}">2P（あいて）</button></div>
  <div class="chars" id="cs"></div>
  <div class="stack" style="margin-top:18px"><label class="btn file"><span>写真からつくる<small>顔の写真を、ドット絵にする。写真はこの端末の外に出ない</small></span><input type="file" accept="image/*" id="ph"></label></div>`;
  const cs=$('#cs'),add=(id,s)=>{const b=document.createElement('button');b.className=cur===id?'sel':'';b.append(sprite(s,56));b.onclick=()=>{p===2?S.hero2=id:S.hero=id;save();SE.tap();chars(p)};cs.append(b)};
  for(const[id,s]of Object.entries(HEROES))add(id,s);
  if(S.ph[p])add('photo',{img:S.ph[p],body:HEROES[p===2?'knight':'brave'],n:'しゃしん'});
  $('#bk').onclick=home;$$('.seg button').forEach(b=>b.onclick=()=>chars(+b.dataset.p));
  $('#ph').onchange=e=>{const f=e.target.files[0];if(!f)return;const u=URL.createObjectURL(f),im=new Image();
    im.onload=()=>{const W=26,Hh=22,c=document.createElement('canvas');c.width=W;c.height=Hh;const g=c.getContext('2d'),r=W/Hh,iw=im.width,ih=im.height,sw=Math.min(iw,ih*r),sh=sw/r;
      g.drawImage(im,(iw-sw)/2,(ih-sh)/2,sw,sh,0,0,W,Hh);const d=g.getImageData(0,0,W,Hh),a=d.data;
      for(let i=0;i<a.length;i+=4){for(let j=0;j<3;j++)a[i+j]=Math.min(255,Math.round((a[i+j]*1.08)/42)*42);const x=i/4%W,y=Math.floor(i/4/W);if((x<2||x>W-3)&&(y<2||y>Hh-3))a[i+3]=0}
      g.putImageData(d,0,0);S.ph[p]=c.toDataURL();p===2?S.hero2='photo':S.hero='photo';save();URL.revokeObjectURL(u);chars(p);toast('できた！')};
    im.onerror=()=>toast('この写真は読みこめませんでした');im.src=u};
}

/* ---------- きろく ---------- */
function record(){
  const n=D.words.length,c={a:0,b:0,c:0};D.words.forEach(w=>{const b=stat(w.w).b;b>=3?c.a++:b>=1?c.b++:b===0?c.c++:0});
  const days=Object.values(S.days).filter(d=>d.b>0),wk=weak(),pc=x=>x/n*100+'%',f=S.first;
  app.innerHTML=`<div class="top"><button class="link" id="bk">もどる</button></div><h2>きろく</h2>
  <div class="stat" style="margin:12px 0 16px"><div><b>${days.length}</b>やった日</div><div><b>${days.reduce((a,d)=>a+d.b,0)}</b>バトル</div><div><b>${c.a}</b>おぼえた語</div></div>
  <div class="meter"><i style="width:${pc(c.a)};background:var(--green)"></i><i style="width:${pc(c.b)};background:var(--gold)"></i><i style="width:${pc(c.c)};background:var(--red)"></i></div>
  <div class="leg" style="margin:8px 0 18px"><span><i style="background:var(--green)"></i>おぼえた ${c.a}</span><span><i style="background:var(--gold)"></i>もう少し ${c.b}</span><span><i style="background:var(--red)"></i>ねらう ${c.c}</span><span><i style="background:#fff"></i>これから ${n-c.a-c.b-c.c}</span></div>
  ${wk.length?`<h2 style="font-size:17px;margin-bottom:8px">まちがえた語（おすと声が出る）</h2><div class="list">${wk.slice(0,30).map(w=>itemHtml(w,1)).join('')}</div>`:'<div class="ans">まちがえた語は、ここにたまる。</div>'}
  <h2 style="margin:26px 0 10px">おうちの人へ</h2><div class="stack">
  <div class="ans"><div><b>初めて出したときの正答率</b></div><div class="sub">${f.n?`${f.n}語中 ${f.ok}語（${Math.round(f.ok/f.n*100)}%）。Ankiでもうやった語から先に出るので、「本当に思い出せるか」の目安になる。4択なので、カンでも25%は当たる。`:'あそぶと出る。'}</div></div>
  <button class="btn c" id="cp">まちがえた語をコピー</button>
  <label class="btn file"><span>きろくを読みこむ<small>書き出したきろくを、もどすときに使う</small></span><input type="file" accept=".json,application/json" id="im"></label>
  <button class="btn c" id="ex">きろくを書き出す</button>
  <div><b>1日の上限</b><div class="seg" style="margin-top:6px" data-k="max">${[[3,'3回'],[6,'6回'],[10,'10回'],[0,'なし']].map(([v,t])=>`<button data-v="${v}" class="${S.set.max===v?'on':''}">${t}</button>`).join('')}</div></div>
  <div><b>選択肢が出るまでの時間</b><div class="seg" style="margin-top:6px" data-k="think">${[[.6,'短い'],[1.2,'ふつう'],[2.5,'長い']].map(([v,t])=>`<button data-v="${v}" class="${S.set.think===v?'on':''}">${t}</button>`).join('')}</div></div>
  <div><b>音</b><div class="seg" style="margin-top:6px" data-k="snd">${[[1,'あり'],[0,'なし']].map(([v,t])=>`<button data-v="${v}" class="${S.set.snd===v?'on':''}">${t}</button>`).join('')}</div></div></div>`;
  scrollTo(0,0);bindSay();$('#bk').onclick=home;
  $$('[data-k] button').forEach(b=>b.onclick=()=>{S.set[b.parentNode.dataset.k]=+b.dataset.v;save();const y=scrollY;record();scrollTo(0,y)});
  $('#cp').onclick=async()=>{const t=`ワードブレイブ まちがえた語（${new Date().toLocaleDateString('ja-JP')}）\n初めて出したときの正答 ${f.ok}/${f.n}\n`+wk.map(w=>`${w.w}｜${w.b}｜×${stat(w.w).x} ○${stat(w.w).r}`).join('\n');
    try{await navigator.clipboard.writeText(t);toast(`${wk.length}語をコピーしました`)}catch(e){toast('コピーできませんでした')}};
  $('#ex').onclick=async()=>{const name=`wordbrave-${new Date().toISOString().slice(0,10)}.json`,b=new Blob([JSON.stringify({app:'wordbrave',kind:'save',data:{...S,ph:{}}})],{type:'application/json'}),file=new File([b],name,{type:b.type});
    try{if(navigator.canShare&&navigator.canShare({files:[file]}))return await navigator.share({files:[file]})}catch(e){if(e.name==='AbortError')return}
    const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;a.click()};
  $('#im').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{load(JSON.parse(await file.text()))}catch(x){toast('このファイルは読みこめませんでした')}};
}
function load(x){
  if(x.app!=='wordbrave'||x.kind!=='save')throw 0;
  if(!confirm('いまのきろくを、ファイルのきろくに置きかえますか？'))return;S=norm({...x.data,ph:S.ph});save();home();toast('きろくをもどしました');
}
home();
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
