const puppeteer = require('puppeteer');
const fs = require('fs');

async function debug() {
  const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  page.setViewport({ width: 1920, height: 1080 });
  await page.goto('http://localhost:5177/admin/ai-insights', { waitUntil: 'networkidle2', timeout: 60000 });
  await new Promise(r => setTimeout(r, 5000));

  // Get full HTML
  const html = await page.content();
  fs.writeFileSync('admin-page-debug.html', html);
  console.log('Saved HTML to admin-page-debug.html');

  // Check for various elements
  const hasTabsDiv = html.includes('admin-ai-insights__tabs');
  console.log('Has tabs div:', hasTabsDiv);

  const hasTablist = html.includes('role="tablist"');
  console.log('Has role=tablist:', hasTablist);

  const hasTabButtons = html.includes('admin-ai-insights__tab');
  console.log('Has admin-ai-insights__tab class:', hasTabButtons);

  const hasLoadingOverlay = html.includes('admin-ai-insights__loading-overlay');
  console.log('Has loading overlay:', hasLoadingOverlay);

  // Check for console errors
  page.on('console', msg => console.log('CONSOLE:', msg.type(), msg.text()));
  page.on('pageerror', err => console.log('PAGE ERROR:', err.message));

  await browser.close();
}

debug().catch(console.error);