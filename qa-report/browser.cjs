const engines = require('playwright-core');
const engine=process.env.QA_ENGINE || 'chromium';
(async () => {
  const browser = await engines[engine].launch(engine==='chromium' ? {channel:'chrome'} : {});
  try {
    for (const lang of ["mr","en"]) for (const width of (engine==="chromium"?[320,360,375,390,414,430,768,820,1024,1280,1366,1440,1920]:[375,1440])) {
      const page = await browser.newPage({viewport:{width,height:850}});
      await page.addInitScript(lang=>localStorage.setItem('ssh-lang',lang),lang);
      for (const route of ['/','/shop','/product/devgad-hapus-alphonso','/story','/heritage','/farming','/gallery','/contact','/mango-experience','/cart','/checkout','/track-order','/admin-dashboard','/missing-qa-page']) {
        try {
          const start=Date.now();
          const response=await page.goto('http://localhost:3000'+route,{waitUntil:'domcontentloaded'});
          await page.locator('body').waitFor();
          if (route !== '/admin-dashboard' && !route.includes('missing')) await page.waitForFunction(lang=>document.documentElement.lang===lang,lang,{timeout:4000});
          const metrics=await page.evaluate(()=>({title:document.title,overflow:document.documentElement.scrollWidth-innerWidth,unlabelledImages:[...document.images].filter(i=>!i.hasAttribute('alt')).length}));
          console.log(JSON.stringify({engine,lang,width,route,status:response.status(),ms:Date.now()-start,...metrics,pass:response.status()===(route.includes('missing')?404:200)&&metrics.overflow<=1&&!!metrics.title&&!metrics.unlabelledImages}));
        } catch(error){console.log(JSON.stringify({engine,lang,width,route,pass:false,error:error.message.split('\n')[0]}));}
      }
      await page.close();
    }
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
