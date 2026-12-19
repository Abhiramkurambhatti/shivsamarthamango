const assert = require('node:assert/strict');
const {chromium}=require('playwright-core');
(async()=>{
  const api=process.env.QA_TEST_SERVER;
  assert.match(api,/^http:\/\/localhost:\d+$/);
  const browser=await chromium.launch({channel:'chrome'});
  try{
    const ctx=await browser.newContext();
    await ctx.route('**/api/orders/**', async route=>{
      const target=api+new URL(route.request().url()).pathname;
      const response=await ctx.request.fetch(target,{method:route.request().method(),data:route.request().postData(),headers:{'content-type':'application/json','idempotency-key':route.request().headers()['idempotency-key']||''}});
      await route.fulfill({response});
    });
    await ctx.route('https://wa.me/**',r=>r.abort());
    const page=await ctx.newPage();
    await page.goto('http://localhost:3000/shop');
    await page.locator('.langbtn').click();
    await page.locator('.fruit-grade').getByText('Approximate weight per mango').waitFor();
    await page.getByRole('button',{name:/Alphonso/}).click();
    await page.locator('.fruit-grade').getByText('250–350 g').click();
    assert.equal(await page.locator('.desk-units').count(),0);
    await page.getByRole('button',{name:'Add to cart',exact:true}).click();
    await page.getByRole('link',{name:'View cart'}).click();
    await page.getByRole('button',{name:/Increase quantity/}).click();
    await page.reload();
    await page.locator('.basket-subtotal').getByText('₹4,400',{exact:true}).waitFor();
    await page.getByRole('link',{name:'Continue to Checkout'}).click();
    await page.getByRole('button',{name:'Order via WhatsApp & Pay'}).click();
    await page.getByText(/Please complete all required fields/).waitFor();
    for(const [key,value] of Object.entries({customer_name:'QA fixture',phone:'9000000000',address:'Test street',city:'Mumbai',pincode:'560001'}))
      await page.locator('[name="'+key+'"]').fill(value);
    await page.getByRole('button',{name:'Order via WhatsApp & Pay'}).click();
    await page.getByText('Enter a serviceable Maharashtra PIN code.').waitFor();
    await page.locator('[name=pincode]').fill('400001');
    await page.getByRole('button',{name:'Order via WhatsApp & Pay'}).click();
    await page.getByRole('link',{name:'Open order in WhatsApp'}).waitFor();
    assert.match(await page.getByRole('link',{name:'Open order in WhatsApp'}).getAttribute('href'),/wa\.me/);
  }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
