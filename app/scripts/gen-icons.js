#!/usr/bin/env node
/**
 * Renders the app icon set from SVG with the pre-installed Playwright Chromium.
 * Outputs (in assets/):
 *   icon.png                       1024×1024 opaque (App Store / iOS)
 *   android-icon-foreground.png    1024×1024 transparent, artwork in the 66% safe zone
 *   android-icon-background.png    1024×1024 solid gradient
 *   android-icon-monochrome.png    1024×1024 white silhouette (Android 13 themed icons)
 *   splash-icon.png                1024×1024 transparent
 *   favicon.png                    48×48
 *   store/play-feature-graphic.jpg 1024×500 (Google Play feature graphic)
 *   store/play-icon-512.png        512×512 (Google Play listing icon)
 * Re-run with: npm run gen:icons
 */
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');

const OUT = path.join(__dirname, '..', 'assets');

const BG = `
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#1e3a8a"/>
      <stop offset="0.55" stop-color="#7c3aed"/>
      <stop offset="1" stop-color="#db2777"/>
    </linearGradient>
  </defs>
  <rect width="1024" height="1024" fill="url(#bg)"/>`;

/** Phone with a shattered screen and a cheeky face. `mono` draws a single-colour silhouette. */
const art = (mono = false) => {
  const body = mono ? '#fff' : '#0f172a';
  const screen = mono ? 'none' : '#38bdf8';
  const crack = mono ? '#000' : '#fff';
  const face = mono ? '#fff' : '#facc15';
  const ink = mono ? '#000' : '#111827';
  return `
  <g transform="translate(512 512) rotate(-12) translate(-512 -512)">
    <rect x="322" y="170" width="380" height="684" rx="64" fill="${body}" ${mono ? '' : 'stroke="#fff" stroke-width="14"'}/>
    ${mono ? '' : `<rect x="350" y="226" width="324" height="572" rx="26" fill="${screen}"/>`}
    <g stroke="${crack}" stroke-width="9" stroke-linecap="round" fill="none" opacity="${mono ? 1 : 0.95}">
      <path d="M560 380 L520 300 L536 246"/>
      <path d="M560 380 L650 330 L676 300"/>
      <path d="M560 380 L668 430"/>
      <path d="M560 380 L612 520 L600 600"/>
      <path d="M560 380 L470 440 L380 420"/>
      <path d="M560 380 L452 330 L380 272"/>
      <path d="M520 300 Q600 300 650 330 Q676 390 668 430 Q650 500 612 520 Q520 480 470 440 Q440 380 452 330 Q480 300 520 300"/>
    </g>
  </g>
  <g transform="translate(660 690)">
    <circle r="150" fill="${face}" ${mono ? '' : 'stroke="#fff" stroke-width="12"'}/>
    <path d="M-80 -40 Q-50 -75 -20 -40" stroke="${ink}" stroke-width="16" fill="none" stroke-linecap="round"/>
    <circle cx="55" cy="-40" r="20" fill="${ink}"/>
    <path d="M-85 25 Q0 115 85 25 Z" fill="${ink}"/>
    ${mono ? '' : '<path d="M-10 60 Q25 110 60 55 Z" fill="#ef4444"/>'}
  </g>`;
};

const svg = (inner, w = 1024, h = 1024, vb = '0 0 1024 1024') =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vb}">${inner}</svg>`;

// Adaptive icon foreground: scale the artwork into the central safe zone.
const safe = (inner) => `<g transform="translate(512 512) scale(0.62) translate(-512 -512)">${inner}</g>`;

const feature = `
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="500" viewBox="0 0 1024 500">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#1e3a8a"/><stop offset="0.55" stop-color="#7c3aed"/><stop offset="1" stop-color="#db2777"/>
    </linearGradient>
  </defs>
  <rect width="1024" height="500" fill="url(#bg)"/>
  <g transform="translate(-40 -20) scale(0.52)">${art()}</g>
  <text x="520" y="215" font-family="Arial, Helvetica, sans-serif" font-size="78" font-weight="900" fill="#fff">Troll</text>
  <text x="520" y="300" font-family="Arial, Helvetica, sans-serif" font-size="78" font-weight="900" fill="#facc15">Màn Hình</text>
  <text x="522" y="360" font-family="Arial, Helvetica, sans-serif" font-size="30" fill="#e0e7ff">Vỡ màn hình • Virus • Bị hack</text>
</svg>`;

async function render(page, markup, file, w, h, transparent) {
  await page.setViewportSize({ width: w, height: h });
  await page.setContent(
    `<html><body style="margin:0;background:${transparent ? 'transparent' : '#0f172a'}">${markup}</body></html>`,
  );
  const target = path.join(OUT, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  // JPEG for opaque store graphics: Google Play rejects feature graphics with an alpha channel.
  const type = file.endsWith('.jpg') ? 'jpeg' : 'png';
  await page.screenshot({
    path: target,
    type,
    quality: type === 'jpeg' ? 92 : undefined,
    omitBackground: transparent,
    clip: { x: 0, y: 0, width: w, height: h },
  });
  console.log('wrote', file);
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ deviceScaleFactor: 1 });

  await render(page, svg(BG + art()), 'icon.png', 1024, 1024, false);
  await render(page, svg(safe(art())), 'android-icon-foreground.png', 1024, 1024, true);
  await render(page, svg(BG), 'android-icon-background.png', 1024, 1024, false);
  await render(page, svg(safe(art(true))), 'android-icon-monochrome.png', 1024, 1024, true);
  await render(page, svg(art()), 'splash-icon.png', 1024, 1024, true);
  await render(page, svg(BG + art(), 48, 48), 'favicon.png', 48, 48, false);
  await render(page, svg(BG + art(), 512, 512), 'store/play-icon-512.png', 512, 512, false);
  await render(page, feature, 'store/play-feature-graphic.jpg', 1024, 500, false);

  await browser.close();
})();
