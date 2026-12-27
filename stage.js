const fs=require('fs');
const files=['index.html','results.html','results.json','store.js','engine.js','store.css','DMSans_400Regular.woff','DMSans_700Bold.woff','OFL.txt','README.md'];
fs.mkdirSync('staging',{recursive:true});
for(const path of files)fs.cpSync(path,'staging/'+path,{recursive:true});
for(const path of ['index.html','results.html']){
 for(const [,target] of fs.readFileSync('staging/'+path,'utf8').matchAll(/(?:href|src)="([^"#]+)"/g)){
  if(!fs.existsSync('staging/'+target))throw Error('Missing local asset: '+target);
 }
}
