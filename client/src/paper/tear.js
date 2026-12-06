// Torn paper edges as clip-path polygons. Seeded, so an edge looks the same
// on every render and every visit.
function rng(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

// a random walk that stays between 12% and 100% of amp, with a little jitter
function walker(r, amp) {
  let v = amp * 0.5;
  return () => {
    v += (r() - 0.5) * amp * 0.6;
    v = Math.max(amp * 0.12, Math.min(amp, v));
    return Math.max(0, v + (r() - 0.5) * amp * 0.45);
  };
}

// sides: "top,right" etc. Returns a clip-path for an element torn on those sides.
export function tornClip(sides, amp = 8, seed = 3, n = 40) {
  const on = Object.fromEntries(String(sides).split(",").map((k) => [k.trim(), true]));
  const r = rng(seed);
  const pts = [];
  let w = walker(r, amp);
  for (let i = 0; i <= n; i++) pts.push(`${((i / n) * 100).toFixed(2)}% ${on.top ? w().toFixed(1) : 0}px`);
  w = walker(r, amp);
  for (let i = 1; i <= n; i++) pts.push(`${on.right ? `calc(100% - ${w().toFixed(1)}px)` : "100%"} ${((i / n) * 100).toFixed(2)}%`);
  w = walker(r, amp);
  for (let i = n - 1; i >= 0; i--) pts.push(`${((i / n) * 100).toFixed(2)}% ${on.bottom ? `calc(100% - ${w().toFixed(1)}px)` : "100%"}`);
  w = walker(r, amp);
  for (let i = n - 1; i >= 1; i--) pts.push(`${on.left ? w().toFixed(1) : 0}px ${((i / n) * 100).toFixed(2)}%`);
  return `polygon(${pts.join(",")})`;
}

// The torn top edge of a full-width band, plus the lighter paper fibres that
// show along the tear (applied to the band's .p-band__edge child).
export function bandClips(seed) {
  const r = rng(seed);
  const n = 220, amp = 22;
  const top = [], fib = [];
  const w = walker(r, amp);
  for (let i = 0; i <= n; i++) {
    const y = w();
    const x = `${((i / n) * 100).toFixed(2)}%`;
    top.push(`${x} ${y.toFixed(1)}px`);
    fib.push(`${x} ${(y + 2 + r() * 4.5).toFixed(1)}px`);
  }
  return {
    band: `polygon(${top.join(",")},100% 100%,0% 100%)`,
    edge: `polygon(0% 0px,100% 0px,${fib.reverse().join(",")})`,
  };
}
