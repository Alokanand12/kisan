const puppeteer = require('puppeteer');

async function waitForTabs(page, tabClass, maxWait = 15000) {
  const start = Date.now();
  while (Date.now() - start < maxWait) {
    const tabs = await page.$(`button[role="tab"].${tabClass}`);
    if (tabs) {
      const count = await page.$$eval(`button[role="tab"].${tabClass}`, els => els.length);
      if (count > 0) {
        console.log(`Found ${count} tabs with class ${tabClass}`);
        return true;
      }
    }
    await new Promise(r => setTimeout(r, 500));
  }
  console.log(`Timeout waiting for tabs with class ${tabClass}`);
  return false;
}

async function clickTabByText(page, tabText, tabClass = null) {
  let selector = 'button[role="tab"]';
  if (tabClass) {
    selector = `button[role="tab"].${tabClass}`;
  }

  // Wait for tabs to appear
  await waitForTabs(page, tabClass || 'admin-ai-insights__tab', 10000);

  const tabs = await page.$$(selector);
  console.log('Found', tabs.length, 'tabs for:', tabText, 'with selector:', selector);

  for (const tab of tabs) {
    const text = await tab.evaluate(el => el.textContent.trim());
    console.log('Tab text:', text);
    if (text.includes(tabText)) {
      try {
        // Scroll into view first
        await tab.evaluate(el => el.scrollIntoView({ behavior: 'smooth', block: 'center' }));
        await new Promise(r => setTimeout(r, 300));
        await tab.click();
        console.log('Successfully clicked:', tabText);
        return true;
      } catch (clickErr) {
        console.log('Click failed:', clickErr.message);
        // Try alternative click method
        try {
          await page.evaluate(el => el.click(), tab);
          console.log('Alternative click worked:', tabText);
          return true;
        } catch (e2) {
          console.log('Alternative click also failed:', e2.message);
        }
      }
    }
  }
  return false;
}

async function clickFarmerSidebarTab(page, tabText) {
  // Wait for sidebar to be visible
  await page.waitForSelector('button.ks-fd-nav-item', { timeout: 10000 });

  const tabs = await page.$$('button.ks-fd-nav-item');
  console.log('Found', tabs.length, 'farmer sidebar tabs');

  for (const tab of tabs) {
    const text = await tab.evaluate(el => el.textContent.trim());
    console.log('Sidebar tab text:', text);
    if (text.includes(tabText)) {
      try {
        // Check if element is visible and clickable
        const isVisible = await tab.evaluate(el => {
          const rect = el.getBoundingClientRect();
          const style = window.getComputedStyle(el);
          return rect.width > 0 && rect.height > 0 && style.visibility !== 'hidden' && style.display !== 'none';
        });

        if (!isVisible) {
          console.log('Tab not visible, skipping:', tabText);
          continue;
        }

        // Scroll into view
        await tab.evaluate(el => el.scrollIntoView({ behavior: 'smooth', block: 'center' }));
        await new Promise(r => setTimeout(r, 500));

        // Try clicking via page.click with selector for more reliability
        const tabIndex = await tab.evaluate((el, allTabs) => allTabs.indexOf(el), tabs);
        await page.click(`button.ks-fd-nav-item:nth-child(${tabIndex + 1})`);

        console.log('Successfully clicked farmer sidebar tab:', tabText);
        return true;
      } catch (clickErr) {
        console.log('Click failed:', clickErr.message);
        // Try JS click as fallback
        try {
          await page.evaluate(el => el.click(), tab);
          console.log('JS click worked for:', tabText);
          return true;
        } catch (e2) {
          console.log('JS click also failed:', e2.message);
        }
      }
    }
  }
  return false;
}

