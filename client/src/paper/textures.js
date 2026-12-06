// Paper textures, generated once as SVG noise so the app ships no texture
// images. Each one becomes a CSS variable on <html> that paper.css layers
// into backgrounds (grain, fibres, flecks) or masks (wear on stamps, speck
// on the printed spot art).
let done = false;

export function installPaperTextures() {
  if (done || typeof document === "undefined") return;
  done = true;
  const enc = (s) => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
  const noise = (freq, oct, matrix, size, seed, extra = "") =>
    `<svg xmlns='http://www.w3.org/2000/svg' width='${size}' height='${size}'>` +
    `<filter id='f' x='0' y='0' width='100%' height='100%' color-interpolation-filters='sRGB'>` +
    `<feTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='${oct}' seed='${seed}' stitchTiles='stitch'/>` +
    `<feColorMatrix type='matrix' values='${matrix}'/>${extra}` +
    `</filter><rect width='100%' height='100%' filter='url(#f)'/></svg>`;
  const s = document.documentElement.style;
  s.setProperty("--grain", enc(noise(".8", 3, "0 0 0 0 .25  0 0 0 0 .2  0 0 0 0 .13  .5 0 0 0 -.19", 240, 2)));
  s.setProperty("--grain-soft", enc(noise(".8", 3, "0 0 0 0 .2  0 0 0 0 .2  0 0 0 0 .18  .34 0 0 0 -.13", 240, 4)));
  s.setProperty("--fibres", enc(noise(".004 .55", 2, "0 0 0 0 .5  0 0 0 0 .38  0 0 0 0 .18  .7 0 0 0 -.4", 420, 7)));
  s.setProperty("--flecks", enc(noise(".5", 1, "0 0 0 0 .22  0 0 0 0 .17  0 0 0 0 .12  1 0 0 0 0", 300, 11,
    "<feComponentTransfer><feFuncA type='discrete' tableValues='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .5'/></feComponentTransfer>")));
  s.setProperty("--speck", enc(noise(".9", 2, "0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -3.2 0 0 0 2.9", 160, 9)));
  s.setProperty("--wear", enc(noise(".7", 2, "0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -6 0 0 0 4.6", 180, 5)));
}
