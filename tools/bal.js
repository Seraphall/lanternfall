// injected into the game page: plays abstracted runs using the real combat code
window.BAL=(function(){
const CLR=()=>{for(const k of['opts','page','open','modal','qc','start','shrine','insp','shop','riddle','trc','ctp','fire','stx','sphS','lev','epm','smith','offer','ysra'])G[k]=null;G.over=G.over||false};
const W={war:{main:'str',alt:'sta'},rog:{main:'agi',alt:'sta'},mag:{main:'int',alt:'sta'}};
function spend(b){const p=G.p;while(p.pts>0){p.pts--;p.alloc=(p.alloc||0)+1;p[p.alloc%3===0?W[b].alt:W[b].main]++}}
function power(b){const ehp=maxHp()/(1-drOf(armV(),G.floor))/(1-dodgeCh());let off;
 if(b==='mag')off=boltDmg()*(1+.3*Math.min(1,maxMp()/(boltCost()*6)))+.3*meleeParts().reduce((a,q)=>a+q[1],0);
 else off=meleeParts().reduce((a,q)=>a+q[1],0)*(1+critCh());return off*Math.sqrt(ehp)}
function tryEq(it,b){if(!it||!it.s||it.use||it.key||it.fit)return false;const slots=it.s==='ring'?['ring1','ring2']:[it.s];let best=null,bp=power(b);
 for(const s of slots){if(s==='off'&&G.eq.main&&is2H(G.eq.main))continue;let ok=false;try{ok=canEq(it,s)}catch(_){ok=false}if(!ok)continue;
  const old=G.eq[s],o2=s==='main'&&is2H(it)?G.eq.off:null;G.eq[s]=it;if(o2)delete G.eq.off;const v=power(b);if(old)G.eq[s]=old;else delete G.eq[s];if(o2)G.eq.off=o2;if(v>bp*1.001){bp=v;best=s}}
 if(!best)return false;if(best==='main'&&is2H(it))delete G.eq.off;G.eq[best]=it;return true}
function lootFloor(b,S){const items=[];for(const k in G.objs){const o=G.objs[k];if(o&&o.t==='c'&&o.loot&&!o.mimic){items.push(...o.loot);o.loot=[];if(o.gold){G.gold=(G.gold||0)+o.gold;o.gold=0}}}
 for(const k in G.ground||{})items.push(...G.ground[k]);G.ground={};
 let pots=0;for(const it of items){if(it.use){pots++;continue}tryEq(it,b)}S.pots+=pots;return pots}
const P=()=>G.p;
function stepToward(tx,ty,avoid){const p=P();const par=new Map([[p.x+','+p.y,null]]),q=[[p.x,p.y]];let hit=null;
 while(q.length&&!hit){const[x,y]=q.shift();for(const[a,b]of N4G){const nx=x+a,ny=y+b,k=nx+','+ny;if(par.has(k))continue;if(Math.abs(nx-tx)+Math.abs(ny-ty)===0){par.set(k,[x,y]);hit=k;break}
  if(!free(nx,ny)&&!(G.objs[k]&&isDoorOpenable(G.objs[k])))continue;if(G.traps&&G.traps[k]&&trapKind(G.traps[k]))continue;if(avoid&&avoid(nx,ny))continue;par.set(k,[x,y]);q.push([nx,ny])}if(par.size>900)break}
 if(!hit)return false;let c=hit.split(',').map(Number);for(;;){const pr=par.get(c.join());if(pr[0]===p.x&&pr[1]===p.y)break;c=pr}move(c[0]-p.x,c[1]-p.y);return true}
function heal(S){const p=P();if(p.hp<maxHp()*.35&&p.hp<maxHp()){if(flaskN()>0){drinkFlask();S.flask++;return true}if(S.potLeft>0){S.potLeft--;S.potUsed++;p.hp=Math.min(maxHp(),p.hp+potHeal());return true}}return false}
function act(b,foes,S){const p=P();heal(S);CLR();
 const adj=foes.filter(e=>!e.bur&&!e.air&&!e.under&&Math.abs(e.x-p.x)+Math.abs(e.y-p.y)===1);
 if(b==='mag'){const t=boltTgt&&boltTgt();if(t&&p.mp>=boltCost()&&!(adj.length&&p.mp<boltCost()*2)){A.bolt();return}}
 if(adj.length){const e=adj.sort((a,c)=>a.hp-c.hp)[0];move(e.x-p.x,e.y-p.y);return}
 const tg=foes.filter(e=>!e.bur&&!e.air&&!e.under).sort((a,c)=>Math.abs(a.x-p.x)+Math.abs(a.y-p.y)-Math.abs(c.x-p.x)-Math.abs(c.y-p.y))[0];
 if(!tg||!stepToward(tg.x,tg.y))endTurn()}
function groups(){const L=G.en.filter(e=>!e.boss&&!e.obj&&!e.dorm&&!e.bossOf&&e.n!=='Mimic'&&!e.mimic&&!(G.safe&&G.safe[e.x+','+e.y]));const seen=new Set(),out=[];
 for(const e of L){if(seen.has(e))continue;const g=[e];seen.add(e);for(let i=0;i<g.length;i++)for(const o of L)if(!seen.has(o)&&Math.max(Math.abs(o.x-g[i].x),Math.abs(o.y-g[i].y))<=4){seen.add(o);g.push(o)}out.push(g)}return out}
function startNear(e,dmin){const D=new Map([[e.x+','+e.y,0]]),q=[[e.x,e.y]],c=[];while(q.length){const[x,y]=q.shift(),d=D.get(x+','+y);if(d>=dmin&&free(x,y)&&!(G.traps&&G.traps[x+','+y])){c.push([x,y]);if(c.length>6)break}if(d>=dmin+3)continue;for(const[a,b]of N4G){const nx=x+a,ny=y+b,k=nx+','+ny;if(D.has(k)||G.map[ny][nx]==='#'||(G.objs[k]&&!isDoorOpenable(G.objs[k])))continue;D.set(k,d+1);q.push([nx,ny])}}return c[0]||null}
function fight(b,g,S,tag){const p=P(),st=startNear(g[0],b==='mag'?4:3);if(!st)return 'skip';p.x=st[0];p.y=st[1];G.p.sneak=false;G.sneak=false;
 for(const e of g){e.sleep=0;e.alert=true;e.tx=p.x;e.ty=p.y;e.mem=8;e.inv=0}
 const h0=p.hp,mh=maxHp();let t=0;for(;t<120;t++){const live=g.filter(e=>G.en.includes(e));const near=G.en.filter(e=>e.alert&&!e.obj&&!e.dorm&&Math.abs(e.x-p.x)+Math.abs(e.y-p.y)<=8);
  const foes=[...new Set([...live,...near])];if(!foes.length)break;act(b,foes,S);if(G.over||p.hp<=0){if(S.god){S.wd=(S.wd||0)+1;(S.wdl=S.wdl||[]).push({f:G.floor,vs:g.map(e=>e.n).join('+'),by:R().last});G.over=false;p.hp=maxHp();continue}return 'dead'}}
 const taken=Math.max(0,h0-p.hp);S.fights.push({f:G.floor,n:g.length,names:g.map(e=>e.n),taken,frac:taken/mh,t,tag});return t>=120?'stall':'ok'}
function bossFight(b,S){const e=G.en.find(z=>z.boss);if(!e)return null;const A0=e.arena,p=P();let st=null;for(let y=A0.y0;y<=A0.y1&&!st;y++)for(let x=A0.x0;x<=A0.x1&&!st;x++)if(free(x,y)&&Math.max(Math.abs(x-e.x),Math.abs(y-e.y))===3)st=[x,y];if(!st)return null;
 p.x=st[0];p.y=st[1];p.hp=maxHp();p.mp=maxMp();e.alert=true;e.tx=p.x;e.ty=p.y;const fl0=flaskN();const inHit=(x,y)=>G.tele&&G.tele.o===e.n&&(G.tele.hit||G.tele.tiles).includes(x+','+y),inAny=(x,y)=>G.tele&&G.tele.o===e.n&&G.tele.tiles.includes(x+','+y);
 let t=0;for(;t<400&&G.en.includes(e);t++){CLR();heal(S);if(G.over||p.hp<=0)break;
  const mins=G.en.filter(z=>z.bossOf===e.n&&!z.obj&&!z.boss);let done=false;
  if(inHit(p.x,p.y)){const c=N4G.map(([a,c])=>[a,c,p.x+a,p.y+c]).filter(([,,x,y])=>free(x,y)&&!inHit(x,y));if(c.length){move(c[0][0],c[0][1]);done=true}}
  if(!done){const tg=(e.air||e.under||e.bur)?null:e;const adjM=mins.filter(z=>Math.abs(z.x-p.x)+Math.abs(z.y-p.y)===1);
   if(b==='mag'&&p.mp>=boltCost()&&boltTgt()){A.bolt()}
   else if(adjM.length&&(!tg||Math.abs(tg.x-p.x)+Math.abs(tg.y-p.y)>1)){move(adjM[0].x-p.x,adjM[0].y-p.y)}
   else if(tg&&Math.abs(tg.x-p.x)+Math.abs(tg.y-p.y)===1){move(tg.x-p.x,tg.y-p.y)}
   else if(tg){if(!stepToward(tg.x,tg.y,inAny))endTurn()}else{const m=mins[0];if(m&&Math.abs(m.x-p.x)+Math.abs(m.y-p.y)===1)move(m.x-p.x,m.y-p.y);else if(m){if(!stepToward(m.x,m.y,inAny))endTurn()}else endTurn()}}
  if(G.over||p.hp<=0)break}
 const r={f:G.floor,boss:e.n,won:!G.en.includes(e),dead:G.over||p.hp<=0,t,flaskUsed:fl0-flaskN(),hpLeft:Math.max(0,p.hp)/maxHp(),bossLeft:G.en.includes(e)?e.hp/e.mhp:0,lvl:p.lvl};S.bosses.push(r);return r}
function duels(b,S){const p=P(),f=G.floor;const snap={xp:p.xp,lvl:p.lvl,pts:p.pts,str:p.str,agi:p.agi,int:p.int,sta:p.sta,fl:p.fl,hp:p.hp,mp:p.mp,x:p.x,y:p.y,run:JSON.stringify(G.run),gold:G.gold};
 const en0=G.en;const names=[...new Set(FOES.filter(t=>t.m<=f&&t.n!=='Gargoyle').map(t=>t.n))];const out={};
 // a quiet open spot: the player's start
 for(const nm of names){const res=[];for(let k=0;k<3;k++){G.en=[];G.ground={};p.hp=maxHp();p.mp=maxMp();p.x=snap.x;p.y=snap.y;G.over=false;G.tele=null;
  let sp=null;const D=new Map([[p.x+','+p.y,0]]),q=[[p.x,p.y]];while(q.length&&!sp){const[x,y]=q.shift(),d=D.get(x+','+y);if(d===(b==='mag'?4:3)&&free(x,y)){sp=[x,y];break}for(const[a,c]of N4G){const nx=x+a,ny=y+c,kk=nx+','+ny;if(D.has(kk)||!free(nx,ny))continue;D.set(kk,d+1);q.push([nx,ny])}}
  if(!sp)break;const e=foe0(sp[0],sp[1],[],'='+nm);e.alert=true;e.tx=p.x;e.ty=p.y;e.mem=8;G.en.push(e);
  let t=0,pd=0;const h0=maxHp();for(;t<80&&G.en.includes(e);t++){const hb=p.hp;CLR();const adj=Math.abs(e.x-p.x)+Math.abs(e.y-p.y)===1&&!e.bur&&!e.air;
   if(b==='mag'&&p.mp>=boltCost()&&boltTgt&&boltTgt())A.bolt();else if(adj)move(e.x-p.x,e.y-p.y);else if(!stepToward(e.x,e.y))endTurn();
   if(G.over||p.hp<=0){pd=1;break}}
  res.push({lost:(h0-Math.max(0,p.hp))/h0,dead:pd,t,win:!G.en.includes(e)})}
  if(res.length)out[nm]={lost:res.reduce((a,r)=>a+r.lost,0)/res.length,dead:res.filter(r=>r.dead).length/res.length,t:res.reduce((a,r)=>a+r.t,0)/res.length,ehp:BH(f)}}
 G.en=en0;G.ground={};G.over=false;Object.assign(p,{xp:snap.xp,lvl:snap.lvl,pts:snap.pts,str:snap.str,agi:snap.agi,int:snap.int,sta:snap.sta,fl:snap.fl,hp:snap.hp,mp:snap.mp,x:snap.x,y:snap.y});G.run=JSON.parse(snap.run);G.gold=snap.gold;
 S.duels.push({f,lvl:p.lvl,mh:maxHp(),out})}
function run(diff,b,maxF,flow,god,duelF){try{FLOW=flow||0}catch(_){}G=G||{};G.diff=diff;G.hc=false;newGame();CLR();G.start=false;const S={god,duels:[],diff,b,fights:[],bosses:[],floors:[],pots:0,potLeft:0,potUsed:0,flask:0,death:null};
 for(let f=1;f<=maxF;f++){if(f>1){G.floor=f;G.bpk=null;build();G.p.fl=Math.min(flaskMax(),flaskN()+1)}CLR();
  const p=P();spend(b);lootFloor(b,S);if(duelF&&duelF.includes(f))duels(b,S);S.potLeft+=0;const pot0=S.pots;
  // potions found go to a stock used when the flask is dry
  S.potLeft=Math.min(S.potLeft+(S.pots-(S._pc||0)),6);S._pc=S.pots;
    const floor={f,lvl0:p.lvl,taken:0,healAvail:0,mh:maxHp(),fires:0,deaths:0,groups:0,eHP:0,eDmg:0,pDmg:0,bolt:0};
  const gs0=groups();floor.groups=gs0.length;const es=gs0.flat();floor.eHP=es.reduce((a,e)=>a+e.mhp,0)/Math.max(1,es.length);floor.eDmg=es.reduce((a,e)=>a+e.dmg,0)/Math.max(1,es.length);
  floor.pDmg=meleeParts().reduce((a,q)=>a+q[1],0);floor.bolt=boltDmg();floor.armDR=drOf(armV(),f);floor.dodge=dodgeCh();floor.crit=critCh();floor.adapt=adapt();
  const hpStart=p.hp;let usedFire=false;
  for(const g of gs0){if(g.every(e=>!G.en.includes(e)))continue;const hb=p.hp;const r=fight(b,g,S);spend(b);
   if(r==='dead'){S.death={f,by:R().last,vs:g.map(e=>e.n).join('+'),lvl:p.lvl};break}
   floor.taken+=Math.max(0,hb-p.hp);
   // a campfire on the floor gets used once, when it's worth it
   if(!usedFire&&p.hp<maxHp()*.5&&Object.values(G.objs).some(o=>o&&o.t==='f'&&!o.used)){usedFire=true;floor.fires++;p.hp=Math.min(maxHp(),p.hp+Math.round(maxHp()*.35));p.fl=flaskMax()}}
  floor.lvl1=p.lvl;floor.mh=maxHp();floor.hpEnd=p.hp/maxHp();floor.flaskEnd=flaskN();S.floors.push(floor);if(S.death)break;
  const bf=bossFight(b,S);if(bf&&bf.dead&&S.god){G.over=false;p.hp=maxHp();for(const z of [...G.en])if(z.bossOf||z.boss)G.en.splice(G.en.indexOf(z),1)}else if(bf&&bf.dead){S.death={f,by:bf.boss,vs:'boss',lvl:p.lvl};break}
  if(bf){p.hp=Math.max(p.hp,1)}}
 S.lvl=P().lvl;S.eq=Object.entries(G.eq).map(([k,i])=>k+':'+i.name).join(' | ');S.stats=['str','agi','int','sta'].map(k=>k+tot(k)).join(' ');return S}
return {run,groups,power,fight,P}})();
// smart boss bot: dodges every telegraph and hazard, takes out the phylactery first, clears minions that are on it, drinks early
window.BAL2=(function(){const B=window.BAL;
let ARN=null;const ok=(x,y)=>free(x,y)&&!(G.traps&&G.traps[x+','+y]&&trapKind(G.traps[x+','+y]))&&(!ARN||(x>=ARN.x0&&x<=ARN.x1&&y>=ARN.y0&&y<=ARN.y1));
const CLR=()=>{for(const k of['opts','page','open','modal','qc','start','shrine','insp','shop','riddle','trc','ctp','fire','stx','sphS','lev','epm','smith','offer','ysra'])G[k]=null};
function danger(e){const S=new Set(),now=R().turns;if(G.tele&&G.tele.o===e.n)for(const k of(G.tele.hit||G.tele.tiles))S.add(k);if(G.tele&&G.tele.o===e.n)for(const k of G.tele.tiles)S.add(k);
 for(const h of G.haz||[])if(h.at<=now+1)for(const k of h.tiles)S.add(k);for(const k in G.fireT||{})S.add(k);return S}
function bfsStep(goal,D,stopAdj){const p=G.p,st=p.x+','+p.y,par=new Map([[st,null]]),q=[[p.x,p.y]];let hit=null;
 while(q.length&&!hit){const[x,y]=q.shift();for(const[a,b]of N4G){const nx=x+a,ny=y+b,k=nx+','+ny;if(par.has(k))continue;const isG=goal(nx,ny);if(!ok(nx,ny)||(D.has(k)&&!isG)){if(!(stopAdj&&isG))continue}par.set(k,x+','+y);if(isG){hit=k;break}q.push([nx,ny])}if(par.size>800)break}
 if(!hit)return null;let c=hit;while(par.get(c)!==st)c=par.get(c);return c.split(',').map(Number)}
function fight(b,bi,S){const e=G.en.find(z=>z.boss);if(!e)return null;ARN=e.arena;const A0=e.arena,p=G.p;let st=null;for(let y=A0.y0;y<=A0.y1&&!st;y++)for(let x=A0.x0;x<=A0.x1&&!st;x++)if(free(x,y)&&Math.max(Math.abs(x-e.x),Math.abs(y-e.y))===3)st=[x,y];if(!st)return null;
 const by0={...(R().by||{})};p.x=st[0];p.y=st[1];p.hp=maxHp();p.mp=maxMp();p.fl=flaskMax();e.alert=true;e.tx=p.x;e.ty=p.y;let t=0,dmgT=0,hitsBy={};
 window.__TR=[];for(;t<500&&G.en.includes(e);t++){CLR();if(G.over||p.hp<=0)break;const D=danger(e),here=p.x+','+p.y,hp0=p.hp;{const ph0=G.en.find(z=>z.obj==='phyl');window.__TR.push([t,p.hp,e.hp,ph0?ph0.hp:'-',G.en.filter(z=>z.bossOf===e.n&&!z.obj&&!z.boss).length,e.down?'D':'',Math.abs(e.x-p.x)+Math.abs(e.y-p.y)].join(' '))}
  if(p.hp<maxHp()*.45&&flaskN()>0)drinkFlask();
  const mins=G.en.filter(z=>z.bossOf===e.n&&!z.boss&&!z.bur),ph=mins.find(z=>z.obj==='phyl'),live=mins.filter(z=>!z.obj),bossT=(!e.bur&&!e.air&&!e.under&&!e.down)?e:null;
  const d1=z=>Math.abs(z.x-p.x)+Math.abs(z.y-p.y);
  // 1. get out of anything about to land
  if(D.has(here)){const c=N4G.map(([a,c])=>[p.x+a,p.y+c]).filter(([x,y])=>ok(x,y)&&!D.has(x+','+y));if(c.length){c.sort((A1,B1)=>(bossT?Math.abs(A1[0]-bossT.x)+Math.abs(A1[1]-bossT.y):0)-(bossT?Math.abs(B1[0]-bossT.x)+Math.abs(B1[1]-bossT.y):0));move(c[0][0]-p.x,c[0][1]-p.y);continue}
   const s2=bfsStep((x,y)=>!D.has(x+','+y)&&ok(x,y),new Set(),false);if(s2){move(s2[0]-p.x,s2[1]-p.y);continue}}
  // 2. pick a target: phylactery, then anything hitting me, then the boss
  const adjL=live.filter(z=>d1(z)===1).sort((a,c)=>a.hp-c.hp);
  const nec=window.__NECF?live.filter(z=>(z.bn||z.n)==='Necromancer').sort((a,c)=>d1(a)-d1(c))[0]:null;let tg=nec||ph||(adjL.length>=2?adjL[0]:null)||bossT||adjL[0]||live.sort((a,c)=>d1(a)-d1(c))[0];
  if(!tg){endTurn();continue}
  if(b==='mag'&&p.mp>=boltCost()){BTG=tg;const bt=boltTgt&&boltTgt();if(bt===tg||(bt&&d1(tg)>5)){A.bolt();continue}}
  if(d1(tg)===1&&!D.has(here)){move(tg.x-p.x,tg.y-p.y);continue}
  if(adjL.length&&tg!==adjL[0]&&d1(tg)>3){move(adjL[0].x-p.x,adjL[0].y-p.y);continue}
  const s=bfsStep((x,y)=>Math.abs(x-tg.x)+Math.abs(y-tg.y)<=1&&ok(x,y),D,false);if(s){move(s[0]-p.x,s[1]-p.y);continue}
  if(adjL.length){move(adjL[0].x-p.x,adjL[0].y-p.y);continue}endTurn()}
 return {boss:e.n,won:!G.en.includes(e),dead:G.over||p.hp<=0,t,hpLeft:Math.max(0,p.hp)/maxHp(),flask:flaskMax()-flaskN(),bossLeft:G.en.includes(e)?Math.max(0,e.hp)/e.mhp:0,lvl:p.lvl,mh:maxHp(),last:R().last,by:Object.fromEntries(Object.entries(R().by||{}).map(([k,v])=>[k,v-(by0[k]||0)]).filter(([k,v])=>v>0)),phyl:!!G.en.find(z=>z.obj==='phyl')}}
function prog(diff,b,toF){try{FLOW=0}catch(_){}G=G||{};G.diff=diff;G.hc=false;newGame();CLR();G.start=false;
 // reuse the abstract run with god mode to reach the floor before
 const S=B.run(diff,b,toF,0,1,null);return JSON.stringify({G,uid})}
function bossAt(snap,bi,f,b){const o=JSON.parse(snap);G=o.G;uid=o.uid;for(const k of Object.keys(G))if(k[0]==='_'||G[k]&&typeof G[k]==='object'&&!Array.isArray(G[k])&&Object.keys(G[k]).length===0&&['vis','bb'].includes(k))delete G[k];delete G.vis;delete G.bb;G.echo=null;G._echo=null;G.floor=f;G.bpk=[f,bi];G.tele=null;G.over=false;build();G.en=G.en.filter(z=>z.boss||z.bossOf);G.haz=[];return fight(b,bi,{})}
return {prog,bossAt}})();
