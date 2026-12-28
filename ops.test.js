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
