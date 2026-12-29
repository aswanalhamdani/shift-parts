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

// Focused contract regressions: expected values come from fictional fixture prices.
test('eligible deferral preserves the merchandise and refundable liability separately',()=>{
 const result=quote({F10:2,F11:1},0,true,false);
 a.equal(result.order.total,56000);
 a.equal(result.later,8000);
 a.deepEqual(result.order.lines,[{sku:'F10',qty:2,unit:16000},{sku:'F11',qty:1,unit:24000}]);
 a.deepEqual(result.debts,[{sku:'F10-CORE',qty:2,unit:4000}]);
});
test('payable deposit is a derived line with the same parent quantity',()=>{
 const result=quote({F10:3},0,false,false);
 a.equal(result.order.total,60000);
 a.equal(result.later,0);
 a.deepEqual(result.order.lines.find(l=>l.sku==='F10-CORE'),{sku:'F10-CORE',qty:3,unit:4000});
});
test('trade price changes merchandise only, even when the deposit is deferred',()=>{
 const result=quote({F10:2},0,true,true);
 a.equal(result.order.account,'TRADE');
 a.equal(result.order.total,28800);
 a.equal(result.later,8000);
 a.deepEqual(result.debts,[{sku:'F10-CORE',qty:2,unit:4000}]);
});
test('no selected vehicle is unknown for vehicle-specific parts but not universal parts',()=>{
 a.equal(fit(lookup('F10'),-1),'Unconfirmed');
 a.equal(fit(lookup('U40'),-1),'Universal');
 a.throws(()=>quote({F10:1},-1),/Missing fitment/);
});
test('receipt line order does not change reconciliation',()=>{
 const order=quote({F10:2},0,false,false).order;
 a.equal(orderDecision(order,[{...order,lines:[...order.lines].reverse()}]),'matched');
});
test('balanced receipt with an extra zero-value line must not release',()=>{
 const order=quote({F10:1},0,false,false).order;
 a.equal(orderDecision(order,[{...order,lines:[...order.lines,{sku:'UNEXPECTED',qty:1,unit:0}]}]),'lines');
});
test('duplicate receipt line identities are invalid despite matching totals',()=>{
 const order=quote({F10:2},0,true,false).order;
 a.equal(orderDecision(order,[{...order,lines:[{sku:'F10',qty:1,unit:16000},{sku:'F10',qty:1,unit:16000}]}]),'invalid');
});
test('invalid receipt container and empty order fail closed',()=>{
 a.equal(orderDecision(o,null),'invalid');
 a.equal(orderDecision({...o,lines:[],total:0},[]),'invalid');
});
test('lost deferred deposit cannot be released even if payable totals agree',()=>{
 const result=reconcile(q,'lost');
 a.equal(result.packet.total,32000);
 a.equal(result.receipts[0].total,32000);
 a.equal(result.packet.deferred[0].qty,2);
 a.deepEqual(result.receipts[0].deferred,[]);
 a.equal(result.decision,'deposit');
});
