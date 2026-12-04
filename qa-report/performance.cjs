const {chromium}=require('playwright-core');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
 for(const route of ['/','/shop','/product/devgad-hapus-alphonso']){
   const page=await browser.newPage({viewport:{width:390,height:844}});
   await page.addInitScript(()=>{
     window.qaMetrics={lcp:null,cls:0,interaction:null};
     for(const [type,consume] of [
       ['largest-contentful-paint',e=>window.qaMetrics.lcp=e.startTime],
       ['layout-shift',e=>{if(!e.hadRecentInput) window.qaMetrics.cls+=e.value;}],
       ['event',e=>{if(e.interactionId) window.qaMetrics.interaction=Math.max(window.qaMetrics.interaction||0,e.duration);}]
     ]) new PerformanceObserver(l=>l.getEntries().forEach(consume)).observe({type,buffered:true,durationThreshold:16});
   });
   await page.goto('http://localhost:3000'+route);
   await page.waitForTimeout(3000);
   await page.locator('.langbtn').click();
   await page.waitForTimeout(300);
   console.log(JSON.stringify({route,...await page.evaluate(()=>window.qaMetrics)}));
   await page.close();
 }
 }finally{await browser.close();}
})();
