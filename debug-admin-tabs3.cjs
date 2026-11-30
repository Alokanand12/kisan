const puppeteer = require('puppeteer');

async function debug() {
  const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  page.setViewport({ width: 1920, height: 1080 });

  page.on('console', msg => console.log('CONSOLE:', msg.type(), msg.text()));
  page.on('pageerror', err => console.log('PAGE ERROR:', err.message));

  await page.goto('http://localhost:5177/admin/ai-insights', { waitUntil: 'networkidle2', timeout: 60000 });
  await new Promise(r => setTimeout(r, 8000));

  // Check for tabs
  const roleTabs = await page.$$('button[role="tab"]');
  console.log('role=tab buttons:', roleTabs.length);

  const adminTabs = await page.$$('.admin-ai-insights__tab');
  console.log('admin-ai-insights__tab class buttons:', adminTabs.length);

  const html = await page.content();
  const hasLoadingOverlay = html.includes('admin-ai-insights__loading-overlay');
  console.log('Has loading overlay in HTML:', hasLoadingOverlay);

  // Get actual button details
  for (const btn of roleTabs) {
    const text = await btn.evaluate(el => el.textContent.trim());
    const className = await btn.evaluate(el => el.className);
    const role = await btn.evaluate(el => el.getAttribute('role'));
    if (text) {
      console.log('  Button:', text.substring(0, 50), '| class:', className.substring(0, 50), '| role:', role);
    }
  }

  await browser.close();
}

debug().catch(console.error);