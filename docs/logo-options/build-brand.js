// Renders the PNG brand assets from graspr-mark.svg and graspr-app-icon.svg with
// headless Chromium: node docs/logo-options/build-brand.js
// The favicon.ico is then packed from the fav-16/32/48 PNGs it leaves in the temp
// folder (Pillow: Image.save("favicon.ico", sizes=[(16,16),(32,32),(48,48)])).
const { chromium } = require("@playwright/test");
const fs = require("fs"); const path = require("path");
const root = process.argv[2] || path.resolve(__dirname, "../..");
const favDir = process.argv[3] || require("os").tmpdir();
const mark = fs.readFileSync(path.join(root, "docs/logo-options/graspr-mark.svg"), "utf8");
const app = fs.readFileSync(path.join(root, "docs/logo-options/graspr-app-icon.svg"), "utf8");
const fonts = '<link href="https://fonts.googleapis.com/css2?family=Big+Shoulders+Display:wght@900&display=swap" rel="stylesheet">';
const shots = [
  ["client/public/apple-touch-icon.png", 180, 180, `<style>html,body{margin:0}svg{width:180px;height:180px;display:block}</style>${app.replace('rx="14"','rx="0"')}`],
  ["client/public/brand/logo-mark-512.png", 512, 512, `<style>html,body{margin:0;background:transparent}svg{width:512px;height:512px;display:block}</style>${mark}`],
  ["client/public/brand/app-icon-512.png", 512, 512, `<style>html,body{margin:0;background:transparent}svg{width:512px;height:512px;display:block}</style>${app}`],
  ...[16, 32, 48].map((s) => [`fav-${s}.png`, s, s, `<style>html,body{margin:0;background:transparent}svg{width:${s}px;height:${s}px;display:block}</style>${mark}`]),
  ...[["logo-wordmark-light.png", "#F3F1EB", "#1A2131", mark], ["logo-wordmark-dark.png", "#E6E3DA", "#1A2131", mark], ["logo-wordmark-on-dark.png", "#1A2131", "#F3F1EB", app]].map(([f, bg, fg, m]) =>
    [`client/public/brand/${f}`, 1100, 320, `${fonts}<style>html,body{margin:0}body{height:320px;display:flex;align-items:center;justify-content:center;gap:34px;background:${bg};color:${fg}}
     svg{width:170px;height:170px}.wm{font:900 150px/1 "Big Shoulders Display",sans-serif;text-transform:uppercase;letter-spacing:.02em}</style>${m}<div class="wm">Graspr</div>`]),
];
(async () => {
  const b = await chromium.launch();
  for (const [out, w, h, html] of shots) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    await p.setContent(html, { waitUntil: "networkidle" });
    await p.evaluate(() => document.fonts.ready);
    const dest = out.startsWith("fav-") ? path.join(favDir, out) : path.join(root, out);
    await p.screenshot({ path: dest, omitBackground: true });
    await p.close();
  }
  await b.close();
})();
