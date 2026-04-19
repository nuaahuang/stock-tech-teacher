import { chromium } from 'playwright';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function screenshot() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });

  const filePath = path.join(__dirname, '../public/prototypes/homepage-wireframe.html');
  await page.goto(`file://${filePath}`);

  // Wait for fonts and styles
  await page.waitForTimeout(1000);

  const outputPath = path.join(__dirname, '../public/prototypes/homepage-prototype.png');
  await page.screenshot({ path: outputPath, fullPage: true });

  console.log(`Screenshot saved to: ${outputPath}`);
  await browser.close();
}

screenshot().catch(console.error);
