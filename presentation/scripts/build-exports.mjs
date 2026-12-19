import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PRESENTATION_ROOT = path.resolve(__dirname, '..');
const SCREENSHOTS_ROOT = path.join(PRESENTATION_ROOT, 'assets', 'screenshots');
const MANIFEST_PATH = path.join(SCREENSHOTS_ROOT, 'manifest.json');
const MANIFEST_JS_PATH = path.join(PRESENTATION_ROOT, 'portfolio', 'manifest-data.js');

const DEFENSE_HTML = path.join(PRESENTATION_ROOT, 'defense', 'index.html');
const DEFENSE_PDF = path.join(PRESENTATION_ROOT, 'defense', 'CodeBac-Defense-Deck-AR.pdf');
const PORTFOLIO_HTML = path.join(PRESENTATION_ROOT, 'portfolio', 'index.html');
const PORTFOLIO_PDF = path.join(PRESENTATION_ROOT, 'portfolio', 'CodeBac-Case-Study-AR.pdf');

const verifyOnly = process.argv.includes('--verify-only');

function findBrowserExecutable() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
  ].filter(Boolean);
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error('Could not find Chrome or Edge executable.');
}

function checkLocalRefs(htmlPath) {
  const html = fs.readFileSync(htmlPath, 'utf8');
  const dir = path.dirname(htmlPath);
  const refs = new Set();
  const regex = /(?:src|href|data-lightbox)=["']([^"']+)["']/g;
  let match;
  while ((match = regex.exec(html)) !== null) {
    const val = match[1];
    if (
      !val ||
      val.startsWith('http://') ||
      val.startsWith('https://') ||
      val.startsWith('#') ||
      val.startsWith('data:') ||
      val.startsWith('mailto:')
    ) {
      continue;
    }
    refs.add(val.split('#')[0]);
  }
  const missing = [];
  for (const ref of refs) {
    const resolved = path.resolve(dir, ref);
    if (!fs.existsSync(resolved)) {
      missing.push({ ref, resolved });
    }
  }
  return { count: refs.size, missing };
}

function countPdfPages(pdfPath) {
  const text = fs.readFileSync(pdfPath, 'latin1');
  const matches = text.match(/\/Type\s*\/Page\b/g);
  return matches ? matches.length : 0;
}

