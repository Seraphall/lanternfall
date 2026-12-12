// Builds a standalone soundboard page that plays sounds with the game's own synth.
//   node tools/soundboard/build.js [sounds.json] [candidates.js] > soundboard.html
// sounds.json: [{"group":"Name","note":"optional","rows":[{"name":"..","desc":"..","play":[["Now","bash"],["A","myNewA"]]}]}]
// candidates.js (optional): plain JS that does Object.assign(SFX,{myNewA:()=>{...}}) using the engine helpers
// (tn, ns, thud, knock, ring, tick, bell, choir, organ, flame, crk, voice, swish, vb...).
// The audio engine is everything in index.html from "function wgStab" up to the "// ---- boss attacks drawn chunky" comment.
const fs=require('fs'),path=require('path');
const game=fs.readFileSync(path.join(__dirname,'..','..','index.html'),'utf8');
const a=game.indexOf('function wgStab('),b=game.indexOf('// ---- boss attacks drawn chunky');
if(a<0||b<0||b<a)throw new Error('engine markers not found in index.html');
const engine=game.slice(a,b);
const rows=JSON.parse(fs.readFileSync(process.argv[2]||path.join(__dirname,'sounds.json'),'utf8'));
const cand=process.argv[3]?fs.readFileSync(process.argv[3],'utf8'):'';
const tpl=fs.readFileSync(path.join(__dirname,'template.html'),'utf8');
process.stdout.write(tpl.replace('/*ENGINE*/',()=>'var G=null;\n'+engine+'\n'+cand).replace('/*ROWS*/',()=>JSON.stringify(rows)));
