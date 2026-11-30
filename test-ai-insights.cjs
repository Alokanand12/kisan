const puppeteer = require('puppeteer');

async function clickTabByText(page, tabText) {
  const tabs = await page.$$('button[role="tab"]');

  console.log('Found', tabs.length, 'tabs for:', tabText);
  for (let i = 0; i < tabs.length; i++) {
    const tab = tabs[i];
    const text = await tab.evaluate(el => el.textContent.trim());
    console.log('Tab text:', text);
    if (text.includes(tabText)) {
      try {
        await tab.click();
        await new Promise(r => setTimeout(r, 500));
        return true;
      } catch (clickErr) {
        console.log('Click failed:', clickErr.message);
        const freshTabs = await page.$$('button[role="tab"]');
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

async function clickFarmerSidebarTab(page, tabText) {
  const tabs = await page.$$('button.ks-fd-nav-item');
  console.log('Found', tabs.length, 'farmer sidebar tabs');
  for (let i = 0; i < tabs.length; i++) {
    const tab = tabs[i];
    const text = await tab.evaluate(el => el.textContent.trim());
    console.log('Sidebar tab text:', text);
    if (text.includes(tabText)) {
      try {
        await tab.click();
        await new Promise(r => setTimeout(r, 500));
        return true;
      } catch (clickErr) {
        console.log('Click failed:', clickErr.message);
        const freshTabs = await page.$$('button.ks-fd-nav-item');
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

async function testAdminAIInsights(page) {
  const errors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', err => errors.push(err.message));

  console.log('\n=== Testing Admin AI Insights ===');
  await page.goto('http://localhost:5177/admin/ai-insights', { waitUntil: 'networkidle2', timeout: 30000 });
  await new Promise(r => setTimeout(r, 3000));

  const adminTabs = ['Platform Overview', 'Platform Demand', 'Price Trends', 'Inventory Health', 'Revenue Forecast', 'Seasonal Guide', 'AI Insights'];
  for (const tabLabel of adminTabs) {
    const found = await clickTabByText(page, tabLabel);
    if (!found) {
      errors.push('Tab ' + tabLabel + ': not found');
    }
  }

  console.log('Admin AI Insights console errors:', errors.length ? errors : 'None');
  return errors;
}

async function testFarmerAIInsights(page) {
  const errors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', err => errors.push(err.message));

  console.log('\n=== Testing Farmer AI Insights ===');
  await page.goto('http://localhost:5177/farmer-dashboard', { waitUntil: 'networkidle2', timeout: 30000 });
  await new Promise(r => setTimeout(r, 3000));

  const found = await clickFarmerSidebarTab(page, 'AI Insights');
  if (!found) {
    errors.push('Farmer sidebar AI Insights tab: not found');
  }
  await new Promise(r => setTimeout(r, 2000));

  const farmerTabs = ['Overview', 'Demand Forecast', 'Price Trends', 'Stock Alerts', 'Seasonal Guide', 'Smart Recommendations', 'AI Insights'];
  for (const tabLabel of farmerTabs) {
    const found = await clickTabByText(page, tabLabel);
    if (!found) {
      errors.push('Farmer tab ' + tabLabel + ': not found');
    }
  }

  console.log('Farmer AI Insights console errors:', errors.length ? errors : 'None');
  return errors;
}

async function testLogisticsDashboard(page) {
  const errors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', err => errors.push(err.message));

  console.log('\n=== Testing Logistics Dashboard ===');
  await page.goto('http://localhost:5177/admin/logistics', { waitUntil: 'networkidle2', timeout: 30000 });
  await new Promise(r => setTimeout(r, 3000));

  const logisticsTabs = ['Overview', 'Demand Forecast', 'Price Trends', 'Partner Capacity', 'Route Optimization', 'Cost Analysis', 'AI Insights'];
  for (const tabLabel of logisticsTabs) {
    const found = await clickTabByText(page, tabLabel);
    if (!found) {
      errors.push('Logistics tab ' + tabLabel + ': not found');
    }
  }

  console.log('Logistics Dashboard console errors:', errors.length ? errors : 'None');
  return errors;
}

(async () => {
  const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  page.setViewport({ width: 1920, height: 1080 });

  // Login as admin
  await loginAsAdmin(page);

  // Test Admin AI Insights
  const adminErrors = await testAdminAIInsights(page);

  // Test Farmer AI Insights
  await loginAsFarmer(page);
  const farmerErrors = await testFarmerAIInsights(page);

  // Test Logistics Dashboard
  await loginAsAdmin(page);
  const logisticsErrors = await testLogisticsDashboard(page);

  // Summary
  console.log('\n=== SUMMARY ===');
  console.log('Admin AI Insights:', adminErrors.length ? 'FAILED - ' + adminErrors.join(', ') : 'PASSED');
  console.log('Farmer AI Insights:', farmerErrors.length ? 'FAILED - ' + farmerErrors.join(', ') : 'PASSED');
  console.log('Logistics Dashboard:', logisticsErrors.length ? 'FAILED - ' + logisticsErrors.join(', ') : 'PASSED');

  await browser.close();
})().catch(console.error);
