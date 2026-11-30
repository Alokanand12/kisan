const puppeteer = require('puppeteer');

async function pause(ms) { return new Promise(r => setTimeout(r, ms)); }

(async () => {
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
    ignoreDefaultArgs: ['--disable-blink-features=AutomationControlled']
  });
  const page = await browser.newPage();
  page.setViewport({ width: 1920, height: 1080 });

  // Login as farmer
  console.log('Logging in as farmer...');
  await page.goto('http://localhost:5177/login', { waitUntil: 'networkidle2' });
  await page.type('#login-identifier', 'farmer@kisansetu.com');
  await page.type('#login-password', 'farmer123');
  await page.click('button[type="submit"]');
  await pause(2000);

  // Navigate to Farmer AI Insights
  console.log('\nNavigating to /farmer/ai-insights...');
  await page.goto('http://localhost:5177/farmer/ai-insights', { waitUntil: 'networkidle2' });
  await pause(2000);

  // Check for tabs
  const tabs = await page.$$('button[role="tab"]');
  console.log('\nFound', tabs.length, 'role=tab buttons');

  for (let i = 0; i < tabs.length; i++) {
    const text = await tabs[i].evaluate(el => el.textContent.trim());
    console.log('Tab', i, ':', JSON.stringify(text));
  }

  // Check for badges
  const badges = await page.evaluate(() => {
    const b = Array.from(document.querySelectorAll('.farmer-ai-insights__demo-badge, .stock-alert__demo-badge'));
    return b.map(x => x.textContent.trim());
  });
  console.log('\nBadges found:', badges.length, badges.slice(0,3));

  await browser.close();
})().catch(e => console.error('Error:', e));