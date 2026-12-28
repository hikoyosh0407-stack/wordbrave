// せいれい（2026-12-18 父の依頼。「精霊を集めて、1つスロットにそうびすると力をくれる」というゲームの楽しさだけを借りた）
// 名前・絵・効果はすべて自作。絵の形は sprites.js と同じ（左半分8文字×16行を左右に反転）。
// 手に入れ方＝ことばを思い出すこと（くじ・お金のような点数はない）。そうびしたせいれいは、正解でけいけんちがたまり Lv5 で「きんいろ」になる。
// id は保存に使うので変えない。
const SP_BASE=[
'........','........','........','.....kkk','...kkaaa','..kaaaaa','.kaaawwa','.kaaawaa','.kaaaaaa','.kaaakaa','.kaaakaa','.kabaaaa','..kaaaaa','...kkaaa','.....kkk','........'];
const spr=o=>SP_BASE.map((r,i)=>o[i]||r);
const RARE={1:['レア','#2e86de'],2:['エピック','#8a4fa3'],3:['レジェンド','#e08a1e'],4:['ミシック','#d6336c']};
// c: ことばの種類（名・動・形・副・熟）か、問題の形（gap・listen）か、そのほか
// need(x): 手に入れる条件の数。x は app.js の spx() が作る
// fx: 効果の種類。v×Lv がその大きさ
const SPIRITS=[
{id:'fire',n:'ほのおのせいれい',en:'fire spirit',r:1,c:'all',fx:'dmg',v:1,h:'さいしょから いる',need:()=>1,g:1,
 t:'ちいさいけれど、あついハートをもっている。',p:{a:'#ff7a3d',b:'#ffd166',o:'#ffb02e'},
 a:spr({0:'.......o',1:'......oo',2:'....o.oa',3:'....okkk'})},
{id:'leaf',n:'このはのせいれい',en:'leaf spirit',r:1,c:'動',fx:'dmg',v:2,h:'動きのことば（動詞）を 15こ 思い出せるようにする',need:x=>x.l['動'],g:15,
 t:'動きのことばが すき。走る・食べる・ねる…ぜんぶ やってみたい。',p:{a:'#6cc36a',b:'#f5a3b5',o:'#2f8a3a'},
 a:spr({0:'......o.',1:'.....oo.',2:'....ooo.',3:'.....okk'})},
{id:'earth',n:'いわのせいれい',en:'rock spirit',r:1,c:'名',fx:'dmg',v:2,h:'ものの名前（名詞）を 20こ 思い出せるようにする',need:x=>x.l['名'],g:20,
 t:'名前を よばれると、うれしくて ころがる。',p:{a:'#b08a64',b:'#f5a3b5',o:'#7f6247'},
 a:spr({2:'.....ooo',3:'....okkk',4:'...koaaa'})},
{id:'water',n:'みずのせいれい',en:'water spirit',r:1,c:'形',fx:'shield',v:5,h:'ようすのことば（形容詞）を 10こ 思い出せるようにする',need:x=>x.l['形'],g:10,
 t:'バトルのはじめに、水のシールドを はってくれる。',p:{a:'#5aa9e6',b:'#f5a3b5',o:'#2e6fb8'},
 a:spr({0:'.......k',1:'......ka',2:'.....kaa',3:'....kaaa'})},
{id:'wind',n:'かぜのせいれい',en:'wind spirit',r:1,c:'副',fx:'fast',v:1,h:'「どのように」のことば（副詞）を 6こ 思い出せるようにする',need:x=>x.l['副'],g:6,
 t:'はやく答えると、おいかぜを ふかせてくれる。',p:{a:'#a8e6cf',b:'#f5a3b5',o:'#4fb58a'},
 a:spr({1:'...ooo..',2:'..o...oo',3:'.....okk'})},
{id:'thunder',n:'かみなりのせいれい',en:'thunder spirit',r:2,c:'熟',fx:'dmg',v:2,h:'2語・3語の組み合わせ（熟語）を 15こ 思い出せるようにする',need:x=>x.l['熟'],g:15,
 t:'組み合わせが そろうと、ビリッと 光る。',p:{a:'#ffd84a',b:'#ff9f7a',o:'#e0a800'},
 a:spr({0:'...o....',1:'...oo...',2:'....oo..',3:'....okkk'})},
{id:'ice',n:'こおりのせいれい',en:'ice spirit',r:2,c:'gap',fx:'dmg',v:2,h:'穴うめの問題に 20回 正解する',need:x=>x.gp,g:20,
 t:'（　）を 見つけると、カチッと こおらせる。',p:{a:'#bfe9ff',b:'#f5a3b5',o:'#6fb7e0'},
 a:spr({0:'.......o',1:'....o..o',2:'.....o.o',3:'....okkk'})},
{id:'sound',n:'おとのせいれい',en:'sound spirit',r:2,c:'listen',fx:'dmg',v:2,h:'聞いて答える問題に 15回 正解する',need:x=>x.ls,g:15,
 t:'耳がいい。英語の 音を きくと おどりだす。',p:{a:'#ff9ecf',b:'#ffffff',o:'#c2407e'},
 a:spr({0:'....oo..',1:'....o.o.',2:'....o...',3:'...okkkk'})},
{id:'light',n:'ひかりのせいれい',en:'light spirit',r:2,c:'rev',fx:'heal',v:3,h:'🔥リベンジの問題に 12回 正解する',need:x=>x.rv,g:12,
 t:'まちがえた ことばを とりかえすと、元気を くれる。',p:{a:'#fff3a8',b:'#f5a3b5',o:'#f2b134'},
 a:spr({0:'....oooo',1:'...o....',2:'....oooo',3:'.....kkk'})},
{id:'star',n:'ほしのせいれい',en:'star spirit',r:2,c:'boss',fx:'dmg',v:3,h:'ボスに 2回 勝つ',need:x=>x.bw,g:2,
 t:'ボスの前だと、ほしが ふえる。',p:{a:'#ffe066',b:'#ff9f7a',o:'#f2b134'},
 a:spr({0:'.......o',1:'......oo',2:'....oooo',3:'......ok'})},
{id:'moon',n:'つきのせいれい',en:'moon spirit',r:3,c:'all',fx:'guard',v:1,h:'5日 あそぶ',need:x=>x.days,g:5,
 t:'しずかに みまもる。まちがえても、いたみを へらしてくれる。',p:{a:'#d9d4ff',b:'#f5a3b5',o:'#8b7fd6'},
 a:spr({0:'......oo',1:'.....o..',2:'.....o..',3:'......kk'})},
{id:'clock',n:'とけいのせいれい',en:'clock spirit',r:3,c:'all',fx:'combo',v:1,h:'8れんぞくで 正解する',need:x=>x.cb,g:8,
 t:'リズムが だいじ。れんぞくの力を のばしてくれる。',p:{a:'#f4e3c1',b:'#f5a3b5',o:'#8d6748'},
 a:spr({0:'.......o',1:'.......o',2:'.......o',3:'....okkk',6:'.kaaaoaa',7:'.kaaoaaa'})},
{id:'cloud',n:'くものせいれい',en:'cloud spirit',r:3,c:'all',fx:'guard',v:2,h:'「おぼえた」語を 40こ にする',need:x=>x.ok,g:40,
 t:'ふわふわの体で、こうげきを うけとめる。',p:{a:'#ffffff',b:'#f5a3b5',o:'#c9d6dc'},
 a:spr({2:'.....ooo',3:'...ooaaa',4:'..oaaaaa',11:'.kaaaaaa',13:'..kkkaaa'})},
{id:'rainbow',n:'にじのせいれい',en:'rainbow spirit',r:3,c:'all',fx:'dmg',v:2,h:'せいれいを 8体 あつめる',need:x=>x.sp,g:8,
 t:'いろんな せいれいと なかよし。ぜんぶの力を 少しずつ もっている。',p:{a:'#ff8fa3',b:'#ffffff',o:'#7ec8ff',y:'#ffd84a'},
 a:spr({0:'.....ooo',1:'....oyyy',2:'...oy...',3:'....okkk'})},
{id:'dream',n:'ゆめのせいれい',en:'dream spirit',r:4,c:'all',fx:'dmg',v:3,h:'「おぼえた」語を 150こ にする',need:x=>x.ok,g:150,
 t:'ねている間に、ことばを 頭に しまってくれる。',p:{a:'#c3a6ff',b:'#ffd1e8',o:'#6a3f8f',y:'#ffe27a'},
 a:spr({0:'.......y',1:'......oo',2:'.....ooo',3:'....okkk'})},
{id:'dragonet',n:'りゅうのせいれい',en:'dragon spirit',r:4,c:'all',fx:'dmg',v:4,h:'ほかの せいれいを 5体 きんいろにする',need:x=>x.gd,g:5,
 t:'せいれいの 王さま。めったに すがたを 見せない。',p:{a:'#e85a4f',b:'#ffd166',o:'#8f2c1c'},
 a:spr({0:'...o....',1:'...oo...',2:'....o...',3:'....okkk',11:'okabaaaa',12:'.okaaaaa'})},
// 2026-12-19 追加（父の依頼）。たんてい・ことばの塔・ゆきのくに と いっしょに 出した4体
{id:'key',n:'かぎのせいれい',en:'key spirit',r:2,c:'tower',fx:'dmg',v:3,h:'「ことばの塔」を 5階まで のぼる',need:x=>x.tw,g:5,
 t:'塔の とびらを ぜんぶ あけられる。じぶんの 家の かぎは よく なくす。',p:{a:'#e8c35a',b:'#f5a3b5',o:'#a87a1e'},
 a:spr({0:'.....ooo',1:'.....o..',2:'.....ooo',3:'....okkk'})},
{id:'lens',n:'むしめがねのせいれい',en:'magnifying glass spirit',r:2,c:'all',fx:'streak',v:2,h:'「たんてい」で じけんを 2つ かいけつする',need:x=>x.dt,g:2,
 t:'小さな 手がかりも 見のがさない。じぶんの しっぽは まだ 見つけていない。',p:{a:'#9fd8c9',b:'#f5a3b5',o:'#4a5f8a',y:'#dff6ff'},
 a:spr({6:'.koooaaa',7:'.oykyoaa',8:'.oykyooo',9:'.koooaaa',10:'.kaaakaa'})},
{id:'snow',n:'ゆきのせいれい',en:'snow spirit',r:3,c:'all',fx:'shield',v:8,h:'「ゆきのくに」の なかまを 5体 あつめる',need:x=>x.sn,g:5,
 t:'ふわっと つもって まもってくれる。夏は れいとうこに いる。',p:{a:'#eef7ff',b:'#f5a3b5',o:'#7fa8cc'},
 a:spr({0:'.......o',1:'.....o.o',2:'......oo',3:'...ookkk',4:'..okaaaa'})},
{id:'sun',n:'たいようのせいれい',en:'sun spirit',r:4,c:'all',fx:'dmg',v:4,h:'「ことばの塔」を 30階まで のぼる',need:x=>x.tw,g:30,
 t:'塔の てっぺんで、毎朝 いちばんに 起きる。',p:{a:'#ffb02e',b:'#ff7a3d',o:'#ffdf6b'},
 a:spr({0:'.......o',1:'..o....o',2:'...o..kk',3:'....okkk',7:'ookaawaa',12:'.okaaaaa'})},
// 2026-12-28 追加（父の依頼）。いいかえの いせき・おかしのくに・じけん9〜16 と いっしょに 出した4体
{id:'mirror',n:'かがみのせいれい',en:'mirror spirit',r:2,c:'ja',fx:'dmg',v:2,h:'「いいかえの いせき」の とびらを 2つ 開ける',need:x=>x.ru,g:2,
 t:'日本語を 英語に うつしてくれる。左と右が よく ぎゃくになる。',p:{a:'#bcd9f2',b:'#f5a3b5',o:'#7a8fb0'},
 a:spr({0:'....oooo',1:'...o....',2:'...o....',3:'....okkk'})},
{id:'candy',n:'あめだまのせいれい',en:'candy spirit',r:3,c:'all',fx:'streak',v:3,h:'「おかしのくに」の なかまを 5体 あつめる',need:x=>x.cn,g:5,
 t:'れんぞくで 正解すると、あまい あめを くれる。むし歯には ならない。',p:{a:'#ff9ec4',b:'#ffffff',o:'#e0528a'},
 a:spr({5:'o.kaaaaa',6:'ookaawwa',7:'ookaawaa',8:'ookaaaaa',9:'o.kaakaa'})},
{id:'gate',n:'とびらのせいれい',en:'gate spirit',r:3,c:'all',fx:'shield',v:10,h:'「いいかえの いせき」の とびらを 8つ ぜんぶ 開ける',need:x=>x.ru,g:8,
 t:'いせきの いちばん おくに いた。シールドは とびらと 同じくらい かたい。',p:{a:'#d8b98a',b:'#f5a3b5',o:'#8a6a42'},
 a:spr({1:'..oooooo',2:'..o.o.o.',3:'..ookkkk',14:'..oookkk'})},
{id:'aurora',n:'オーロラのせいれい',en:'aurora spirit',r:4,c:'all',fx:'combo',v:2,h:'「たんてい」の じけんを 16こ ぜんぶ かいけつする',need:x=>x.dt,g:16,
 t:'れんぞくが つづくほど、空が 光る。名たんていの 夜にだけ 出る。',p:{a:'#8af0c8',b:'#ffd1e8',o:'#9a7bff',y:'#5ad0f0'},
 a:spr({0:'..o..y..',1:'..oy.oy.',2:'...oy.oy',3:'....okkk',11:'okabaaaa'})}];
