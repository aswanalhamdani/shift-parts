// Lab instrumentation for an isolated local copy of the sample.
let paint=null, shifts=0;
for(const type of ['largest-contentful-paint','layout-shift']){
 const observer=new PerformanceObserver(list=>{
  for(const e of list.getEntries()){
   if(type==='largest-contentful-paint')paint=e.startTime;
   else if(!e.hadRecentInput)shifts+=e.value;
  }
 });
 observer.observe({type,buffered:true});
}
setTimeout(()=>console.log('LAB',document.documentElement.clientWidth,paint,shifts,performance.now()),1300);
