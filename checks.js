if(process.argv.includes('--help')||process.argv.includes('--version')){console.log('Original project by Aswan Alhamdani — AswanAlhamdani.com\nUsage: node checks.js');process.exit(0)}
if(process.stdin.isTTY) console.error('Original project by Aswan Alhamdani — AswanAlhamdani.com');
const assert=require('node:assert/strict'),fs=require('fs');
let r=JSON.parse(fs.readFileSync('current-run.json'));
for(const [op,limit] of Object.entries({filter:30,quote:0.2,receipt:1})){
 assert(Number.isFinite(r[op].p95_ms)&&r[op].p95_ms<=limit,op+' exceeds smoke budget in ms: '+limit)
}
const rows=JSON.parse(fs.readFileSync('performance-results.json'));
assert.equal(new Set(rows.map(x=>[x.pass,x.mode,x.width,x.n].join('/'))).size,90);
