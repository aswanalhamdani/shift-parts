const test=require('node:test'),a=require('node:assert/strict'),ledger=require('./ops');
function sequence(...steps){let l=ledger();for(let k of steps)l.act(k);return l.state()}
for(const path of ['offline','timeout','ok','wrong']){
 test(path+' writes once after recovery',()=>{let s=sequence('sync',path,'retry','repair','duplicate');a.equal(s.writes,1);a.equal(s.stock,10);a.equal(s.blocked,1);a.equal(s.held,false);a.equal(s.queue.length,0);a.equal(s.attempts,path==='offline'?2:1)})
}
test('guard unpublished item',()=>a.equal(sequence('ok').order,null));
test('dealer price',()=>a.equal(sequence('sync','account','ok').order.total,28800));
test('retail price',()=>a.equal(sequence('sync','ok').order.total,32000));
test('hold on wrong SKU',()=>a.equal(sequence('sync','wrong').held,true));
test('offline queues',()=>a.deepEqual(sequence('sync','offline').queue,['WEB-1042']));
test('timeout queues after write',()=>a.equal(sequence('sync','timeout').stock,10));
test('stale update ignored',()=>a.equal(sequence('sync','stale').revision,1));
test('second submission ignored',()=>a.equal(sequence('sync','ok','ok').writes,1));

// Validate intermediate states, not only the state after all recovery actions.
test('timeout after an ERP write holds fulfillment until reference recovery',()=>{
 const l=ledger();l.act('sync');l.act('timeout');
 let s=l.state();
 a.deepEqual([s.stock,s.writes,s.attempts,s.held],[10,1,1,true]);
 a.deepEqual(s.queue,['WEB-1042']);
 l.act('retry');s=l.state();
 a.deepEqual([s.stock,s.writes,s.attempts,s.held],[10,1,1,false]);
 a.deepEqual(s.queue,[]);
});
test('offline submission leaves stock untouched until the single keyed retry',()=>{
 const l=ledger();l.act('sync');l.act('offline');
 let s=l.state();a.deepEqual([s.stock,s.writes,s.attempts,s.held],[12,0,1,true]);
 l.act('retry');s=l.state();a.deepEqual([s.stock,s.writes,s.attempts,s.held],[10,1,2,false]);
 l.act('retry');a.equal(l.state().writes,1);
});
test('wrong SKU remains on hold until operator repair; repair cannot write twice',()=>{
 const l=ledger();l.act('sync');l.act('wrong');l.act('retry');
 a.equal(l.state().held,true);a.equal(l.state().writes,1);
 l.act('repair');a.equal(l.state().held,false);
 l.act('repair');l.act('duplicate');
 a.deepEqual([l.state().stock,l.state().writes,l.state().blocked],[10,1,1]);
});
test('submitted order freezes selected price tier and catalog revision',()=>{
 const l=ledger();l.act('sync');l.act('account');l.act('ok');
 l.act('account');l.act('sync');l.act('stale');
 const s=l.state();
 a.deepEqual([s.account,s.revision,s.order.account,s.order.total],['Dealer',1,'Dealer',28800]);
});
