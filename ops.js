'use strict';
function createLedger(){
 let stock=12,revision=0,product=null,order=null,receipt=null,held=false,attempts=0,history=[],queue=[],writes=0,blocked=0,account='Retail';
 function log(msg){history.unshift(msg)}
 function record(){
  if(receipt){blocked++;log('Duplicate reference blocked. No second inventory deduction.');return}
  receipt={...order};stock-=order.qty;writes++;
 }
 function sync(version=revision+1){
  if(order)return;
  if(version<=revision){log('Ignored stale inventory update.');return}
  product={sku:'DEMO-P2',name:'Transfer pump',Retail:16000,Dealer:14400};revision=version;log('Product and stock synchronized to both channels. Revision '+version+'.')
 }
 function reconcile(){
  held=!(receipt&&['ref','qty','unit','sku','total','account','currency'].every(k=>order[k]===receipt[k]));
  log(held?'Mismatch. Hold fulfillment for review.':'Receipt matched. Ready for fulfillment.')
 }
 function act(action){
  if(action==='sync'&&!order)sync();
  else if(action==='stale'&&product&&!order)sync(0);
  else if(action==='account'&&product&&!order){account=account==='Retail'?'Dealer':'Retail';log(account+' price selected.')}
  else if(['ok','timeout','offline','wrong'].includes(action)&&product&&!order){
   order={ref:'WEB-1042',sku:product.sku,qty:2,unit:product[account],total:2*product[account],account,currency:'USD'};
   held=true;attempts++;log('Submitted WEB-1042 for two pumps.');
   if(action!=='offline')record();
   if(action==='timeout'||action==='offline'){queue.push(order.ref);log('No acknowledgment. Order queued. Query by reference before retry.')}
   else{if(action==='wrong')receipt.sku='DEMO-P3';reconcile()}
  }else if(action==='retry'&&queue.length){
   queue.shift();
   if(receipt)log('Found WEB-1042. Recovered acknowledgment without replay.');
   else{log('Reference absent. Retried once with the same key.');attempts++;record()}
   reconcile()
  }else if(action==='duplicate'&&receipt&&!queue.length)record();
  else if(action==='repair'&&held&&receipt&&!queue.length){receipt.sku=order.sku;log('Operator corrected ERP SKU against the original order.');reconcile()}
 }
 return {act,state:()=>({stock,revision,product,order,receipt,held,attempts,history:[...history],queue:[...queue],writes,blocked,account})}
}
if(typeof module!=='undefined')module.exports=createLedger;
