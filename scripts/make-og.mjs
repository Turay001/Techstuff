import { chromium } from '@playwright/test'
import fs from 'node:fs/promises'
import path from 'node:path'

const root = process.cwd()
const sourcePath = path.join(root, '.og-source.html')
const outputPath = path.join(root, 'public', 'og-image.png')

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<style>
  @font-face {
    font-family: 'Syne';
    font-weight: 800;
    src: url('node_modules/@fontsource/syne/files/syne-latin-800-normal.woff2') format('woff2');
  }
  @font-face {
    font-family: 'Space Mono';
    font-weight: 400;
    src: url('node_modules/@fontsource/space-mono/files/space-mono-latin-400-normal.woff2') format('woff2');
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: 1200px; height: 630px; }
  body {
    background: #080a0c;
    color: #eaf6fa;
    font-family: 'Space Mono', monospace;
    position: relative;
    overflow: hidden;
  }
  .glow {
    position: absolute; inset: -30% -10% auto auto; width: 720px; height: 720px;
    background: radial-gradient(circle, rgba(124,232,255,0.20) 0%, rgba(124,232,255,0.05) 42%, transparent 68%);
  }
  .glow2 {
    position: absolute; inset: auto auto -40% -20%; width: 640px; height: 640px;
    background: radial-gradient(circle, rgba(124,232,255,0.10) 0%, transparent 65%);
  }
  .grid {
    position: absolute; inset: 0;
    background-image:
      linear-gradient(rgba(124,232,255,0.055) 1px, transparent 1px),
      linear-gradient(90deg, rgba(124,232,255,0.055) 1px, transparent 1px);
    background-size: 60px 60px;
    mask-image: linear-gradient(180deg, rgba(0,0,0,0.9), rgba(0,0,0,0.35));
  }
  .frame { position: absolute; inset: 32px; border: 1px solid rgba(124,232,255,0.18); }
  .corner { position: absolute; width: 26px; height: 26px; border-color: rgba(124,232,255,0.7); border-style: solid; }
  .corner.tl { top: -1px; left: -1px; border-width: 2px 0 0 2px; }
  .corner.tr { top: -1px; right: -1px; border-width: 2px 2px 0 0; }
  .corner.bl { bottom: -1px; left: -1px; border-width: 0 0 2px 2px; }
  .corner.br { bottom: -1px; right: -1px; border-width: 0 2px 2px 0; }
  .content { position: relative; z-index: 2; height: 100%; padding: 78px 86px 70px; display: flex; flex-direction: column; }
  .top { display: flex; align-items: center; justify-content: space-between; }
  .brand { display: flex; align-items: center; gap: 14px; }
  .mark {
    width: 44px; height: 44px; border: 1px solid rgba(124,232,255,0.55);
    display: grid; place-items: center; font-family: 'Syne', sans-serif; font-weight: 800;
    font-size: 19px; color: #7ce8ff; letter-spacing: 0.02em;
  }
  .brand-name { font-family: 'Syne', sans-serif; font-weight: 800; font-size: 26px; letter-spacing: -0.02em; }
  .brand-sub { display: block; margin-top: 3px; font-size: 10px; letter-spacing: 0.28em; color: #7f9aa4; }
  .badge { font-size: 10px; letter-spacing: 0.22em; color: #7ce8ff; border: 1px solid rgba(124,232,255,0.35); padding: 9px 14px; }
  h1 {
    margin-top: 58px; max-width: 960px;
    font-family: 'Syne', sans-serif; font-weight: 800;
    font-size: 64px; line-height: 0.98; letter-spacing: -0.045em;
  }
  h1 span { color: #7ce8ff; }
  .lede { margin-top: 24px; max-width: 760px; font-size: 17px; line-height: 1.55; color: #9db0b8; }
  .bottom { margin-top: auto; display: flex; align-items: flex-end; justify-content: space-between; padding-top: 30px; border-top: 1px solid rgba(124,232,255,0.16); }
  .divisions { display: flex; gap: 26px; font-size: 12px; letter-spacing: 0.18em; color: #cfe4ea; }
  .divisions span::before { content: '/'; margin-right: 10px; color: #7ce8ff; }
  .contact { text-align: right; font-size: 11px; letter-spacing: 0.12em; color: #7f9aa4; }
  .contact strong { display: block; margin-bottom: 5px; color: #7ce8ff; font-weight: 400; letter-spacing: 0.2em; }
</style>
</head>
<body>
  <div class="glow"></div>
  <div class="glow2"></div>
  <div class="grid"></div>
  <div class="frame">
    <span class="corner tl"></span><span class="corner tr"></span>
    <span class="corner bl"></span><span class="corner br"></span>
  </div>
  <main class="content">
    <div class="top">
      <div class="brand">
        <div class="mark">TS</div>
        <div>
          <div class="brand-name">TECHSTUFF</div>
          <span class="brand-sub">SIERRA LEONE</span>
        </div>
      </div>
      <div class="badge">SERVICES / PRODUCTS / ACADEMY</div>
    </div>
    <h1>Technology built for <span>real problems.</span></h1>
    <p class="lede">Practical services, purposeful products and hands-on training for organisations and people in Sierra Leone.</p>
    <div class="bottom">
      <div class="divisions"><span>Services</span><span>Products</span><span>Academy</span></div>
      <div class="contact"><strong>START A CONVERSATION</strong>WhatsApp +232 74 260405</div>
    </div>
  </main>
</body>
</html>`

await fs.writeFile(sourcePath, html, 'utf8')
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await (await browser.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })).newPage()
await page.goto('file:///' + sourcePath.replaceAll('\\', '/'), { waitUntil: 'load' })
await page.evaluate(() => document.fonts.ready)
await page.waitForTimeout(300)
await page.screenshot({ path: outputPath, type: 'png' })
await browser.close()
await fs.unlink(sourcePath)
const stat = await fs.stat(outputPath)
console.log(JSON.stringify({ outputPath, bytes: stat.size }))