async function run() {
  console.log('[1/3] Checking manifest & screenshot integrity...');
  if (!fs.existsSync(MANIFEST_PATH)) {
    throw new Error(`Manifest missing at ${MANIFEST_PATH}. Run capture.mjs first.`);
  }
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  const missingShots = [];
  const emptyShots = [];

  for (const shot of manifest.shots || []) {
    const full = path.join(SCREENSHOTS_ROOT, shot.file);
    if (!fs.existsSync(full)) missingShots.push(shot.file);
    else if (fs.statSync(full).size < 2000) emptyShots.push(shot.file);
  }

  console.log(
    `  -> ${manifest.totalShots} shots indexed (${manifest.totalMB} MB). Missing: ${missingShots.length}, Tiny/empty: ${emptyShots.length}.`,
  );
  if (missingShots.length || emptyShots.length) {
    throw new Error(
      `Screenshot validation failed. missing=${JSON.stringify(missingShots)}, tiny=${JSON.stringify(emptyShots)}`,
    );
  }

  // Write offline-friendly JS bundle for portfolio/index.html (works via file://)
  fs.writeFileSync(
    MANIFEST_JS_PATH,
    `window.CODEBAC_MANIFEST = ${JSON.stringify(manifest)};\n`,
    'utf8',
  );
  console.log(`  -> Wrote ${path.relative(PRESENTATION_ROOT, MANIFEST_JS_PATH)}`);

  console.log('[2/3] Checking local HTML & CSS asset references...');
  for (const htmlPath of [DEFENSE_HTML, PORTFOLIO_HTML]) {
    const result = checkLocalRefs(htmlPath);
    console.log(
      `  -> ${path.relative(PRESENTATION_ROOT, htmlPath)}: ${result.count} local refs, ${result.missing.length} missing.`,
    );
    if (result.missing.length) {
      throw new Error(
        `Missing asset refs in ${htmlPath}: ${JSON.stringify(result.missing, null, 2)}`,
      );
    }
    const cssPath = path.join(path.dirname(htmlPath), 'styles.css');
    if (fs.existsSync(cssPath)) {
      const css = fs.readFileSync(cssPath, 'utf8');
      const cssDir = path.dirname(cssPath);
      const urlRe = /url\(["']?([^"')]+)["']?\)/g;
      let m;
      const cssMissing = [];
      let cssCount = 0;
      while ((m = urlRe.exec(css)) !== null) {
        const u = m[1];
        if (!u || u.startsWith('http') || u.startsWith('data:')) continue;
        cssCount += 1;
        if (!fs.existsSync(path.resolve(cssDir, u))) cssMissing.push(u);
      }
      console.log(
        `  -> ${path.relative(PRESENTATION_ROOT, cssPath)}: ${cssCount} CSS url() refs, ${cssMissing.length} missing.`,
      );
      if (cssMissing.length) {
        throw new Error(`Missing CSS url() refs in ${cssPath}: ${JSON.stringify(cssMissing)}`);
      }
    }
  }

  if (verifyOnly) {
    console.log('[done] Verification passed (--verify-only).');
    return;
  }

  console.log('[3/3] Exporting PDFs with headless Chrome...');
  const browserPath = findBrowserExecutable();
  const browser = await chromium.launch({
    executablePath: browserPath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
  });

  try {
    // Defense Deck 16:9 PDF
    const defenseCtx = await browser.newContext({
      viewport: { width: 1280, height: 720 },
      deviceScaleFactor: 1.5,
    });
    const dPage = await defenseCtx.newPage();
    await dPage.goto(pathToFileURL(DEFENSE_HTML).href, { waitUntil: 'load' });
    await dPage.evaluate(async () => {
      if (document.fonts?.ready) await document.fonts.ready;
      const imgs = Array.from(document.querySelectorAll('img'));
      await Promise.all(
        imgs.map((img) =>
          img.complete
            ? Promise.resolve()
            : new Promise((res) => {
                img.onload = res;
                img.onerror = res;
              }),
        ),
      );
    });
    await dPage.waitForTimeout(400);
    const defenseTmp = `${DEFENSE_PDF}.tmp`;
    await dPage.pdf({
      path: defenseTmp,
      printBackground: true,
      preferCSSPageSize: true,
      margin: { top: '0', right: '0', bottom: '0', left: '0' },
    });
    await defenseCtx.close();

    // Portfolio Case Study PDF
    const portCtx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 1.5,
    });
    const pPage = await portCtx.newPage();
    await pPage.goto(pathToFileURL(PORTFOLIO_HTML).href, { waitUntil: 'load' });
    await pPage.evaluate(async () => {
      document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-in'));
      if (document.fonts?.ready) await document.fonts.ready;
      const imgs = Array.from(document.querySelectorAll('img:not([loading="lazy"])'));
      await Promise.all(
        imgs.map((img) =>
          img.complete
            ? Promise.resolve()
            : new Promise((res) => {
                img.onload = res;
                img.onerror = res;
              }),
        ),
      );
    });
    await pPage.waitForTimeout(400);
    const portfolioTmp = `${PORTFOLIO_PDF}.tmp`;
    await pPage.pdf({
      path: portfolioTmp,
      printBackground: true,
      preferCSSPageSize: true,
      margin: { top: '0', right: '0', bottom: '0', left: '0' },
    });
    await portCtx.close();

    // Replace targets cleanly (keeps existing file intact if locked by a viewer)
    for (const [tmp, target] of [
      [defenseTmp, DEFENSE_PDF],
      [portfolioTmp, PORTFOLIO_PDF],
    ]) {
      try {
        fs.renameSync(tmp, target);
      } catch {
        fs.copyFileSync(tmp, target);
        fs.unlinkSync(tmp);
      }
    }
  } finally {
    await browser.close();
  }

  for (const pdf of [DEFENSE_PDF, PORTFOLIO_PDF]) {
    const mb = (fs.statSync(pdf).size / (1024 * 1024)).toFixed(2);
    const pages = countPdfPages(pdf);
    console.log(`  -> ${path.relative(PRESENTATION_ROOT, pdf)}: ${pages} pages, ${mb} MB`);
  }

  console.log('[done] All exports generated successfully.');
}

run().catch((err) => {
  console.error('[fatal]', err);
  process.exit(1);
});

