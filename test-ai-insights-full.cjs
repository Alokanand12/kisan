const puppeteer = require('puppeteer');

async function clickTabByText(page, tabText) {
  // Use the exact className-based selectors from the components
  // Re-query tabs fresh for each click attempt to avoid stale element references
  const tabs = await page.$$('button[role="tab"].admin-ai-insights__tab, button[role="tab"].farmer-ai-insights__tab, button[role="tab"].logistics-dashboard__tab');

  console.log('Found', tabs.length, 'tabs for:', tabText);
  for (let i = 0; i < tabs.length; i++) {
    const tab = tabs[i];
    const text = await tab.evaluate(el => el.textContent.trim());
    console.log('Tab text:', text);
    if (text.includes(tabText)) {
      try {
        await tab.click();
        // Wait a bit for the tab panel to update
        await new Promise(r => setTimeout(r, 500));
        return true;
      } catch (clickErr) {
        console.log('Click failed:', clickErr.message);
        // Try JS click as fallback - need to re-query to get fresh element
        const freshTabs = await page.$$('button[role="tab"].admin-ai-insights__tab, button[role="tab"].farmer-ai-insights__tab, button[role="tab"].logistics-dashboard__tab');
        if (freshTabs[i]) {
          try {
            await freshTabs[i].evaluate(el => el.click());
            await new Promise(r => setTimeout(r, 500));
            return true;
          } catch (e2) {
            console.log('JS click also failed:', e2.message);
          }
        }
      }
    }
  }
  return false;
}

let currentTabBeingClicked = null;

async function clickTabWithLogging(page, tabText) {
  currentTabBeingClicked = tabText;
  const result = await clickTabByText(page, tabText);
  currentTabBeingClicked = null;
  return result;
}

