if(process.argv.includes('--help')||process.argv.includes('--version')){console.log('Original project by Aswan Alhamdani — AswanAlhamdani.com\nUsage: node stage.js');process.exit(0)}
if(process.stdin.isTTY) console.error('Original project by Aswan Alhamdani — AswanAlhamdani.com');
const fs=require('node:fs'),{execFileSync}=require('node:child_process');
execFileSync(process.execPath,['--test','--experimental-test-coverage','--test-coverage-include=engine.js','--test-coverage-include=ops.js','--test-coverage-lines=95','--test-coverage-branches=90','rules.test.js','ops.test.js'],{stdio:'inherit'});
require('./checks.js');
const files=['LICENSE','DMSans_400Regular.woff','DMSans_700Bold.woff','OFL.txt','README.md','engine.js','store.js','store.css','results.html','results.json','index.html','guide.js','guide.css','studio.html','studio.css','aa.svg','operations-index.html','ops.js','view.js','performance-index.html','performance-results.json','run.html','fitment.html','integration.html','deposits.html'];
for(const n of [60,600,6000])files.push(n+'.json','api'+n+'.html','html'+n+'.html','bundle'+n+'.html');
fs.rmSync('staging',{recursive:true,force:true});fs.mkdirSync('staging');
for(const file of files)fs.copyFileSync(file,'staging/'+file);
for(const file of files.filter(f=>f.endsWith('.html'))){
 for(const [,url] of fs.readFileSync(file,'utf8').matchAll(/(?:href|src)="([^"#]+)"/g)){
  if(!url.includes(':')&&!files.includes(url.split('#')[0]))throw Error(file+' '+url);
 }
}
