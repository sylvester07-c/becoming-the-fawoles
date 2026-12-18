import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

await mkdir('tmp/screenshots', { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH });
try {
  for (const width of [320, 390, 768, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 1000 }, reducedMotion: 'reduce' });
    await page.goto('http://127.0.0.1:4180');
    await page.evaluate(() => document.fonts.ready);
    const overflow = await page.evaluate(() => [...document.querySelectorAll('body *')].filter(el => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.right > window.innerWidth + 1 && !el.closest('dialog') && !el.closest('.floral');
    }).map(el => ({ tag: el.tagName, class: el.className.baseVal ?? el.className, right: Math.round(el.getBoundingClientRect().right) })));
    console.log(JSON.stringify({ width, overflow }));
    await page.screenshot({ path: `tmp/screenshots/hero-${width}.png` });
    for (const selector of ['#welcome', '#details', '#programme', '#registry', '#gallery', '.families', '.footer']) await page.locator(selector).scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: `tmp/screenshots/full-${width}.png`, fullPage: true });
    await page.close();
  }
} finally { await browser.close(); }