for(const s of SPIRITS)if(s.a.length!==16||s.a.some(r=>r.length!==8))console.error('spirit',s.n,s.a.map(r=>r.length));
// 効果のことば（Lvの大きさ n を入れて文にする）
const FXT={dmg:(s,n)=>`${{all:'',名:'名詞の',動:'動詞の',形:'形容詞の',副:'副詞の',熟:'熟語の',ja:'「英語では？」の',gap:'穴うめの',listen:'聞く問題の',rev:'リベンジの',boss:'ボスへの',tower:'ことばの塔の'}[s.c]}正解で ダメージ +${n}`,
  shield:(s,n)=>`バトルのはじめに シールド +${n}`,fast:(s,n)=>`4びょう以内の正解で ダメージ +${n}`,heal:(s,n)=>`🔥リベンジに正解すると HPが ${n} 回復`,
  streak:(s,n)=>`3れんぞくで 正解するたびに HPが ${n} 回復`,
  guard:(s,n)=>`まちがえたとき 受けるダメージ −${n}`,combo:(s,n)=>`れんぞくボーナスの上限 +${n}`};
// Lv：けいけんち 0・8・20・40・70。Lv5＝マスター（きんいろ）
const SPXP=[0,8,20,40,70];
const spLv=xp=>SPXP.filter(x=>xp>=x).length;
const goldSp=s=>({...s,p:{...s.p,a:'#f7c548',b:'#fff3c4'},n:s.n});
