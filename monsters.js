// なかま図鑑のデータ。絵・名前・説明文はすべて自作。絵の形は sprites.js と同じ（左半分8文字×16行）。
const _f=n=>[...FOES,...BOSSES].find(x=>x.n===n);
const AREAS=['はらっぱ','どうくつ','うみ','おばけやしき','うちゅう','ゆきのくに'];
// 並び＝出てくる順。5つごとに1エリア、5番目がボス。id は保存に使うので変えない
const MON=[
{id:'jelly',..._f('ゼリー'),en:'jelly',t:'おすと へこむ。ひっぱると のびる。'},
{id:'mush',..._f('キノコ'),en:'mushroom',t:'雨の日は かさを かしてくれる。'},
{id:'cactus',..._f('サボテン'),en:'cactus',t:'だきつきたいが、いつも えんりょしている。'},
{id:'bee',n:'ハチ',en:'bee',t:'はちみつの場所は、ぜったいに 教えない。',p:{v:'#dff3fb',y:'#f2b134'},a:['..k.....','...k....','....kkkk','...kyyyy','..kyyyyy','..kyykyy','..kyykyy','kkkyyyyy','kvvkyyyk','kvvvkkkk','kvvvkyyy','.kvvkyyy','..kkkkkk','...kyyyy','....kkkk','......kk']},
{id:'frog',boss:1,n:'カエルキング',en:'frog king',t:'はらっぱの王さま。歌は ちょっと うるさい。',p:{g:'#5fae4a',b:'#e9f2b8',r:'#e4572e'},a:['.....y.y','.....yyy','.kkk.yry','kgggkkkk','kgwwgggg','kgkwgggg','kggggggg','kggggggg','kgkkkkkk','kggggggg','.kgbbbbb','kkgbbbbb','kggbbbbb','kggkbbbb','kggkkggk','.kkk.kk.']},
{id:'bat',..._f('コウモリ'),en:'bat',t:'さかさまで ねる。本も さかさまで 読む。'},
{id:'golem',..._f('ゴーレム'),en:'golem',t:'100年 動かなかったので、こけが 生えた。'},
{id:'mole',n:'モグラ',en:'mole',t:'近道を 100本 知っている。ぜんぶ 地下。',p:{f:'#8a6a4f',n:'#f28fb1',t:'#e8d3b0'},a:['........','....kkkk','...kffff','..kfffff','..kffkff','..kfffff','..kffttn','..kftttn','kkkffttt','kttkfftw','ktttkfff','kkkkffff','.kffffff','.kffffff','.kkttkkk','..kkkk..']},
{id:'spider',n:'クモ',en:'spider',t:'あみものが とくい。マフラーも あめる。',p:{p:'#7d68a6',r:'#ff5a4a'},a:['..k.....','.k.k....','.k.kkkkk','k..kpppp','k.kppppp','.kkprrpp','kkkprwpr','k.kppppp','.kkpppkk','k.kppwkw','k..kpppp','.kkkkkkk','k..k.kpp','k.k..kkk','..k.....','........']},
{id:'dragon',boss:1,..._f('ドラゴン'),en:'dragon',t:'どうくつの ぬし。火は マシュマロを やくために つかう。'},
{id:'crab',n:'カニ',en:'crab',t:'いそいでいても、まっすぐは 歩かない。',p:{r:'#e8623a',o:'#f7b58a'},a:['.kk..k..','krk.krk.','krkkrrk.','krrrrrk.','.krrrk..','..kkk...','...kkkkk','.kkrrrrr','krrrrrrr','krrrwkrr','krrrkkrr','krrrrrrr','.krroook','kkkroooo','k.kkkkkk','k..k..k.']},
{id:'jellyfish',n:'クラゲ',en:'jellyfish',t:'行き先は、なみに まかせている。',p:{b:'#8fc7ef',v:'#5a93d6'},a:['........','....kkkk','..kkbbbb','.kbwwbbb','.kbwbbbb','kbbbbbbb','kbbbkbbb','kbbbkbbb','kbbbbbkk','kvvvvvvv','.kkkkkkk','.kvk.kvk','..kvkkvk','.kvk.kvk','..kvk.kv','...k...k']},
{id:'penguin',n:'ペンギン',en:'penguin',t:'空は とべないが、海の中では とんでいる。',p:{n:'#3a5a86',o:'#f2a134'},a:['....kkkk','..kknnnn','..knnnnn','.knnwwnn','.knwwwwn','.knwkwww','.knwkwww','.knwwwoo','.knnwwwo','kknnwwww','knknwwww','knknwwww','kkknwwww','..knnwww','..kkoook','...kkkkk']},
{id:'turtle',n:'カメ',en:'turtle',t:'おそいけれど、休まない。だから 先に つく。',p:{g:'#6cbf6a',h:'#9a6b3f',c:'#c9955a'},a:['........','....kkkk','...kgggg','...kgkgg','...kgkgg','...kggkk','.kkkkkkk','kkhhhhhh','khhcchhc','khcccchc','khhcchhc','khhhhhhh','kkkkkkkk','kggk....','kggk....','.kkk....']},
{id:'kraken',boss:1,..._f('クラーケン'),en:'kraken',t:'うみの ぬし。あくしゅは 8回 しないと 終わらない。'},
{id:'ghost',..._f('おばけ'),en:'ghost',t:'おどろかせるより、おどろくほうが 多い。'},
{id:'bones',n:'ガイコツ',en:'skeleton',t:'ぎゅうにゅうを 毎日 のんでいる。',p:{b:'#f3efe2'},a:['...kkkkk','..kbbbbb','.kbbbbbb','.kbbbbbb','.kbkkkbb','.kbkkkbb','.kbbkbbk','..kbbbbb','..kkbkbk','...kkkkk','.kk..kbb','kbk.kkkk','kbkkbbbb','.kk.kkkk','...kbk..','..kkkk..']},
{id:'pumpkin',n:'カボチャ',en:'pumpkin',t:'10月だけ、とても いそがしい。',p:{o:'#ef8a2c',q:'#c7641a',g:'#4c8a45'},a:['.......k','......kg','......kg','..kkkkkk','.koooqoo','kooooqoo','kookooqo','kokykoqo','kokkkoqo','koooooqk','kokooooo','kokykyky','kookkkkk','koooqooo','.kkooqoo','...kkkkk']},
{id:'blackcat',n:'くろねこ',en:'black cat',t:'よぶと 来ない。よばないと 来る。',p:{n:'#5a5378',e:'#ffe066',i:'#f28fb1'},a:['.kk.....','.knk....','.kinkkkk','.kinnnnn','knnnnnnn','knneeknn','knneeknn','knnnnnni','knknnnkn','.kknnnnn','...kkkkk','..knnnnn','..knnnww','..knnnww','..knnknn','..kkkkkk']},
{id:'maou',boss:1,..._f('まおう'),en:'demon king',t:'やしきの ぬし。ねる前に かならず 歯をみがく。'},
{id:'robot',..._f('ロボヘイ'),en:'robot',t:'まちがえた数を ぜんぶ おぼえている。やさしいので 言わない。'},
{id:'ufo',n:'ユーフォー',en:'UFO',t:'ちゅうしゃじょうを さがして 3周している。',p:{m:'#9fb4c6',g:'#8be0a4',q:'#5d7488'},a:['........','........','.....kkk','....kggg','...kgggg','...kggkg','...kggkg','...kgggg','..kkkkkk','.kmmmmmm','kmymmymm','kqqqqqqq','.kkkkkkk','....kqqq','.....kkk','........']},
{id:'star',n:'ほしのこ',en:'star',t:'ねがいごとは 1日 3つまで。',p:{y:'#ffd34d'},a:['.......k','......ky','......ky','.....kyy','kkkkkkyy','kyyyyyyy','.kyyyyyy','..kyykyy','...kykyy','...kyyyy','..kyyykk','..kyyyyy','.kyyyyyy','.kyyyykk','.kyykk..','.kkk....']},
{id:'alien',n:'うちゅうじん',en:'alien',t:'地球の ことばを べんきょう中。いまは 英語の 3級。',p:{g:'#8fd06a',v:'#7a5ab8'},a:['..k.....','.kgk....','..kk....','...kkkkk','.kkggggg','kggggggg','kgkkkggg','kgkwkkgg','kggkkkgg','.kgggggg','..kggggk','...kkggg','....kkkk','..kkvvvv','.kgkvvvv','.kkkkkkk']},
{id:'galaxy',boss:1,n:'ギンガロボ',en:'galaxy robot',t:'うちゅうの ぬし。でんちは 単3が 4本。',p:{m:'#7d8fd6',q:'#4d5aa0',c:'#7df0e0'},a:['k.....kk','kk..kkmm','kyk.kmmm','.kykkmmm','..kkmmmm','..kmkkkk','..kmkcck','..kmkkkk','..kkmmmk','kkkkkkkk','kmmkqqqq','kmmkqqcc','kqqkqqcc','kmmkkqqq','kkkkmmkk','...kkkk.']},
{id:'seal',n:'アザラシ',en:'seal',t:'氷の上で ごろごろ。起きているのか ねているのか、だれも 知らない。',p:{g:'#9fb3c4',r:'#f5a3b5'},a:['........','....kkkk','..kkgggg','.kgggggg','kggggggg','kggkkggg','kggkwggg','kggggwwk','kgggwwww','kggrwwww','kkggwwww','kgkggwww','kggkgggg','.kkkgggg','...kkkkk','........']},
{id:'polarbear',n:'シロクマ',en:'polar bear',t:'雪の日に かくれんぼをすると、ぜったいに 見つからない。',p:{b:'#f4f8fb',i:'#d3e1ea',r:'#f5a3b5'},a:['.kkk....','kbbbkkkk','kbrbbbbb','.kbbbbbb','.kbbbbbb','kbbkkbbb','kbbkwbbb','kbbbbiii','kbrbiikk','.kbbiiik','..kkbiii','.kbbkkkk','kbbbbbbb','kbbkbbbb','.kkbbbkk','...kkk..']},
{id:'snowfox',n:'ゆきギツネ',en:'snow fox',t:'雪に 足あとで 字を 書く。きのうは「おなか すいた」。',p:{o:'#a9cbe8',p:'#f5a3b5'},a:['.k......','.kk.....','.kok....','.kpokkkk','.kpooooo','.koooooo','kooooooo','kookkooo','kookwooo','kwwwoooo','.kwwwwwk','..kwwwww','...kkkkk','..koooww','..kookww','...kkkkk']},
{id:'reindeer',n:'トナカイ',en:'reindeer',t:'12月24日の夜だけ、かならず るすに している。',p:{a:'#8a5a34',f:'#b07a4a',t:'#e8cfa8',r:'#e4572e'},a:['a..a....','aa.a....','.aaa.a..','..aaaa..','...kkkkk','.kkkffff','kffkffff','.kkfffff','..kfkkff','..kfkwff','..kfffff','..kffttt','..kfttrr','..kfttrr','...ktttt','....kkkk']},
{id:'yeti',boss:1,n:'イエティ',en:'yeti',t:'ゆきのくにの ぬし。じつは こたつが 大すき。',p:{b:'#e6f1f8',v:'#7fa8cc',y:'#f2c14e'},a:['.yk.kkkk','.yykbbbb','.kbbbbbb','.kbbvvvv','.kbvvvvv','.kbvwkvv','.kbvkkvv','.kbvvvvv','kkbvkkkk','kbbvkwkk','kbbbvkkk','kbbkbbbb','kbbkbbbb','kvvkbbbb','.kkkbbkk','...kkkk.']}];
// まぼろし＝たたかうと出るのではなく、条件をみたすと自分から来る。c(今の数) が g に届いたら仲間
const SECRET=[
{id:'snowman',n:'ゆきだるま',en:'snowman',t:'とけないように、毎日 すこしずつ 来る。',h:'7日 あそぶ（つづけてでなくていい）',g:7,c:x=>x.days,p:{r:'#e4572e',b:'#3d6f9e',o:'#f2a134',i:'#dbeaf2'},a:['...kkkkk','...kbbbb','...krrrr','..kkkkkk','..kwwwww','..kwwkww','..kwwkww','..kwwwwo','..kiwwww','..krrrrr','.kwwrrww','.kwwwwww','kwwwwwwk','kwwwwwww','kiiwwwwk','.kkkkkkk']},
{id:'chest',n:'たからばこ',en:'treasure chest',t:'中みは、まちがえた分だけ ふえた たからもの。',h:'ホームの「リベンジ」で 勝つ',g:1,c:x=>x.rw,p:{b:'#9a5f34',h:'#c98a4a',r:'#d94f5a'},a:['........','..kkkkkk','.kyhhhhh','kyhhhhhh','kyhhwwhh','kyhhwkhh','kybbbbbb','kkkkkkkk','kwkwkwkw','krrrrrrr','kwkrrrrr','kkkkkkkk','kybbbbky','kybbbbkk','kybbbbbb','kkkkkkkk']},
{id:'lovebird',n:'ハートドリ',en:'lovebird',t:'2人で いると、歌いだす。',h:'「2人でたいせん」を 3回 する',g:3,c:x=>x.vs,p:{p:'#f6a5bf',r:'#e4567e',o:'#f2a134'},a:['...kk...','..krrk.k','..krrrkr','...krrrr','....krrr','.....krr','...kkkkk','..kppppp','.kpppppp','.kppkppp','.kppkppo','kkpppppo','krkppppp','krrkpppp','.kkkpppp','...kkokk']},
{id:'phoenix',n:'ふしちょう',en:'phoenix',t:'たおれても、もう一度 立つ。そのたびに 強くなる。',h:'🔥リベンジの問題に 30回 正解する',g:30,c:x=>x.rv,p:{r:'#f0572e',o:'#ffb02e'},a:['......k.','.....kok','k....kro','kk...kkr','kok.kkrr','kookkrrr','koorkrkr','krorkrrr','kroorkry','.krookrr','.kkrrkoo','..kkrkoo','...kkkoo','....krkk','...kokko','...kk.kk']},
{id:'kingjelly',n:'キングゼリー',en:'king jelly',t:'1つも まちがえない 日が、たまに ある。',h:'1つも まちがえずに 勝つ',g:1,c:x=>x.pf,p:{g:'#7fd6c2',r:'#e4572e'},a:['...ky.ky','...kyyyy','...kyryy','..kkkkkk','.kgggggg','kggggggg','kggwwggg','kgwwwwgg','kgwwkwgg','kgwwkwgg','kggwwggg','kggggggg','kggkkkkk','kggggggg','.kgkggkg','..k.kk.k']},
{id:'book',n:'ほんのせい',en:'book spirit',t:'おぼえた ことばだけが 書いてある 本。',h:'おぼえた語を 50 にする',g:50,c:x=>x.ok,p:{c:'#2f7fb8',t:'#fffdf0',r:'#f5a3b5'},a:['........','..kkkk..','kkttttkk','kcttttlk','kctttttk','kcttkttk','kcttkttk','kctttttk','kcrrtttk','kctttttk','kctllltk','kctttttk','kckkkktk','kccccckk','.kkkkkkk','........']},
{id:'owl',n:'ふくろうたんてい',en:'owl detective',t:'耳が とても いい。質問を さいごまで 聞いてから、ゆっくり 答える。',h:'「たんてい」で じけんを 4つ かいけつする',g:4,c:x=>x.dt,p:{h:'#7a5a3a',q:'#a9825a',f:'#b98d5e',b:'#efe0c4',o:'#f2a134'},a:['....kkkk','...khhhh','...khqhq','.kkkkkkk','..kfffff','.kfwwwff','.kwwwwwf','.kwwkkwf','.kwwkkwo','.kfwwwfo','.kffffff','.kqkfbfb','.kqkbfbf','.kqkffff','..kkffff','...kookk']},
{id:'gargoyle',n:'とうの まもりびと',en:'gargoyle',t:'塔の上で ずっと 待っていた。さいしょの ことばは「おそい！」。',h:'「ことばの塔」を 10階まで のぼる',g:10,c:x=>x.tw,p:{g:'#8f9bb0'},a:['..k.....','..kk....','..kgkkkk','..kggggg','k.kggggg','kkkgkkgg','kgkgkygg','kggkgggg','kggkgwkk','kggkgggg','.kgkkkkk','..kggggg','.kggkggg','.kggkggg','.kkkkggk','...kkkkk']},
{id:'unicorn',n:'ユニコーン',en:'unicorn',t:'ことばを 100こ 知っている人にしか 見えない。',h:'おぼえた語を 100 にする',g:100,c:x=>x.ok,p:{p:'#c3a6ff',r:'#f5a3b5'},a:['.......k','......ky','......ky','.kk...ky','.kwkkkyy','.kwwpppp','..kwwppp','..kwwwpp','..kwkwww','..kwkwww','..kwwwww','..kkwwww','...krrrr','...krkrr','...krrrr','....kkkk']}];
const KINDS=['ふつう','いろちがい','よぞら'];
for(const s of [...MON,...SECRET])if(s.a.length!==16||s.a.some(r=>r.length!==8))console.error('sprite',s.n,s.a.map(r=>r.length));
// 色ちがい・よぞら：絵は同じで、色だけ計算で変える
const PALV={};
function tint(hex,v){
  const n=parseInt(hex.slice(1),16),r=(n>>16)/255,g=(n>>8&255)/255,b=(n&255)/255,M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m;let l=(M+m)/2,s=d?d/(1-Math.abs(2*l-1)):0,h=!d?0:M===r?((g-b)/d+6)%6:M===g?(b-r)/d+2:(r-g)/d+4;h*=60;
  if(v===1){h=(h+150)%360;s=Math.max(.42,s);l=Math.min(.8,l)}else{h=225+(l>.6?-35:35)*Math.min(1,Math.abs(l-.5)*2.5);s=.55;l=.2+l*.5}
  return`hsl(${Math.round(h)} ${Math.round(s*100)}% ${Math.round(l*100)}%)`;
}
function variant(s,v){
  if(!v)return{...s,v:0};const p={};for(const k in s.p)p[k]=tint(s.p[k],v);
  if(v===2){p.k='#141b3a';p.w='#fff3a8';if(!s.p.y)p.y='#ffe27a'}
  return{...s,p,v,n:s.n};
}
const ALL=[0,1,2].flatMap(v=>MON.map((m,i)=>({...variant(m,v),key:m.id+(v?'+'+v:''),no:v*MON.length+i+1,area:Math.floor(i/5)}))).concat(SECRET.map((m,i)=>({...m,v:3,key:m.id,no:3*MON.length+i+1})));
const monOf=k=>ALL.find(m=>m.key===k);
