// Loads the game headless, starts a run and plays 60 turns. Prints 'ok 60 []' when clean.
const path=require('path');const GAME='file://'+(process.env.GAME?path.resolve(process.env.GAME):path.join(__dirname,'..','index.html'));const BALJS=path.join(__dirname,'bal.js');
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:430,height:860}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text())});await p.addInitScript(()=>{window.__NT=1});await p.goto(GAME);
const r=await p.evaluate(()=>{A.icon('🧝');render();for(let i=0;i<60;i++){try{endTurn();render()}catch(e){return 'ERR '+e.stack}}try{snd('sphinxQ');snd('equipJewel')}catch(e){return 'snd '+e.message}return 'ok '+R().turns});
console.log(r,errs.slice(0,5));await b.close()})()
