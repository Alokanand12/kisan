const puppeteer = require('puppeteer');

async function debug() {
  const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  page.setViewport({ width: 1920, height: 1080 });
  await page.goto('http://localhost:5178/admin/ai-insights', { waitUntil: 'networkidle2', timeout: 60000 });
  await new Promise(r => setTimeout(r, 5000));

  // Check for role=tab
  const tabs = await page.$$('button[role="tab"]');
  console.log('Found', tabs.length, 'role=tab buttons');

  for (let i = 0; i < tabs.length; i++) {
    const text = await tabs[i].evaluate(el => el.textContent.trim());
    const className = await tabs[i].evaluate(el => el.className);
    console.log('Tab', i, ':', JSON.stringify(text), 'class:', className.substring(0, 100));
  }

  // Also check for button elements
  const allButtons = await page.$$('button');
  console.log('\nAll buttons on page:', allButtons.length);
  for (let i = 0; i < allButtons.length; i++) {
    const text = await allButtons[i].evaluate(el => el.textContent.trim());
    if (text) {
      console.log('Button', i, ':', JSON.stringify(text.substring(0, 40)));
    }
  }

  await browser.close();
}

debug().catch(console.error);