async function clickFarmerSidebarTab(page, tabText) {
  // Re-query tabs fresh for each click attempt to avoid stale element references
  const tabs = await page.$$('button.ks-fd-nav-item');
  console.log('Found', tabs.length, 'farmer sidebar tabs');
  for (let i = 0; i < tabs.length; i++) {
    const tab = tabs[i];
    const text = await tab.evaluate(el => el.textContent.trim());
    console.log('Sidebar tab text:', text);
    if (text.includes(tabText)) {
      try {
        // Use page.evaluate to click - more reliable
        await page.evaluate((el) => {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          el.click();
        }, tab);
        await new Promise(r => setTimeout(r, 500));
        return true;
      } catch (clickErr) {
        console.log('Click failed:', clickErr.message);
        // Try JS click as fallback - need to re-query to get fresh element
        const freshTabs = await page.$$('button.ks-fd-nav-item');
        if (freshTabs[i]) {
          try {
            await page.evaluate((el) => {
              el.scrollIntoView({ behavior: 'smooth', block: 'center' });
              el.click();
            }, freshTabs[i]);
            await new Promise(r => setTimeout(r, 500));
            return true;
          } catch (e2) {
            console.log('JS click also failed:', e2.message);
          }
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
}

async function loginAsAdmin(page) {
  await page.goto('http://localhost:5177/login', { waitUntil: 'networkidle2', timeout: 30000 });
  await new Promise(r => setTimeout(r, 2000));
  await page.type('#login-identifier', 'admin@kisansetu.com');
  await page.type('#login-password', 'admin123');
  await page.click('button[type="submit"]');
  await new Promise(r => setTimeout(r, 3000));
}

async function loginAsFarmer(page) {
  await page.goto('http://localhost:5177/login', { waitUntil: 'networkidle2', timeout: 30000 });
  await new Promise(r => setTimeout(r, 2000));
  await page.type('#login-identifier', 'farmer@kisansetu.com');
  await page.type('#login-password', 'farmer123');
  await page.click('button[type="submit"]');
  await new Promise(r => setTimeout(r, 3000));
}

(async () => {
  const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
  const page = await browser.newPage();

  // Login as admin
  await loginAsAdmin(page);

  // Test Admin AI Insights
  let errors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', err => errors.push(err.message));

  await page.goto('http://localhost:5177/admin/ai-insights', { waitUntil: 'networkidle2', timeout: 30000 });
  await new Promise(r => setTimeout(r, 3000));

  console.log('Admin AI Insights errors:', errors.length ? errors : 'None');
  await debugTabs(page, 'Admin AI Insights');

  // Test all admin tabs - use exact labels from component
  const adminTabs = ['Platform Overview', 'Platform Demand', 'Price Trends', 'Inventory Health', 'Revenue Forecast', 'Seasonal Guide', 'AI Insights'];
  for (const tabLabel of adminTabs) {
    try {
      console.log('=== Clicking admin tab:', tabLabel, '===');
      const found = await clickTabWithLogging(page, tabLabel);
      if (!found) {
        errors.push('Tab ' + tabLabel + ': not found');
      }
      // Check errors after each tab click
      console.log('Errors after clicking', tabLabel + ':', errors.length ? errors : 'None');
      await new Promise(r => setTimeout(r, 1000));
    } catch (e) {
      errors.push('Tab ' + tabLabel + ': ' + e.message);
    }
  }

  console.log('Admin AI Insights tab errors:', errors.length ? errors : 'None');

  // Test Farmer AI Insights - need to login as farmer
  // Reset errors for farmer test
  errors = [];
  page.removeAllListeners('console');
  page.removeAllListeners('pageerror');
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', err => errors.push(err.message));

  await loginAsFarmer(page);

  // Go to farmer dashboard
  await page.goto('http://localhost:5177/farmer-dashboard', { waitUntil: 'networkidle2', timeout: 30000 });
  await new Promise(r => setTimeout(r, 3000));

  console.log('Farmer Dashboard loaded');
  await debugTabs(page, 'Farmer Dashboard');

  // Click AI Insights tab in farmer sidebar
  const found = await clickFarmerSidebarTab(page, 'AI Insights');
  if (!found) {
    errors.push('Farmer sidebar AI Insights tab: not found');
  }
  await new Promise(r => setTimeout(r, 2000));

  console.log('Farmer AI Insights page load errors:', errors.length ? errors : 'None');
  await debugTabs(page, 'Farmer AI Insights');

  // Test all farmer tabs - use exact labels from component
  const farmerTabs2 = ['Overview', 'Demand Forecast', 'Price Trends', 'Stock Alerts', 'Seasonal Guide', 'Smart Recommendations', 'AI Insights'];
  for (const tabLabel of farmerTabs2) {
    try {
      const found = await clickTabByText(page, tabLabel);
      if (!found) {
        errors.push('Farmer tab ' + tabLabel + ': not found');
      }
      await new Promise(r => setTimeout(r, 1000));
    } catch (e) {
      errors.push('Farmer tab ' + tabLabel + ': ' + e.message);
    }
  }

  console.log('Farmer AI Insights tab errors:', errors.length ? errors : 'None');

  // Test Logistics Dashboard - login as admin again
  // Reset errors for logistics test
  errors = [];
  page.removeAllListeners('console');
  page.removeAllListeners('pageerror');
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', err => errors.push(err.message));

  await loginAsAdmin(page);

  await page.goto('http://localhost:5177/admin/logistics', { waitUntil: 'networkidle2', timeout: 30000 });
  await new Promise(r => setTimeout(r, 3000));

  console.log('Logistics Dashboard errors:', errors.length ? errors : 'None');
  await debugTabs(page, 'Logistics Dashboard');

  // Test all logistics tabs - use exact labels from component
  const logisticsTabs = ['Overview', 'Demand Forecast', 'Price Trends', 'Partner Capacity', 'Route Optimization', 'Cost Analysis', 'AI Insights'];
  for (const tabLabel of logisticsTabs) {
    try {
      const found = await clickTabByText(page, tabLabel);
      if (!found) {
        errors.push('Logistics tab ' + tabLabel + ': not found');
      }
      await new Promise(r => setTimeout(r, 1000));
    } catch (e) {
      errors.push('Logistics tab ' + tabLabel + ': ' + e.message);
    }
  }

  console.log('Logistics Dashboard tab errors:', errors.length ? errors : 'None');

  await browser.close();
})().catch(console.error);