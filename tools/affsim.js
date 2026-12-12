// Darkness affix combos at one floor. C=combos.json (array of arrays of affix ids, [] = none) B=war|rog|mag F=41 N=8 OUT=out.json node tools/affsim.js
// The bot steps off a tile when the Static warning shows.
const path=require('path');const GAME='file://'+(process.env.GAME?path.resolve(process.env.GAME):path.join(__dirname,'..','index.html'));const BALJS=path.join(__dirname,'bal.js');
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const build=process.env.B||'war',F=+(process.env.F||86),N=+(process.env.N||8);
const combos=JSON.parse(fs.readFileSync(process.env.C,'utf8'));
const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.addInitScript(()=>{window.__NT=1});await p.goto(GAME);await p.addScriptTag({path:BALJS});
await p.evaluate(({bld,F})=>{A.icon('🧝');window.snd=()=>{};window.sndAt=()=>{};window.afxList=()=>[];BAL.run('normal',bld,F,0,true,[]);
 {const _e=endTurn;let busy=0;window.endTurn=function(){const r=_e.apply(this,arguments);if(!busy&&G.stW&&G.stW===G.p.x+','+G.p.y&&!G.over){busy=1;try{for(const[a,c]of N4G)if(free(G.p.x+a,G.p.y+c)){move(a,c);break}}finally{busy=0}}return r}}window.__S=JSON.stringify({str:G.p.str,agi:G.p.agi,int:G.p.int,sta:G.p.sta,lvl:G.p.lvl,pts:G.p.pts});window.__EQ=G.eq;},{bld:build,F});
const out=[];const t0=Date.now();
for(const C of combos){const r=await p.evaluate(({C,F,N,bld})=>{window.afxList=()=>C;let dead=0,used=0,fl=0,stall=0,n=0;for(let i=0;i<N;i++){G.floor=F;G.afx=null;build();G.over=false;const P=G.p;P.hp=maxHp();P.mp=maxMp();P.fl=flaskN();P.burn=0;P.pois=0;P.chill=0;
 const S={fights:[],god:false};const gs=BAL.groups();for(const g of gs){P.hp=maxHp();P.fl=flaskN();P.burn=0;P.pois=0;P.chill=0;G.over=false;G.bg={};G.haz=[];const res=BAL.fight(bld,g,S,'');n++;if(res==='dead')dead++;else used+=1-Math.max(0,P.hp)/maxHp();if(res==='stall')stall++}}
 return {C:C.join('+')||'(none)',dead:+(dead/n).toFixed(3),hpUsed:+(used/Math.max(1,n-dead)).toFixed(3),n,stall}},{C,F,N,bld:build});out.push(r);process.stderr.write(JSON.stringify(r)+'\n')}
fs.writeFileSync(process.env.OUT,JSON.stringify(out));console.log('errs',errs.slice(0,3),'ms',Date.now()-t0);await b.close()})()
