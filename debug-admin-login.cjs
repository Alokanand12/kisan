const puppeteer = require('puppeteer');

async function debug() {
  const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  page.setViewport({ width: 1920, height: 1080 });
  page.on('console', msg => console.log('CONSOLE:', msg.type(), msg.text()));
  page.on('pageerror', err => console.log('PAGE ERROR:', err.message));

  // Login as admin first
  await page.goto('http://localhost:5177/login', { waitUntil: 'networkidle2', timeout: 30000 });
  await new Promise(r => setTimeout(r, 2000));
  await page.type('#login-identifier', 'admin@kisansetu.com');
  await page.type('#login-password', 'admin123');
  await page.click('button[type="submit"]');
  await new Promise(r => setTimeout(r, 3000));

  // Check admin ai insights
  await page.goto('http://localhost:5177/admin/ai-insights', { waitUntil: 'networkidle2', timeout: 30000 });
  await new Promise(r => setTimeout(r, 5000));

  const tabs = await page.$$('button[role="tab"]');
  console.log('Admin AI Insights role=tab buttons:', tabs.length);
  for (const tab of tabs) {
    const text = await tab.evaluate(el => el.textContent.trim());
    const className = await tab.evaluate(el => el.className);
    console.log('  Button:', text.substring(0, 50), '| class:', className.substring(0, 50));
  }

  await browser.close();
}

debug().catch(console.error);