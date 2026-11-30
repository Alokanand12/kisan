const puppeteer = require('puppeteer');

async function pause(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function clickTabByExactText(page, tabText) {
  const tabs = await page.$$('button[role="tab"]');
  for (let i = 0; i < tabs.length; i++) {
    const text = await tabs[i].evaluate(el => el.textContent.trim());
    if (text === tabText) {
      try {
        await tabs[i].scrollIntoView({ behavior: 'smooth', block: 'center' });
        await tabs[i].click();
        await pause(500);
        return true;
      } catch (e) {
        const freshTabs = await page.$$('button[role="tab"]');
        const freshText = await freshTabs[i].evaluate(el => el.textContent.trim());
        if (freshText === tabText) {
          try {
            await freshTabs[i].evaluate(el => el.click());
            await pause(500);
            return true;
          } catch (e2) {
            console.log('Click failed:', e2.message);
          }
        }
      }
    }
  }
  return false;
}

async function clickSidebarTab(page, tabText) {
  const tabs = await page.$$('button.ks-fd-nav-item');
  for (let i = 0; i < tabs.length; i++) {
    const text = await tabs[i].evaluate(el => el.textContent.trim());
    if (text === tabText) {
      try {
        await tabs[i].scrollIntoView({ behavior: 'smooth', block: 'center' });
        await tabs[i].click();
        await pause(1000);
        return true;
      } catch (e) {
        console.log('Click failed:', e.message);
      }
    }
  }
  return false;
}

async function waitForPageLoad(page) {
  await page.waitForFunction(() => document.readyState === 'complete', { timeout: 10000 }).catch(() => {});
  await pause(500);
}

(async () => {
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
    ignoreDefaultArgs: ['--disable-blink-features=AutomationControlled']
  });
  const page = await browser.newPage();
  page.setViewport({ width: 1920, height: 1080 });

  let allErrors = [];
  let allWarnings = [];

  // Track console warnings and errors
  page.on('console', msg => {
    if (msg.type() === 'warning') {
      allWarnings.push(`[WARN] ${msg.text()}`);
    }
    if (msg.type() === 'error') {
      allErrors.push(`[ERROR] ${msg.text()}`);
    }
    // Check for key prop warnings
    const text = msg.text().toLowerCase();
    if (text.includes('warning') && (text.includes('key') || text.includes('duplicate') || text.includes('prop type'))) {
      allWarnings.push(`[KEY WARNING] ${msg.text()}`);
    }
  });
  page.on('pageerror', err => {
    allErrors.push(`[PAGE ERROR] ${err.message}`);
  });

  console.log('=== Starting Comprehensive AI Insights Verification ===\n');

  // Login as admin
  console.log('--- Logging in as Admin ---');
  await page.goto('http://localhost:5177/login', { waitUntil: 'networkidle2' });
  await page.type('#login-identifier', 'admin@kisansetu.com');
  await page.type('#login-password', 'admin123');
  await page.click('button[type="submit"]');
  await waitForPageLoad(page);

  // Navigate to Admin AI Insights
  console.log('\n--- Navigating to Admin AI Insights ---');
  await page.goto('http://localhost:5177/admin/ai-insights', { waitUntil: 'networkidle2' });
  await waitForPageLoad(page);

  // Admin AI Insights tabs
  console.log('--- Testing Admin AI Insights ---');
  const adminTabs = ['Platform Overview', 'Platform Demand', 'Price Trends', 'Inventory Health', 'Revenue Forecast', 'Seasonal Guide', 'AI Insights'];

  for (const tab of adminTabs) {
    console.log(`Clicking: ${tab}`);
    const found = await clickTabByExactText(page, tab);
    if (!found) {
      allErrors.push(`Admin tab "${tab}" not found`);
    }
    await pause(500);
  }

  // Check for demo badges in Admin AI Insights
  console.log('\n--- Checking Demo Badges in Admin AI Insights ---');
  const adminDemoBadges = await page.evaluate(() => {
    const badges = Array.from(document.querySelectorAll('.admin-ai-insights__demo-badge, .stock-alert__demo-badge'));
    return badges.map(b => b.textContent.trim());
  });
  console.log('Admin demo badges found:', adminDemoBadges.length);
  if (adminDemoBadges.length === 0) {
    allWarnings.push('No demo badges found in Admin AI Insights');
  } else {
    console.log('Sample demo badges:', adminDemoBadges.slice(0, 3).join(', '));
  }

  await waitForPageLoad(page);

  // Login as farmer
  console.log('\n--- Logging in as Farmer ---');
  // Logout first
  await page.goto('http://localhost:5177/logout', { waitUntil: 'networkidle2' }).catch(() => {});
  await page.goto('http://localhost:5177/login', { waitUntil: 'networkidle2' });
  await page.type('#login-identifier', 'farmer@kisansetu.com');
  await page.type('#login-password', 'farmer123');
  await page.click('button[type="submit"]');
  await waitForPageLoad(page);

  // Navigate to AI Insights via sidebar
  await clickSidebarTab(page, 'AI Insights');
  await waitForPageLoad(page);

  // Farmer AI Insights tabs
  console.log('\n--- Testing Farmer AI Insights ---');
  const farmerTabs = ['Overview', 'Demand Forecast', 'Price Trends', 'Stock Alerts', 'Seasonal Guide', 'Smart Recommendations', 'AI Insights'];

  for (const tab of farmerTabs) {
    console.log(`Clicking: ${tab}`);
    const found = await clickTabByExactText(page, tab);
    if (!found) {
      allErrors.push(`Farmer tab "${tab}" not found`);
    }
    await pause(500);
  }

  // Check for demo badges in Farmer AI Insights
  console.log('\n--- Checking Demo Badges in Farmer AI Insights ---');
  const farmerDemoBadges = await page.evaluate(() => {
    const badges = Array.from(document.querySelectorAll('.farmer-ai-insights__demo-badge, .stock-alert__demo-badge'));
    return badges.map(b => b.textContent.trim());
  });
  console.log('Farmer demo badges found:', farmerDemoBadges.length);

  await waitForPageLoad(page);

  // Logout and login back as admin for logistics
  console.log('\n--- Re-login as Admin for Logistics Test ---');
  await page.goto('http://localhost:5177/logout', { waitUntil: 'networkidle2' }).catch(() => {});
  await page.goto('http://localhost:5177/login', { waitUntil: 'networkidle2' });
  await page.type('#login-identifier', 'admin@kisansetu.com');
  await page.type('#login-password', 'admin123');
  await page.click('button[type="submit"]');
  await waitForPageLoad(page);

  // Navigate to Logistics AI Insights
  console.log('\n--- Testing Logistics AI Insights ---');
  await page.goto('http://localhost:5177/admin/logistics/ai-insights', { waitUntil: 'networkidle2' });
  await waitForPageLoad(page);

  // Logistics AI Insights tabs
  const logisticsTabs = ['Overview', 'Demand Forecast', 'Price Trends', 'Partner Capacity', 'Route Optimization', 'Cost Analysis', 'AI Insights'];

  for (const tab of logisticsTabs) {
    console.log(`Clicking: ${tab}`);
    const found = await clickTabByExactText(page, tab);
    if (!found) {
      allErrors.push(`Logistics tab "${tab}" not found`);
    }
    await pause(500);
  }

  // Check for demo badges in Logistics AI Insights
  console.log('\n--- Checking Demo Badges in Logistics AI Insights ---');
  const logisticsDemoBadges = await page.evaluate(() => {
    const badges = Array.from(document.querySelectorAll('.ks-ai-insights__demo-badge'));
    return badges.map(b => b.textContent.trim());
  });
  console.log('Logistics demo badges found:', logisticsDemoBadges.length);

  await waitForPageLoad(page);

  // Final error/warning report
  console.log('\n=== COMPREHENSIVE VERIFICATION COMPLETE ===');
  console.log('\nERRORS (' + allErrors.length + '):');
  allErrors.forEach(e => console.log('  ' + e));

  console.log('\nWARNINGS (' + allWarnings.length + '):');
  allWarnings.forEach(w => console.log('  ' + w));

  if (allErrors.length === 0 && allWarnings.length === 0) {
    console.log('\n✅ ALL TESTS PASSED - No errors or warnings detected');
  }

  await browser.close();
})();