const { chromium } = require('playwright');

(async () => {
  console.log("Launching playwright...");
  const browser = await chromium.launch();
  const page = await browser.newPage();
  
  page.on('console', msg => console.log('BROWSER_CONSOLE:', msg.text()));
  page.on('pageerror', error => console.log('BROWSER_ERROR:', error.message));
  
  await page.goto('https://real-estate-saas-one.vercel.app/view/gvk-enclave', { waitUntil: 'networkidle' });
  
  await new Promise(r => setTimeout(r, 4000));
  await browser.close();
  console.log("Playwright finished.");
})();
