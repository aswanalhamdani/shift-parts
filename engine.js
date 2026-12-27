/* Independent portfolio simulation. Prices are integer USD cents. */
'use strict';
const trucks=['2020 Ford F-250 · 6.7L','2019 Chevrolet 2500 · 6.6L','2021 Ram 2500 · 6.7L'];
const parts=[];
function part(sku,family,brand,type,truck,price,stock,core=0,defer=false){
  parts.push({sku,family,brand,type,truck,price:100*price,stock,core:core*100,defer});
}
trucks.forEach((truck,i)=>{
  const key=['F','C','R'][i];
  part(key+'10','Fuel pump','Northline','Remanufactured',i,160+i*20,5,40+i*10,i!==1);
  part(key+'11','Fuel pump','Northline','New',i,240+i*25,3);
  part(key+'21','Oil filter','Ridge','Standard',i,24+i*2,9);
  part(key+'22','Oil filter','Ridge','Extended life',i,36+i*2,4);
  part(key+'30','Alternator','Northline','Remanufactured',i,280+i*30,i===2?0:3,75);
});
part('U40','Shop towels','Ridge','12 pack','all',12,12);
part('U41','Shop towels','Ridge','24 pack','all',20,7);
part('X50','Fuel filter','Northline','Standard',null,35,2);
const lookup=sku=>parts.find(p=>p.sku===sku);
function fit(p,truck){
  if(p.truck==='all')return 'Universal';
  if(p.truck===null || !trucks[truck])return 'Unconfirmed';
  return p.truck===truck?'Fits':'Mismatch';
}
function filterParts(items,truck,show,term='',brand='',family=''){
  return items.filter(p=>(show||['Universal','Fits'].includes(fit(p,truck)))&&
    (!brand||p.brand===brand)&&(!family||p.family===family)&&
    [p.sku,p.family,p.brand,p.type].join(' ').toLowerCase().includes(term.toLowerCase().trim()));
}
function quote(cart,truck,defer,dealer){
  const lines=[], debts=[], warnings=[];
  for(const [sku,qty] of Object.entries(cart)){
    const p=lookup(sku);
    if(!p||!Number.isInteger(qty)||qty<1||qty>p.stock)throw Error('Invalid stock or quantity');
    if(fit(p,truck)==='Unconfirmed')throw Error('Missing fitment');
    if(fit(p,truck)==='Mismatch')warnings.push(sku);
    lines.push({sku,qty,unit:dealer?Math.round(p.price*0.9):p.price});
    if(p.core)(p.defer&&defer?debts:lines).push({sku:sku+'-CORE',qty,unit:p.core});
  }
  const sum=rows=>rows.reduce((n,l)=>n+l.qty*l.unit,0);
  return {order:{ref:'DEMO-036',account:dealer?'TRADE':'RETAIL',currency:'USD',total:sum(lines),lines},debts,later:sum(debts),warnings};
}
// Fictional orders. Each SKU occurs once. Unit prices are integer cents.
function orderDecision(order, receipts) {
  const valid = o => o && o.ref && o.account && o.currency &&
    Number.isSafeInteger(o.total) && o.total >= 0 &&
    Array.isArray(o.lines) && o.lines.length > 0 &&
    o.lines.every(l => l && l.sku && Number.isSafeInteger(l.qty) &&
      l.qty > 0 && Number.isSafeInteger(l.unit) && l.unit >= 0) &&
    new Set(o.lines.map(l=>l.sku)).size === o.lines.length &&
    o.lines.reduce((n,l)=>n+l.qty*l.unit,0) === o.total;
  if (!valid(order) || !Array.isArray(receipts)) return 'invalid';
  if (receipts.length > 1) return 'duplicate';
  if (!receipts.length) return 'missing';
  const erp = receipts[0];
  if (!valid(erp)) return 'invalid';
  for (const key of ['ref','account','currency','total']) {
    if (erp[key] !== order[key]) return key;
  }
  const actual = new Map(erp.lines.map(l=>[l.sku,l]));
  if (actual.size !== order.lines.length) return 'lines';
  for (const l of order.lines) {
    const match = actual.get(l.sku);
    if (!match || match.qty !== l.qty || match.unit !== l.unit) return 'lines';
  }
  return 'matched';
}
function reconcile(q,mode){
  const packet={...q.order,deferred:q.debts};
  const receipt=JSON.parse(JSON.stringify(packet));
  if(mode==='wrong')receipt.lines[0].sku='OTHER';
  if(mode==='lost')receipt.deferred=[];
  const receipts=mode==='timeout'?[]:mode==='duplicate'?[receipt,receipt]:[receipt];
  let decision=orderDecision(packet,receipts);
  if(decision==='matched'&&JSON.stringify(packet.deferred)!==JSON.stringify(receipt.deferred))decision='deposit';
  return {packet,receipts,decision};
}
if(typeof module!=='undefined')module.exports={parts,lookup,fit,filterParts,quote,orderDecision,reconcile};
