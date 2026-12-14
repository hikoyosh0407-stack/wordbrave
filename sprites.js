// ドット絵はすべて自作。左半分（8文字）を左右に反転して16×16にする。
const PAL={k:'#23313a',w:'#ffffff',s:'#ffd7b0',m:'#c4573c',y:'#f2b134',d:'#5a6d77',l:'#c9d6dc'};
const HERO=[
'....kkkk','..kkhhhh','.khhhhhh','.khhhhhh','.kbbbbbb','.khsssss','.kssksss','.kssksss','..ksssss','..kkssmm','.kcckkkk','kccccccy','ksckcccy','.kkkcccc','..kpppkk','..kkkk..'];
const rep=(b,o)=>b.map((r,i)=>o[i]||r);
const HEROES={
brave:{n:'ゆうしゃ',a:HERO,p:{h:'#7a4a2b',b:'#e4572e',c:'#1f78b4',p:'#3d4f5a'}},
ninja:{n:'にんじゃ',a:rep(HERO,{1:'..kkcccc',2:'.kcccccc',3:'.kcccccc',4:'.kbbbbbb',5:'.kcsssss',6:'.kcsksss',7:'.kcsssss',8:'..kccccc',9:'..kkcccc'}),p:{b:'#e4572e',c:'#4b4f8c',p:'#34376b'}},
mage:{n:'まほう',a:rep(HERO,{0:'.......k',1:'......kc',2:'.....kcc',3:'...kkccy',4:'kkkccccc',5:'.kkkkkkk'}),p:{h:'#e8c35a',c:'#8a4fa3',p:'#5f3473'}},
knight:{n:'きし',a:rep(HERO,{0:'...kkkkr',1:'..kllllr',2:'.kllllll',3:'.kllllll',4:'.klkkkkk',5:'.klkssss',6:'.klksskk',7:'.klkssss',8:'..klllll',9:'..kkllll'}),p:{r:'#e4572e',c:'#8fa3ad',p:'#5a6d77'}},
cat:{n:'ねこ',a:rep(HERO,{0:'.kk.....',1:'.kfkkkkk',2:'.kffffff',3:'.kffffff',4:'.kffffff',5:'.kffffff',6:'.kffkfff',7:'.kffkfff',8:'..kfffmm',9:'..kkffff',12:'kfckcccy'}),p:{f:'#f0a04b',c:'#2c9a5b',p:'#b56f28'}},
robo:{n:'ロボ',a:rep(HERO,{0:'.......y',1:'..kkkkkk',2:'.kbbbbbb',3:'.kbkkkkk',4:'.kbkkkkk',5:'.kbkgkkk',6:'.kbkgkkk',7:'.kbkkkkk',8:'.kbbbbbb',9:'..kkkkkk',12:'kbckcccy'}),p:{b:'#9fb4bf',g:'#7df0b2',c:'#e07a3f',p:'#5a6d77'}},
girl:{n:'アーチャー',a:rep(HERO,{4:'.khhyhhh',5:'.khhssss',6:'khhsksss',7:'khhsksss',8:'khksssss',9:'khkkssmm'}),p:{h:'#d9703a',b:'#f2b134',c:'#2c9a5b',p:'#6a4a35'}}};
const FOES=[
{n:'ゼリー',p:{g:'#f28fb1'},a:['........','...kkkkk','..kggggg','.kgggggg','.kggggww','.kgggwww','.kgggwwk','.kgggwwk','.kgggwww','.kggggww','.kgggggg','.kggkkkk','.kgggggg','.kgkggkg','.kk.kk.k','........']},
{n:'コウモリ',p:{p:'#6f5a9e',y:'#ffe066'},a:['k.......','kk...k..','kpk..kk.','kppk.kpk','kpppkppp','kppppppp','kpppppyk','kpppppyk','kpkppppp','kk.kppkw','k...kpkk','.....kpp','......kk','........','........','........']},
{n:'キノコ',p:{r:'#d94f3a',t:'#f4e3c1'},a:['....kkkk','..kkrrrr','.krrwwrr','krrrwwrr','krrrrrrr','krwwrrrw','krwwrrrw','.kkkkkkk','..kttttt','..kttktt','..kttktt','..kttttt','..kttkkk','..kttttt','...kkkkk','........']},
{n:'おばけ',p:{v:'#e7ecff',r:'#f5a3b5'},a:['....kkkk','..kkvvvv','.kvvvvvv','.kvvvvvv','kvvvkkvv','kvvvkkvv','kvvvvvvv','kvvrvvvv','kvvvvvkk','kvvvvvkk','kvvvvvvv','kvvvvvvv','kvvvvvvv','kvvkvvvk','kvk.kvk.','kk...k..']},
{n:'サボテン',p:{g:'#4fa85c',r:'#f28fb1',t:'#c9794a'},a:['......rr','.....rrr','.....kkk','....kggg','kkk.kggg','kgk.kgkg','kgk.kgkg','kggkkggg','kgggkggk','.kkkkggg','....kggg','....kggg','....kggg','..kkkkkk','..kttttt','...kkkkk']},
{n:'ロボヘイ',p:{b:'#8fb6c9',c:'#ff6b4a'},a:['.......y','......kk','...kkkkk','..kbbbbb','..kbkkkk','..kbkcck','..kbkkkk','..kbbbbb','..kkkkkk','kkkbbbbb','kbkbbbyy','kbkbbbyy','kkkbbbbb','..kkkkkk','..kbbk..','..kkkk..']},
{n:'ゴーレム',p:{g:'#a08f7a',o:'#7f705e'},a:['...kkkkk','..kggggg','..kgoggg','..kgkkgg','..kgwkgg','..kggggg','..kgkkkk','kkkkkkkk','kggkgggg','kggkgogg','kgokgggg','kggkggoo','kkkkgggg','..kggggk','..kggok.','..kkkkk.']}];
const BOSSES=[
{n:'ドラゴン',p:{d:'#c8452f',b:'#f4c36a',o:'#8f2c1c'},a:['.k...k..','.kk..kk.','.kykkkyk','..kddddd','.kdddddd','.kdwkddd','.kdwkddd','kddddddd','kddkdddd','kdwwwwww','.kkkkkkk','koodbbbb','kookbbbb','kk.kbbbb','..kddkkk','..kkkk..']},
{n:'まおう',p:{v:'#6a3f8f',r:'#ff5a4a',c:'#3b2352'},a:['k......k','ky....ky','kyk..kkk','kyykkvvv','.kyvvvvv','..kvvvvv','..kvrrvv','..kvvrrv','..kvvvvv','..kvwkwk','.kkkvvvv','kcccckkk','kcccccyy','kccccccy','kccccccc','.kkkkkkk']},
{n:'クラーケン',p:{g:'#2f9c95',o:'#1d6f6a'},a:['....kkkk','..kkgggg','.kgggggg','.kgggogg','kggggggg','kggwwggg','kggwkggg','kggwkggg','kggggggg','kgggggkk','.kgggggg','kkkgkggk','kgkgkggk','kgkgkgkg','kkkgkgkk','..kkkkk.']}];
for(const s of [...Object.values(HEROES),...FOES,...BOSSES])if(s.a.length!==16||s.a.some(r=>r.length!==8))console.error('sprite',s.n,s.a.map(r=>r.length));
function sprite(s,size){
  const c=document.createElement('canvas');
  if(s.img){c.width=c.height=48;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
    paint(g,{a:s.body.a.map((r,i)=>i<10?'........':r),p:s.body.p},3);
    const im=new Image();im.onload=()=>{g.drawImage(im,5,0,38,32)};im.src=s.img;}
  else{c.width=c.height=16;paint(c.getContext('2d'),s,1)}
  c.style.width=c.style.height=size+'px';c.setAttribute('role','img');c.setAttribute('aria-label',s.n||'キャラ');return c;
}
function paint(g,s,z){s.a.forEach((r,y)=>{[...r].forEach((ch,x)=>{if(ch==='.')return;g.fillStyle=s.p[ch]||PAL[ch]||'#f0f';g.fillRect(x*z,y*z,z,z);g.fillRect((15-x)*z,y*z,z,z)})})}
