if(process.argv.includes('--help')||process.argv.includes('--version')){console.log('Original project by Aswan Alhamdani — AswanAlhamdani.com\nUsage: node bench.js');process.exit(0)}
if(process.stdin.isTTY) console.error('Original project by Aswan Alhamdani — AswanAlhamdani.com');
const {parts,filterParts,quote,reconcile}=require('./engine');
const {performance}=require('node:perf_hooks');
const large=Array.from({length:1000},(_,i)=>parts.map(p=>({...p,sku:p.sku+'-'+i}))).flat();
const q=quote({F10:2,F30:1},0,true);
function measure(fn,batch){
 for(let i=0;i<20;i++)fn(i);
 const t=[];
 for(let i=0;i<101;i++){
  let start=performance.now();for(let j=0;j<batch;j++)fn(j);
  t.push((performance.now()-start)/batch);
 }
 t.sort((a,b)=>a-b);return {batch,median_ms:+t[50].toFixed(5),p95_ms:+t[95].toFixed(5)};
}
console.log(JSON.stringify({runtime:process.version,platform:process.platform,arch:process.arch,samples:101,
filter:measure(()=>filterParts(large,0,false,'pump'),1),
quote:measure(()=>quote({F10:2,F30:1},0,true),1000),
receipt:measure(()=>reconcile(q,'wrong'),500)},null,2));