async function debugTabs(page, pageName) {
  const tabs = await page.$$('button[role="tab"]');
  console.log(pageName, 'role=tab buttons:', tabs.length);
  for (const tab of tabs) {
    const text = await tab.evaluate(el => el.textContent.trim());
    const className = await tab.evaluate(el => el.className);
    const role = await tab.evaluate(el => el.getAttribute('role'));
    if (text) {
      console.log('  Button:', text.substring(0, 50), '| class:', className.substring(0, 50), '| role:', role);
    }
  }

  // Also debug all buttons with class names
  const allButtons = await page.$$('button');
  console.log(pageName, 'ALL buttons:', allButtons.length);
  for (const btn of allButtons) {
    const text = await btn.evaluate(el => el.textContent.trim());
    const className = await btn.evaluate(el => el.className);
    if (text && (className.includes('tab') || className.includes('nav-item'))) {
      console.log('  Tab-like button:', text.substring(0, 50), '| class:', className.substring(0, 50));
    }
  }
}

async function runTest() {
  const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  page.setViewport({ width: 1920, height: 1080 });
  const errors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', err => errors.push(err.message));

  console.log('=== Testing Admin AI Insights ===');
  await page.goto('http://localhost:5177/admin/ai-insights', { waitUntil: 'networkidle2', timeout: 60000 });
  await new Promise(r => setTimeout(r, 8000));

  console.log('Admin AI Insights errors:', errors.length ? errors : 'None');
  await debugTabs(page, 'Admin AI Insights');

  // Test all admin tabs
  const adminTabs = ['Platform Overview', 'Platform Demand', 'Price Trends', 'Inventory Health', 'Revenue Forecast', 'Seasonal Guide', 'AI Insights'];
  for (const tabLabel of adminTabs) {
    try {
      const found = await clickTabByText(page, tabLabel, 'admin-ai-insights__tab');
      if (!found) {
        errors.push('Tab ' + tabLabel + ': not found');
      }
      await new Promise(r => setTimeout(r, 2000));
    } catch (e) {
      errors.push('Tab ' + tabLabel + ': ' + e.message);
    }
  }

  console.log('Admin AI Insights tab errors:', errors.length ? errors : 'None');

  console.log('\n=== Testing Farmer Dashboard ===');
  await page.goto('http://localhost:5177/farmer-dashboard', { waitUntil: 'networkidle2', timeout: 60000 });
  await new Promise(r => setTimeout(r, 8000));

  console.log('Farmer Dashboard loaded');
  await debugTabs(page, 'Farmer Dashboard');

  // Click AI Insights tab in farmer sidebar
  console.log('Clicking Farmer sidebar AI Insights tab...');
  const found = await clickFarmerSidebarTab(page, 'AI Insights');
  if (!found) {
    errors.push('Farmer sidebar AI Insights tab: not found');
  }
  await new Promise(r => setTimeout(r, 5000));

  console.log('Farmer AI Insights page load errors:', errors.length ? errors : 'None');
  await debugTabs(page, 'Farmer AI Insights');

  // Test all farmer tabs
  const farmerTabs2 = ['Overview', 'Demand Forecast', 'Price Trends', 'Stock Alerts', 'Seasonal Guide', 'Smart Recommendations', 'AI Insights'];
  for (const tabLabel of farmerTabs2) {
    try {
      const found = await clickTabByText(page, tabLabel, 'farmer-ai-insights__tab');
      if (!found) {
        errors.push('Farmer tab ' + tabLabel + ': not found');
      }
      await new Promise(r => setTimeout(r, 2000));
    } catch (e) {
      errors.push('Farmer tab ' + tabLabel + ': ' + e.message);
    }
  }

  console.log('Farmer AI Insights tab errors:', errors.length ? errors : 'None');

  console.log('\n=== Testing Logistics Dashboard ===');
  await page.goto('http://localhost:5177/admin/logistics', { waitUntil: 'networkidle2', timeout: 60000 });
  await new Promise(r => setTimeout(r, 8000));

  console.log('Logistics Dashboard errors:', errors.length ? errors : 'None');
  await debugTabs(page, 'Logistics Dashboard');

  console.log('\n=== ALL TEST ERRORS ===');
  console.log(errors.length ? errors : 'None');

  await browser.close();
}

runTest().catch(console.error);