const test=require('node:test');
const a=require('node:assert/strict');
const {parts,lookup,fit,filterParts,quote,orderDecision,reconcile}=require('./engine');
const q=quote({F10:2},0,true,false);
const o=q.order;
const checks={
 '18 unique SKUs':()=>a.equal(new Set(parts.map(p=>p.sku)).size,18),
 'Ford fit':()=>a.equal(fit(lookup('F10'),0),'Fits'),
 'truck switch':()=>a.deepEqual(quote({F10:2},1,true,false).warnings,['F10']),
 'missing fitment blocked':()=>a.throws(()=>quote({X50:1},0)),
 'explicit universal only':()=>a.deepEqual(filterParts(parts,1,false).filter(p=>p.truck!==1).map(p=>p.sku),['U40','U41']),
 'filter by brand and SKU':()=>a.equal(filterParts(parts,0,false,'f10','Northline').length,1),
 'out of stock':()=>a.throws(()=>quote({R30:1},2)),
 'negative quantity':()=>a.throws(()=>quote({F10:-1},0)),
 'fractional quantity':()=>a.throws(()=>quote({F10:1.2},0)),
 'stock limit':()=>a.throws(()=>quote({F10:6},0)),
 'standalone core rejected':()=>a.throws(()=>quote({'F10-CORE':1},0)),
 'two pumps due now':()=>a.equal(quote({F10:2},0).order.total,40000),
 'two deferred deposits':()=>a.deepEqual([o.total,q.later],[32000,8000]),
 'new variant carries no core':()=>a.equal(quote({F11:1},0).order.lines.length,1),
 'deposit scales down':()=>a.equal(quote({F10:1},0,true).later,4000),
 'empty cart clears liability':()=>a.equal(quote({},0,true).later,0),
 'dealer excludes core discount':()=>a.equal(quote({F10:1},0,false,true).order.total,18400),
 'mandatory core stays payable':()=>a.equal(quote({C10:1},1,true).order.total,23000),
 'mixed eligibility':()=>a.equal(quote({F10:2,F30:1},0,true).order.total,67500),
 'reject invalid arithmetic':()=>a.equal(orderDecision(o,[{...o,total:1}]),'invalid'),
 'wrong account':()=>a.equal(orderDecision(o,[{...o,account:'ALT'}]),'account'),
 'wrong currency':()=>a.equal(orderDecision(o,[{...o,currency:'CAD'}]),'currency'),
 'wrong reference':()=>a.equal(orderDecision(o,[{...o,ref:'X'}]),'ref'),
 'same total wrong quantity':()=>a.equal(orderDecision(o,[{...o,lines:[{sku:'F10',qty:1,unit:32000}]}]),'lines')
};
for(const [name,fn] of Object.entries(checks))test(name,fn);
for(const [mode,result] of Object.entries({ok:'matched',timeout:'missing',duplicate:'duplicate',wrong:'lines',lost:'deposit'})){
 test('ERP '+mode,()=>a.equal(reconcile(q,mode).decision,result));
}
