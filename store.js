'use strict';
const app=document.getElementById('app'), by=id=>document.getElementById(id);
const money=c=>'$'+(c/100).toFixed(2);
let truck=0,garage=[0],cart={},dealer=false,defer=false,show=false,term='',brand='',category='',sku='F10',page='shop',response='ok';
try{
 const saved=JSON.parse(localStorage.getItem('shift36'));
 if(saved&&Array.isArray(saved)&&saved.length&&saved.every(n=>Number.isInteger(n)&&trucks[n])){garage=saved;truck=saved[0]}
}catch(e){}
function save(n){
 truck=n;garage=[n,...garage.filter(v=>v!==n)];
 try{localStorage.setItem('shift36',JSON.stringify(garage))}catch(e){}
}
const option=(x,y,a)=>'<option value="'+x+'" '+(x===a?'selected':'')+'>'+y+'</option>';
const vehicle=()=>'<label>My garage<select id="truck">'+trucks.map((t,i)=>option(i,t+(garage.includes(i)?' +':''),truck)).join('')+'</select></label>';
const pricing=()=>'<label>Price list<select id="pricing">'+option(0,'Retail',+dealer)+option(1,'Dealer · 10% off parts',+dealer)+'</select></label>';
const price=p=>dealer?Math.round(p.price*.9):p.price;
const go=(where,label,style='')=>'<button class="'+style+'" data-go="'+where+'">'+label+'</button>';
const check=(id,text,on)=>'<label><input type="checkbox" id="'+id+'" '+(on?'checked':'')+'> '+text+'</label>';
function art(p){
 const rib=Array.from({length:9},(_,i)=>'<path d="M'+(104+i*11)+' 65v61"/>').join('');
 const can='<rect x="86" y="55" width="135" height="80" rx="16" fill="#a5c2d1"/><g stroke="#65899d">'+rib+'</g><rect x="78" y="49" width="20" height="92" rx="6" fill="#264558"/><rect x="211" y="49" width="20" height="92" rx="6" fill="#264558"/>';
 const pump='<path d="M44 84h48v22H44zM227 80h52v30h-52zM144 33h26v30h-26z" fill="#97aab6"/>'+can+'<rect x="115" y="55" width="70" height="80" fill="#175673"/><path d="M125 96h50" stroke="#76f1c6" stroke-width="7"/>';
 const rotor='<circle cx="160" cy="93" r="65" fill="#a5c2d1"/><circle cx="160" cy="93" r="49" stroke="#264558" stroke-dasharray="12 7" stroke-width="17" fill="#637e91"/><circle cx="160" cy="93" r="24" fill="#d4e3ec"/><circle cx="160" cy="93" r="11" fill="#25485d"/>';
 const towel=[0,1,2].map(i=>'<rect x="75" y="'+(103-i*25)+'" width="170" height="32" rx="13" fill="'+['#147766','#4ab39f','#89dfce'][i]+'"/>').join('');
 return '<div class="art"><svg aria-hidden="true" viewBox="0 0 320 185"><ellipse cx="160" cy="158" rx="95" ry="7" fill="#c8d8df"/><g transform="rotate(-12 160 93)" stroke="#223f54" stroke-width="2">'+(p.family==='Alternator'?rotor:p.family==='Fuel pump'?pump:p.truck==='all'?towel:can)+'</g></svg></div>';
}
function selectFilter(id,label,field,val){
 return '<label>'+label+'<select id="'+id+'">'+option('','All',val)+[...new Set(parts.map(p=>p[field]))].map(v=>option(v,v,val)).join('')+'</select></label>';
}
function catalog(){
 app.innerHTML='<div class="hero"><div><small>Diesel parts / 01</small><h1>Find the right fit.</h1><p>Start with a remanufactured pump. Defer its deposit, then switch trucks in the cart to see which rules change.</p>'+go('quick','Try the pump scenario →','mint')+'</div><div>'+vehicle()+'<p>+ Saved on this device when storage is available.</p>'+pricing()+'</div></div><div class="tools"><label>Search parts<input type="search" id="search" placeholder="Part, brand or SKU"></label>'+selectFilter('brand','Brand','brand',brand)+selectFilter('category','Category','family',category)+'</div><div class="row">'+check('all','Include mismatches and unknown fitment',show)+go('clear','Clear filters')+'</div><div id="results"></div>';
 by('search').value=term;results();
}
function results(){
 const list=filterParts(parts,truck,show,term,brand,category);
 let html='';
 for(const status of ['Fits','Universal','Mismatch','Unconfirmed']){
   const groups=new Map();
   for(const p of list.filter(p=>fit(p,truck)===status)){
     const key=p.family+p.truck;
     if(!groups.has(key))groups.set(key,[]);
     groups.get(key).push(p);
   }
   if(!groups.size)continue;
   html+='<h2>'+({Fits:'Fits your truck',Universal:'Universal supplies',Mismatch:'For other trucks',Unconfirmed:'Fitment unconfirmed'})[status]+'</h2><div class="grid">';
   for(const group of groups.values()){
     const p=group[0];
     html+='<article>'+art(p)+'<small>'+p.brand+' / '+status+'</small><h3>'+p.family+'</h3><p>'+ (trucks[p.truck]||status)+' · '+group.length+' option'+(group.length===1?'':'s')+'</p><div class="row"><b>'+(group.length>1?'From ':'')+money(Math.min(...group.map(price)))+'</b><button class="primary" data-part="'+p.sku+'" aria-label="View '+p.family+' '+p.sku+'">View part →</button></div></article>';
   }
   html+='</div>';
 }
 by('results').innerHTML=html||'<p class="box">No matches. Clear the filters or change the truck.</p>';
}
function product(){
 const p=lookup(sku),status=fit(p,truck),family=parts.filter(x=>x.family===p.family&&x.truck===p.truck);
 app.innerHTML=go('shop','← Catalog')+'<div class="pair">'+art(p)+'<article class="box"><small>'+p.brand+' / '+sku+'</small><h1>'+p.family+'</h1>'+vehicle()+'<p class="'+(['Fits','Universal'].includes(status)?'ok':'warn')+'">'+status+' · '+(trucks[p.truck]||(status==='Universal'?'All vehicles':'Application missing. Purchase blocked.'))+'</p><label>Configuration<select id="variant">'+family.map(v=>option(v.sku,v.type+' · '+v.sku,sku)).join('')+'</select></label><div class="row"><b class="price">'+money(price(p))+'</b>'+p.stock+' in stock</div><p>'+(p.core?money(p.core)+' refundable deposit per unit. '+(p.defer?'Deferral available in cart.':'Due with the part.'):'No deposit required.')+'</p><button id="add" class="primary" '+(status==='Unconfirmed'||(cart[sku]||0)>=p.stock?'disabled':'')+'>'+(status==='Unconfirmed'?'Fit unknown':!p.stock?'Out of stock':(cart[sku]||0)>=p.stock?'Stock limit reached':status==='Mismatch'?'Add with warning':'Add to cart')+'</button></article></div>';
}
function basket(q){
 const has=Object.keys(cart).length;
 const lines=Object.entries(cart).map(([k,n])=>{
  const p=lookup(k);
  return '<div class="line"><div><small>'+k+' · '+fit(p,truck)+'</small><b>'+p.family+' / '+p.type+'</b><br>'+money(price(p)*n)+(p.core?'<br>↳ '+money(p.core*n)+' deposit '+(defer&&p.defer?'deferred':'due'):'')+'</div><div><button aria-label="Decrease '+k+'" data-less="'+k+'">−</button> '+n+' <button aria-label="Increase '+k+'" data-more="'+k+'" '+(n===p.stock?'disabled':'')+'>+</button> <button data-remove="'+k+'">Remove</button></div></div>';
 }).join('');
 const warning=q.warnings.length?'<p class="warn">Vehicle mismatch · '+q.warnings.join(', ')+' does not fit this truck. Confirm before continuing.</p>':'';
 const canDefer=Object.keys(cart).some(k=>lookup(k).defer);
 app.innerHTML=go('shop','← Keep shopping')+'<h1 style="margin-top:22px">'+(page==='cart'?'Your cart':'Review order')+'</h1><div class="pair"><div class="box">'+vehicle()+pricing()+warning+(lines||'Your cart is empty.')+'</div><div class="box"><small>USD / Simulation</small>'+(canDefer?check('defer','Defer eligible deposits until the return deadline',defer):'')+'<div class="line">Due now <b class="price">'+money(q.order.total)+'</b></div><div class="line">Deferred <b>'+money(q.later)+'</b></div><p>Return the old part to clear its deposit. Shipping and tax are excluded.</p>'+(has?(page==='cart'?go('checkout','Simulate checkout →','primary'):'<p>Sample delivery · Workshop pickup<br>Payment · Test authorization</p>'+go('receipt',warning?'Confirm mismatch and simulate order':'Simulate order','primary')+go('cart','Edit cart')):'')+'</div></div>';
}
function receipt(q){
 const r=reconcile(q,response);
 const msg={matched:'Matched · Release for fulfillment',duplicate:'Duplicate · Hold fulfillment',missing:'Timeout · Query the ERP before retrying',lines:'Wrong SKU · Hold fulfillment',deposit:'Deferred deposit missing · Hold fulfillment'};
 app.innerHTML='<small>Simulated order / '+q.order.ref+'</small><h1>Order reconciliation</h1><p>Review the same order under different ERP responses. Nothing is submitted.</p><div class="pair"><div class="box"><h3>Storefront → ERP</h3>'+q.order.lines.map(l=>'<div class="line">'+l.qty+' × '+l.sku+'<b>'+money(l.unit*l.qty)+'</b></div>').join('')+'<div class="line">Due now <b>'+money(q.order.total)+'</b></div><div class="line">Deferred <b>'+money(q.later)+'</b></div>'+go('cart','Edit sample')+go('fresh','New order')+'</div><div class="box"><label>Simulate ERP response<select id="response">'+Object.entries({ok:'One matching order',timeout:'No response',duplicate:'Duplicate receipt',wrong:'Same amount, wrong part',...(q.later?{lost:'Lost deferred deposit'}:{})}).map(([k,v])=>option(k,v,response)).join('')+'</select></label><p id="decision" role="status" class="'+(r.decision==='matched'?'ok':'warn')+'">'+msg[r.decision]+'</p><details><summary>Inspect order and receipts</summary><pre>'+JSON.stringify(r,null,2)+'</pre></details></div></div>';
}
function render(move=true){
 if(!Object.keys(cart).some(k=>lookup(k).defer))defer=false;
 const q=quote(cart,truck,defer,dealer);
 by('basket').textContent='Cart ('+Object.values(cart).reduce((a,b)=>a+b,0)+')';
 if(page==='shop')catalog();else if(page==='product')product();else if(page==='receipt')receipt(q);else basket(q);
 if(move){app.focus();window.scrollTo(0,0)}
}
function clearFilters(){brand=term=category='';show=false}
document.addEventListener('input',e=>{if(e.target.id==='search'){term=e.target.value;results()}});
document.addEventListener('change',e=>{
 const {id,value,checked}=e.target;
 switch(id){
 case 'truck':save(+value);break;
 case 'pricing':dealer=value==='1';break;
 case 'variant':sku=value;break;
 case 'brand':brand=value;break;
 case 'category':category=value;break;
 case 'all':show=checked;break;
 case 'defer':defer=checked;break;
 case 'response':response=value;break;
 default:return;
 }
 render(false);if(by(id))by(id).focus({preventScroll:true});
});
document.addEventListener('click',e=>{
 const b=e.target.closest('button,a[data-go]');if(!b||b.disabled)return;
 const {part,go,more,less,remove}=b.dataset;
 e.preventDefault();
 if(b.id==='reset'||go==='fresh'){
  cart={};clearFilters();page='shop';
  if(b.id==='reset'){garage=[];save(0);dealer=false}
 }else if(go==='quick'){save(0);sku='F10';page='product'}
 else if(go==='clear'){clearFilters();page='shop'}
 else if(go){page=go;response='ok'}
 else if(part){sku=part;page='product'}
 else if(b.id==='add'){cart[sku]=(cart[sku]||0)+1;page='cart'}
 else if(more||less||remove){
  const k=more||less||remove;
  if(remove||less&&cart[k]===1)delete cart[k];else cart[k]+=more?1:-1;
  render(false);const next=app.querySelector('[data-'+(more?'more':'less')+'="'+k+'"]:not(:disabled)')||by('basket');next.focus({preventScroll:true});return;
 }else return;
 render();
});
render(false);
