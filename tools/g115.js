// Old Guardian (floor 115) check, run in parallel processes.
// Seeds one guardian per build from a bot run to 115, then each build fights each guardian N times.
// Also reports duels at floors 15 and 100 from the same runs.
// Usage: N=2 P=4 OUT=g.json node tools/g115.js     (BUILDS='war,rog,mag', D=normal)
// "taken" = all damage taken in the fight / max HP (the calibration number); "net" = HP missing at the end, after the flask.
const path=require('path'),fs=require('fs'),os=require('os'),{spawn}=require('child_process');
const GAME='file://'+(process.env.GAME?path.resolve(process.env.GAME):path.join(__dirname,'..','index.html')),BALJS=path.join(__dirname,'bal.js');
const D=process.env.D||'normal';
if(process.env.G115_WORKER){(async()=>{const {chromium}=require('playwright');const br=await chromium.launch();const p=await br.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const guard=process.env.GUARD?fs.readFileSync(process.env.GUARD,'utf8'):null;
 await p.addInitScript(([g,d])=>{window.__NT=1;try{localStorage.clear();if(g)localStorage.setItem('lf_g115',JSON.stringify({[d]:JSON.parse(g)}))}catch(_){}},[guard,D]);
 await p.goto(GAME);await p.addScriptTag({path:BALJS});
 const r=await p.evaluate(([b,d])=>{A.icon('🧝');window.snd=()=>{};window.sndAt=()=>{};window.g115Cine=()=>{};window.g115Face=e=>{e.alert=true;G.g115.fc=1;G.cine=0};
  let t0=null;const _b=window.build;window.build=function(){const v=_b.apply(this,arguments);if(G.floor===115)t0=R().taken;return v};
  const S=BAL.run(d,b,115,0,true,[15,100]);const bf=S.bosses.find(x=>x.f===115)||null,mh=maxHp(),avg=(o,k)=>Object.values(o).reduce((a,x)=>a+x[k],0)/Object.keys(o).length;
  return {b,lvl:S.lvl,mh,guard:!!(G.g115&&!G.g115.empty),taken:t0==null||!bf?null:(R().taken-t0)/mh,net:bf?1-bf.hpLeft:null,won:bf?bf.won:null,dead:bf?bf.dead:null,
   duels:S.duels.map(x=>({f:x.f,lost:avg(x.out,'lost'),dead:avg(x.out,'dead')})),snap:g115Snap()}},[process.env.B,D]);
 r.errs=errs.slice(0,3);fs.writeFileSync(process.env.WOUT,JSON.stringify(r));await br.close()})().catch(e=>{console.error(e);process.exit(1)});return}
const BUILDS=(process.env.BUILDS||'war,rog,mag').split(','),N=+(process.env.N||2),PAR=+(process.env.P||Math.max(1,os.cpus().length));
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'g115-'));let k=0;
const job=(b,guard)=>new Promise(res=>{const out=path.join(tmp,`${k++}.json`);const c=spawn(process.execPath,[__filename],{env:{...process.env,G115_WORKER:'1',B:b,GUARD:guard||'',WOUT:out},stdio:['ignore','ignore','inherit']});
 c.on('exit',()=>{let r;try{r=JSON.parse(fs.readFileSync(out,'utf8'))}catch(e){r={b,err:'no result'}}r.vs=guard?path.basename(guard,'.json'):null;process.stderr.write(`${b}${r.vs?' vs '+r.vs:''} done\n`);res(r)})});
async function pool(tasks){const out=[];let i=0;await Promise.all(Array.from({length:Math.min(PAR,tasks.length)},async()=>{while(i<tasks.length){const j=i++;out[j]=await tasks[j]()}}));return out}
const mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:NaN,pc=x=>(100*x).toFixed(1)+'%';
(async()=>{const seeds=await pool(BUILDS.map(b=>()=>job(b)));
 for(const s of seeds)if(s.snap)fs.writeFileSync(path.join(tmp,s.b+'.json'),JSON.stringify(s.snap));
 const T=[];for(const b of BUILDS)for(const g of BUILDS)for(let i=0;i<N;i++)T.push(()=>job(b,path.join(tmp,g+'.json')));
 const F=await pool(T),all=[...seeds,...F],ok=F.filter(r=>r.guard&&r.taken!=null);
 for(const f of [15,100]){const v=all.flatMap(r=>(r.duels||[]).filter(d=>d.f===f).map(d=>({b:r.b,...d})));
  console.log(`floor ${f} duels: ${pc(mean(v.map(d=>d.lost)))} lost`,BUILDS.map(b=>`${b} ${pc(mean(v.filter(d=>d.b===b).map(d=>d.lost)))}`).join(' '),`dead ${pc(mean(v.map(d=>d.dead)))}`)}
 console.log(`Old Guardian: ${pc(mean(ok.map(r=>r.taken)))} taken, ${pc(mean(ok.map(r=>r.net)))} net, won ${ok.filter(r=>r.won).length}/${ok.length}, died ${ok.filter(r=>r.dead).length}`);
 console.log(' by player:',BUILDS.map(b=>`${b} ${pc(mean(ok.filter(r=>r.b===b).map(r=>r.taken)))}`).join(' '));
 console.log(' by guardian:',BUILDS.map(g=>`${g} ${pc(mean(ok.filter(r=>r.vs===g).map(r=>r.taken)))}`).join(' '));
 const errs=all.flatMap(r=>r.errs||[]);console.log('errs',errs.slice(0,5));
 if(process.env.OUT)fs.writeFileSync(process.env.OUT,JSON.stringify(all.map(({snap,...r})=>r)));fs.rmSync(tmp,{recursive:true,force:true})})();
