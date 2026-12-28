'use strict';
(()=>{
 const guide=by('guide'),steps=by('steps');
 let tour='',complete=false;
 const actions={
 fit:['Change My garage from Ford to Chevrolet.','The pump still belongs to the Ford. The cart warns the buyer before checkout.'],
 core:['Two pumps carry two $40 deposits. Select “Defer eligible deposits” in the cart.','The $80 moves from due now to deferred. Change quantity to see the deposit scale with the part.'],
 erp:['Two pumps cost $320 with $80 deferred. Under Simulate ERP response, select “Lost deferred deposit”.','Payment matches, but the ERP omitted the $80 obligation. Fulfillment stops until the records agree.']
 };
 function track(done){document.dispatchEvent(new CustomEvent('demo-progress',{detail:{name:tour,done}}))}
 function showGuide(){
  guide.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(tour===b.dataset.tour)));
  if(!tour){steps.textContent='';return}
  const q=quote(cart,truck,defer,dealer);
  const ok=tour==='fit'?page==='cart'&&q.warnings.includes('F10'):tour==='core'?page==='cart'&&defer&&q.later===8000:page==='receipt'&&reconcile(q,response).decision==='deposit';
  if(ok&&!complete){complete=true;track(true)}
  steps.innerHTML=(ok?'<strong>Control verified. </strong>':'')+actions[tour][+ok]+(ok?' <a href="https://aswanalhamdani.com/executive.html#downloads">View résumés</a> · <a href="mailto:Aswan.alhamdani@yahoo.com">Contact Aswan</a>':'');
 }
 guide.addEventListener('click',e=>{
  const b=e.target.closest('[data-tour]');if(!b)return;
  tour=b.dataset.tour;complete=false;truck=0;dealer=false;cart={F10:tour==='fit'?1:2};defer=tour==='erp';response='ok';page=defer?'receipt':'cart';
  render(false);showGuide();track(false);
 });
 document.addEventListener('change',e=>{
  if(!tour)return;
  if(e.target.id==='pricing'||(tour!=='fit'&&e.target.id==='truck'))tour='';
  showGuide();
  if(complete&&tour) guide.scrollIntoView({block:'center'});
 });
 document.addEventListener('click',e=>{
  if(tour&&!guide.contains(e.target)&&e.target.closest('button,a[data-go]')){tour='';showGuide()}
 });
})();
