/* Chromium QA of actual gallery templates with conspicuously synthetic imagery. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const {chromium} = require('playwright-core');

const output = path.resolve(__dirname, '..', 'qa-visual-review-output');
const fixtureRoot = path.join(output, 'fixtures');
const fixture = JSON.parse(fs.readFileSync(path.join(fixtureRoot, 'FIXTURE_INVENTORY.json'), 'utf8'));
assert.equal(fixture.qaFixture, true);
assert.equal(fixture.originalArtworkIncluded, false);
const widths = [320, 390, 768, 1440];
const checks = [], errors = [], screenshots = [];
let browser;
let activePage, activeLabel;
const mime = {'.html': 'text/html; charset=utf-8', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json'};
const server = http.createServer((req, res) => {
  try {
    const url = new URL(req.url, 'http://127.0.0.1');
    if (url.pathname === '/favicon.ico') { res.writeHead(204); res.end(); return; }
    const file = path.resolve(fixtureRoot, '.' + decodeURIComponent(url.pathname));
    if (!file.startsWith(fixtureRoot + path.sep) || !fs.statSync(file).isFile()) throw new Error('Not a fixture');
    res.writeHead(200, {'Content-Type': mime[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store'});
    fs.createReadStream(file).pipe(res);
  } catch { res.writeHead(404); res.end(); }
});

function check(condition, message) {
  assert(condition, message);
  checks.push(message);
  console.log('PASS ' + message);
}

async function verifyImages(page, kind, expected) {
  const result = await page.locator('img').evaluateAll(async images => {
    for (const image of images) image.loading = 'eager';
    return Promise.all(images.map(async image => {
      try {
        await image.decode();
        return {path: new URL(image.src).pathname, width: image.naturalWidth, height: image.naturalHeight, alt: image.alt, decoded: true};
      } catch (error) { return {path: image.src, decoded: false, error: String(error)}; }
    }));
  });
  check(result.length === expected.images.length, kind + ' image count ' + result.length);
  const byPath = new Map(expected.images.map(image => ['/' + kind + '/' + image.path, image]));
  check(new Set(result.map(image => image.path)).size === byPath.size, kind + ' unique image paths');
  check(result.every(image => {
    const wanted = byPath.get(image.path);
    return image.decoded && wanted && image.width === wanted.width && image.height === wanted.height && image.alt.trim();
  }), kind + ' all images decode with exact natural dimensions and alt text');
}

async function verifyLinks(page, kind, base, expected) {
  const links = await page.locator('a').evaluateAll(nodes => nodes.map(node => ({
    href: node.href, raw: node.getAttribute('href'), target: node.target, rel: node.rel,
    name: (node.textContent || '').trim() || node.querySelector('img')?.alt || '',
    tabIndex: node.tabIndex,
  })));
  check(links.every(link => link.name.trim() && link.tabIndex >= 0), kind + ' links have accessible names and keyboard tab stops');
  let references = 0;
  for (const link of links) {
    const url = new URL(link.href);
    if (url.origin === base) {
      if (link.raw.startsWith('#')) continue;
      const file = path.resolve(fixtureRoot, '.' + decodeURIComponent(url.pathname));
      check(file.startsWith(fixtureRoot + path.sep) && fs.existsSync(file), kind + ' local link ' + link.raw);
    } else {
      check(url.protocol === 'https:' && !url.username && !url.password && link.target === '_blank' &&
        link.rel.split(/\s+/).includes('noopener') && link.rel.split(/\s+/).includes('noreferrer'), kind + ' safe reference ' + url.hostname);
      references++;
    }
  }
  check(references > 0, kind + ' source references rendered');
  check(links.filter(link => link.raw.endsWith('/original.png')).length === expected.originalLinks, kind + ' all original image links');
}

async function keyboardChecks(page, context, kind, expected) {
  await page.evaluate(() => { document.body.tabIndex = -1; document.body.focus(); });
  await page.keyboard.press('Tab');
  check(await page.evaluate(() => document.activeElement.tagName === 'A' && document.activeElement.matches(':focus-visible') &&
    parseFloat(getComputedStyle(document.activeElement).outlineWidth) > 0), kind + ' first link reached by Tab with visible focus');
  if (kind === 'scenes') {
    const nav = page.locator('nav a');
    check(await nav.count() === expected.sceneAnchors.length, 'eleven scene navigation anchors');
    for (let index = 0; index < expected.sceneAnchors.length; index++) {
      const id = expected.sceneAnchors[index];
      await nav.nth(index).focus();
      await page.keyboard.press('Enter');
      await page.waitForFunction(value => location.hash === '#' + value, id);
      check(await page.locator('#' + id).evaluate(node => {
        const rectangle = node.getBoundingClientRect();
        return rectangle.top >= -2 && rectangle.top < innerHeight;
      }), 'keyboard scene anchor ' + id);
    }
    const summary = page.locator('article details summary').first();
    await summary.focus();
    await page.keyboard.press('Enter');
    check(await summary.evaluate(node => node.parentElement.open), 'scene reference details open with keyboard');
  }
  const source = page.locator('a[href^="https://"]').first();
  await source.focus();
  check(await source.evaluate(node => document.activeElement === node), kind + ' reference link accepts keyboard focus');
  const original = page.locator('a[href$="/original.png"]').first();
  await original.focus();
  const destination = await original.getAttribute('href');
  const opened = context.waitForEvent('page');
  await page.keyboard.press('Enter');
  const popup = await opened;
  try {
    await popup.waitForLoadState('load');
    check(new URL(popup.url()).pathname.endsWith('/' + destination), kind + ' original opens by keyboard');
    check(await popup.locator('img').evaluate(image => image.complete && image.naturalWidth > 0), kind + ' linked synthetic original decodes');
  } finally { await popup.close(); }
}

async function main() {
  check(fixture.pages.portraits.articleCount === 12 && fixture.pages.portraits.images.length === 48,
    'portrait fixture covers the complete 12-person gallery');
  check(fixture.pages.scenes.articleCount === 11 && fixture.pages.scenes.images.length === 55 &&
    fixture.pages.scenes.sceneAnchors.length === 11, 'scene fixture covers the complete 11-scene gallery');
  await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
  const base = 'http://127.0.0.1:' + server.address().port;
  browser = await chromium.launch({executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
    headless: true, args: ['--no-sandbox']});
  const context = await browser.newContext({viewport: {width: 390, height: 900}, locale: 'ja-JP', reducedMotion: 'reduce'});
  await context.route('**/*', route => new URL(route.request().url()).origin === base ? route.continue() : route.abort());
  context.on('page', page => page.on('pageerror', error => errors.push(String(error))));
  context.on('response', response => { if (response.status() >= 400) errors.push(response.status() + ' ' + response.url()); });
  for (const [kind, expected] of Object.entries(fixture.pages)) {
    for (const width of widths) {
      const page = await context.newPage();
      activePage = page;
      activeLabel = kind + '-' + width;
      page.setDefaultTimeout(12000);
      await page.setViewportSize({width, height: 900});
      await page.goto(base + expected.url, {waitUntil: 'load'});
      const label = kind + ' ' + width + 'px';
      check(await page.locator('#qa-synthetic-notice').isVisible(), label + ' explicit synthetic QA notice');
      check(await page.locator('article').count() === expected.articleCount, label + ' article count');
      await verifyImages(page, kind, expected);
      await verifyLinks(page, kind, base, expected);
      const dimensions = await page.evaluate(() => ({width: document.documentElement.clientWidth, scroll: document.documentElement.scrollWidth}));
      check(dimensions.scroll <= dimensions.width + 2, label + ' no horizontal overflow');
      check(await page.locator('article, .images, .crops, img, nav').evaluateAll(nodes => nodes.every(node => {
        const rectangle = node.getBoundingClientRect();
        return rectangle.left >= -2 && rectangle.right <= document.documentElement.clientWidth + 2;
      })), label + ' gallery content stays inside viewport');
      await keyboardChecks(page, context, kind, expected);
      await page.evaluate(() => window.scrollTo(0, 0));
      const filename = kind + '-' + width + '-synthetic.png';
      await page.screenshot({path: path.join(output, filename), fullPage: false, animations: 'disabled'});
      screenshots.push(filename);
      await page.close();
      activePage = null;
    }
  }
  check(errors.length === 0, 'no browser errors or failed local requests: ' + errors.join('; '));
}

main().then(() => {
  fs.writeFileSync(path.join(output, 'summary.json'), JSON.stringify({status: 'passed', qaSynthetic: true,
    originalArtworkIncluded: false, viewportWidths: widths, checks: checks.length, errors, screenshots}, null, 2) + '\n');
  console.log('TOTAL CHECKS: ' + checks.length);
}).catch(async error => {
  fs.mkdirSync(output, {recursive: true});
  if (activePage && !activePage.isClosed()) {
    const filename = activeLabel + '-failure-synthetic.png';
    try {
      await activePage.screenshot({path: path.join(output, filename), fullPage: false, animations: 'disabled'});
      screenshots.push(filename);
    } catch { /* Preserve the original failure if the browser already stopped. */ }
  }
  fs.writeFileSync(path.join(output, 'summary.json'), JSON.stringify({status: 'failed', qaSynthetic: true,
    checksCompleted: checks.length, error: String(error), errors, screenshots}, null, 2) + '\n');
  console.error(error);
  process.exitCode = 1;
}).finally(async () => {
  if (browser) await browser.close();
  if (server.listening) await new Promise(resolve => server.close(resolve));
});
