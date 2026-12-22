// Figures a question can carry (server/skills/figures.js has the spec):
// a DILR set's setup and clues with a board to mark, tables and charts for
// DI, Venn diagrams, and small seat pictures used as answer options.
//
// Everything here is drawn in plain SVG or HTML. The boards, the struck-out
// clues and the Venn boxes are rough work: nothing on them is sent or saved,
// and they start blank with each question (the parent keys them by token).
import { useLayoutEffect, useRef, useState } from "react";
import { cx } from "../../paper/ui.jsx";

// A box that scrolls sideways when what's in it is wider than the page. The
// right edge fades while there's more to see, so nobody misses a column.
// `onWidth` hears how wide the box is, for charts that draw to fit it.
function SideScroll({ onWidth, children }) {
  const ref = useRef(null);
  const [more, setMore] = useState(false);
  useLayoutEffect(() => {
    const el = ref.current;
    const look = () => {
      onWidth?.(el.clientWidth);
      setMore(el.scrollWidth - el.clientWidth - el.scrollLeft > 4);
    };
    look();
    const ro = new ResizeObserver(look);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    el.addEventListener("scroll", look, { passive: true });
    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", look);
    };
  }, [onWidth]);
  return <div ref={ref} className={cx("p-sidescroll", more && "is-more")}>{children}</div>;
}

export function Figure({ fig, rough = true }) {
  if (!fig) return null;
  switch (fig.kind) {
    case "puzzle":
      return <Puzzle fig={fig} rough={rough} />;
    case "table":
      return <DataTable fig={fig} />;
    case "bars":
      return <Bars fig={fig} />;
    case "lines":
      return <Lines fig={fig} />;
    case "pie":
      return <Pie fig={fig} />;
    case "venn":
      return <Venn fig={fig} rough={rough} />;
    case "seats":
      return <SeatPic fig={fig} />;
    case "sketch":
      return <GridSketch fig={fig} />;
    case "dset":
      return <SetsToRead fig={fig} />;
    case "passage":
      return <Passage fig={fig} />;
    case "numbered":
      return <Numbered fig={fig} />;
    case "rcq":
      return <RcQuestion fig={fig} />;
    default:
      return null;
  }
}

// ── A DILR set ────────────────────────────────────────────────────────────
function Puzzle({ fig, rough }) {
  const [used, setUsed] = useState(() => new Set());
  const toggle = (i) =>
    setUsed((s) => {
      const t = new Set(s);
      t.has(i) ? t.delete(i) : t.add(i);
      return t;
    });
  return (
    <div className="p-puz">
      <p className="p-puz__setup">{fig.setup}</p>
      {fig.clues.length > 0 && <ol className="p-puz__clues">
        {fig.clues.map((c, i) =>
          rough ? (
            <li key={i}>
              <button
                type="button"
                className={cx("p-puz__clue", used.has(i) && "is-used")}
                aria-pressed={used.has(i)}
                title={used.has(i) ? "Mark as not used yet" : "Cross off once you've used it"}
                onClick={() => toggle(i)}
              >
                <span className="p-puz__n">{i + 1}</span>
                <span className="p-puz__t">{c}</span>
              </button>
            </li>
          ) : (
            <li key={i} className="p-puz__clue">
              <span className="p-puz__n">{i + 1}</span>
              <span className="p-puz__t">{c}</span>
            </li>
          )
        )}
      </ol>}
      {fig.state && (
        <div className="p-puz__state">
          <p className="p-puz__where">Where you are</p>
          {fig.state.map((st, i) => (st.kind === "seats" ? <SeatPic key={i} fig={st} /> : <DataTable key={i} fig={st} />))}
        </div>
      )}
      {rough && fig.clues.length > 1 && <p className="p-puz__tip">Tap a clue to cross it off once you've used it.</p>}
      {rough && fig.board?.kind === "grid" && <GridBoard b={fig.board} />}
      {rough && (fig.board?.kind === "row" || fig.board?.kind === "circle") && <SeatBoard b={fig.board} />}
    </div>
  );
}

// A tick-and-cross grid, like the one you'd draw on the rough sheet.
const MARKS = ["", "✓", "✗"];
function GridBoard({ b }) {
  const [cells, setCells] = useState({});
  const cycle = (k) => setCells((c) => ({ ...c, [k]: ((c[k] || 0) + 1) % 3 }));
  return (
    <div className="p-board">
      <p className="p-board__t">Your grid <span>Tap a box once for ✓ and again for ✗. It's rough work, so nothing here gets checked.</span></p>
      <SideScroll>
        <table className="p-gridb">
          <thead>
            <tr>
              <th rowSpan={2} />
              {b.cols.map((c) => (
                <th key={c.name} colSpan={c.values.length} className="p-gridb__grp" scope="colgroup">{c.name}</th>
              ))}
            </tr>
            <tr>
              {b.cols.flatMap((c, ci) =>
                c.values.map((v, vi) => (
                  <th key={`${c.name}:${v}`} scope="col" className={cx(vi === 0 && ci > 0 && "p-gridb__edge")}>{v}</th>
                ))
              )}
            </tr>
          </thead>
          <tbody>
            {b.rows.map((r) => (
              <tr key={r}>
                <th scope="row">{r}</th>
                {b.cols.flatMap((c, ci) =>
                  c.values.map((v, vi) => {
                    const k = `${r}|${c.name}|${v}`;
                    const m = cells[k] || 0;
                    return (
                      <td key={k} className={cx(vi === 0 && ci > 0 && "p-gridb__edge")}>
                        <button
                          type="button"
                          className={cx("p-gridb__cell", m === 1 && "is-yes", m === 2 && "is-no")}
                          aria-label={`${r}, ${v}: ${m === 1 ? "yes" : m === 2 ? "no" : "blank"}`}
                          onClick={() => cycle(k)}
                        >
                          {MARKS[m]}
                        </button>
                      </td>
                    );
                  })
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </SideScroll>
    </div>
  );
}

// Seats to write initials into: a row numbered from the left, or a round
// table with seat 1 at the bottom and the rest going clockwise.
function SeatBoard({ b }) {
  const [names, setNames] = useState(() => Array(b.seats).fill(""));
  const set = (i, v) => setNames((n) => n.map((x, k) => (k === i ? v.toUpperCase().slice(0, 3) : x)));
  const seat = (i) => (
    <input
      key={i}
      className="p-seatb__in"
      value={names[i]}
      maxLength={3}
      autoComplete="off"
      aria-label={`Seat ${i + 1}`}
      onChange={(e) => set(i, e.target.value)}
    />
  );
  if (b.kind === "row") {
    return (
      <div className="p-board">
        <p className="p-board__t">Your seats <span>Write initials in. It's rough work, so nothing here gets checked.</span></p>
        <div className="p-seatb p-seatb--row">
          {names.map((_, i) => (
            <label key={i} className="p-seatb__seat">
              {seat(i)}
              <span>{i + 1}</span>
            </label>
          ))}
        </div>
      </div>
    );
  }
  const n = b.seats;
  return (
    <div className="p-board">
      <p className="p-board__t">Your table <span>Seats run clockwise, seen from above. Write initials in; nothing here is checked.</span></p>
      <div className="p-seatb p-seatb--circle">
        <svg viewBox="0 0 200 200" aria-hidden="true">
          <circle cx="100" cy="100" r="54" className="p-seatb__table" />
          <path d="M 132 124 A 36 36 0 0 1 68 124" className="p-seatb__arrow" markerEnd="url(#cw)" />
          <text x="100" y="96" className="p-seatb__cw">clockwise</text>
          <defs>
            <marker id="cw" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M0,0 L10,5 L0,10 z" fill="currentColor" />
            </marker>
          </defs>
        </svg>
        {names.map((_, i) => {
          const [x, y] = clockPos(i, n, 41);
          return (
            <span key={i} className="p-seatb__abs" style={{ left: `${50 + x}%`, top: `${50 + y}%` }}>
              {seat(i)}
            </span>
          );
        })}
      </div>
    </div>
  );
}

// Seat i of n round a table, seat 0 at the bottom, going clockwise on screen.
// Returns an offset from the centre, in whatever unit r is.
function clockPos(i, n, r) {
  const a = Math.PI + (2 * Math.PI * i) / n; // clock angle from 12 o'clock
  return [r * Math.sin(a), -r * Math.cos(a)];
}

// ── A grid sketch, for "which grid would you draw" options ────────────────
const SAMPLE = { tick: "✓", num: "3", word: "·", wl: "W", blank: "" };
export function OptionPic({ fig }) {
  return fig.kind === "sketch" ? <GridSketch fig={fig} /> : <SeatPic fig={fig} />;
}
export function GridSketch({ fig }) {
  const cols = fig.extra ? [...fig.cols, fig.extra] : fig.cols;
  return (
    <span className="p-sketch" aria-hidden="true">
      <table>
        <thead>
          <tr>
            <th>{fig.corner || ""}</th>
            {cols.map((c, i) => <th key={i} className={fig.extra && i === cols.length - 1 ? "is-extra" : undefined}>{c}</th>)}
          </tr>
        </thead>
        <tbody>
          {fig.rows.map((r, i) => (
            <tr key={i}>
              <th>{r}</th>
              {cols.map((c, j) => (
                <td key={j} className={fig.extra && j === cols.length - 1 ? "is-extra" : undefined}>
                  {fig.cell === "wl" && fig.rows[i] === c ? "×" : i === 0 && j === 0 ? SAMPLE[fig.cell] : ""}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </span>
  );
}

// ── A seat picture, for answer options ────────────────────────────────────
export function SeatPic({ fig }) {
  const who = {};
  for (const [k, v] of Object.entries(fig.at)) who[v] = k;
  if (fig.shape === "row") {
    const w = 34;
    const width = fig.n * w + 4;
    return (
      <span className="p-seatpic">
        <svg viewBox={`0 0 ${width} 36`} width={Math.min(width, 260)} aria-hidden="true">
          {Array.from({ length: fig.n }, (_, i) => {
            const x = 2 + i * w;
            const name = who[i];
            const dots = fig.gaps && !name;
            return (
              <g key={i}>
                {name ? (
                  <>
                    <rect x={x + 2} y="3" width={w - 4} height="30" rx="5" className="p-seatpic__seat" />
                    <text x={x + w / 2} y="23" className="p-seatpic__name">{name}</text>
                  </>
                ) : dots ? (
                  <text x={x + w / 2} y="23" className="p-seatpic__gap">…</text>
                ) : (
                  <line x1={x + 8} x2={x + w - 8} y1="26" y2="26" className="p-seatpic__empty" />
                )}
              </g>
            );
          })}
        </svg>
        {fig.either && <span className="p-seatpic__note">either way round</span>}
      </span>
    );
  }
  const n = fig.n;
  return (
    <span className="p-seatpic">
      <svg viewBox="0 0 120 120" width="112" aria-hidden="true">
        <circle cx="60" cy="60" r="28" className="p-seatpic__table" />
        {Array.from({ length: n }, (_, i) => {
          const [x, y] = clockPos(i, n, 44);
          const name = who[i];
          const out = fig.facing?.[name] === "out";
          const [fx, fy] = clockPos(i, n, out ? 60 : 26);
          return (
            <g key={i}>
              {name ? (
                <>
                  <line x1={60 + x} y1={60 + y} x2={60 + fx} y2={60 + fy} className="p-seatpic__face" />
                  <circle cx={60 + x} cy={60 + y} r="11" className="p-seatpic__seat" />
                  <text x={60 + x} y={60 + y + 4.5} className="p-seatpic__name">{name}</text>
                </>
              ) : (
                <circle cx={60 + x} cy={60 + y} r="3" className="p-seatpic__dot" />
              )}
            </g>
          );
        })}
      </svg>
    </span>
  );
}

// ── DI: tables and charts ─────────────────────────────────────────────────
const fmt = (v) => (typeof v === "number" ? v.toLocaleString("en-IN") : v);

function DataTable({ fig }) {
  return (
    <figure className="p-fig">
      <SideScroll>
        <table className="p-dtable">
          {fig.title && <caption>{fig.title}</caption>}
          <thead>
            <tr>
              {fig.cols.map((c, i) => (
                <th key={i} scope="col">{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {fig.rows.map((r, i) => (
              <tr key={i}>
                {r.map((c, j) =>
                  j === 0 ? (
                    <th key={j} scope="row">{c}</th>
                  ) : (
                    <td key={j} className={typeof c === "number" ? "is-num" : undefined}>{fmt(c)}</td>
                  )
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </SideScroll>
      {fig.note && <figcaption>{fig.note}</figcaption>}
    </figure>
  );
}

const SERIES = ["var(--pen)", "var(--qa)", "var(--stamp)", "var(--violet)", "var(--graphite)"];

// A scale from 0 to a round number above the largest value.
function scale(max) {
  if (max <= 0) return { top: 1, step: 1 };
  const raw = max / 4;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw);
  return { top: Math.ceil(max / step) * step, step };
}

function Legend({ series }) {
  if (series.length < 2) return null;
  return (
    <p className="p-legend">
      {series.map((s, i) => (
        <span key={s.name}><i style={{ background: SERIES[i] }} />{s.name}</span>
      ))}
    </p>
  );
}

// Charts draw to the width they're given, so on a phone every bar is on the
// screen with its labels still full size. They stop narrowing where the
// numbers over the bars would run into each other, and scroll from there.
const CHART_W = 560;
const textW = (s, size) => String(s).length * size * 0.6;
function chartWidth(box, need) {
  return Math.round(Math.min(CHART_W, Math.max(box || CHART_W, need, 240)));
}
const tickW = (top) => Math.max(26, textW(fmt(top), 11) + 12);
const longestWord = (cats) => Math.max(...cats.flatMap((c) => String(c).split(" ")).map((w) => textW(w, 12)));

// A name under the axis, on two lines when one won't fit
function CatLabel({ x, y, w, text }) {
  const words = String(text).split(" ");
  if (textW(text, 12) <= w || words.length < 2) return <text x={x} y={y} className="p-chart__cat" textAnchor="middle">{text}</text>;
  const half = Math.ceil(words.length / 2);
  return (
    <text x={x} y={y} className="p-chart__cat" textAnchor="middle">
      <tspan x={x}>{words.slice(0, half).join(" ")}</tspan>
      <tspan x={x} dy="14">{words.slice(half).join(" ")}</tspan>
    </text>
  );
}

function Axes({ fig, W, H, L, B, top, step, children }) {
  const ticks = [];
  for (let v = 0; v <= top + 1e-9; v += step) ticks.push(v);
  const y = (v) => H - B - ((H - B - 12) * v) / top;
  return (
    <>
      {ticks.map((t) => (
        <g key={t}>
          <line x1={L} x2={W - 6} y1={y(t)} y2={y(t)} className="p-chart__grid" />
          <text x={L - 6} y={y(t) + 4} className="p-chart__tick" textAnchor="end">{fmt(Math.round(t * 100) / 100)}</text>
        </g>
      ))}
      {children(y)}
      <line x1={L} x2={W - 6} y1={H - B} y2={H - B} className="p-chart__axis" />
      {fig.unit && <text x={L} y="10" className="p-chart__unit">{fig.unit}</text>}
    </>
  );
}

function Bars({ fig }) {
  const [box, setBox] = useState(0);
  const vals = fig.series.flatMap((s) => s.values);
  const { top, step } = scale(Math.max(...vals));
  const H = 280, B = 46, L = tickW(top);
  const numW = Math.max(...vals.map((v) => textW(fmt(v), 11))) + 2;
  const need = L + 10 + fig.cats.length * (Math.max(numW * fig.series.length, longestWord(fig.cats)) + 8);
  const W = chartWidth(box, need);
  const gw = (W - L - 10) / fig.cats.length;
  const bw = Math.min(40, (gw - 8) / fig.series.length);
  return (
    <figure className="p-fig">
      {fig.title && <figcaption className="p-fig__t">{fig.title}</figcaption>}
      <SideScroll onWidth={setBox}>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: W }} className="p-chart" role="img" aria-label={chartLabel(fig)}>
        <Axes fig={fig} W={W} H={H} L={L} B={B} top={top} step={step}>
          {(y) =>
            fig.cats.map((c, ci) => {
              const gx = L + 5 + ci * gw + (gw - bw * fig.series.length) / 2;
              return (
                <g key={c}>
                  {fig.series.map((s, si) => {
                    const v = s.values[ci];
                    const x = gx + si * bw;
                    return (
                      <g key={s.name}>
                        <rect x={x + 1} y={y(v)} width={bw - 2} height={y(0) - y(v)} fill={SERIES[si]} className="p-chart__bar" />
                        <text x={x + bw / 2} y={y(v) - 4} className="p-chart__val" textAnchor="middle">{fmt(v)}</text>
                      </g>
                    );
                  })}
                  <CatLabel x={L + 5 + ci * gw + gw / 2} y={H - B + 18} w={gw} text={c} />
                </g>
              );
            })
          }
        </Axes>
      </svg>
      </SideScroll>
      <Legend series={fig.series} />
    </figure>
  );
}

function Lines({ fig }) {
  const [box, setBox] = useState(0);
  const vals = fig.series.flatMap((s) => s.values);
  const { top, step } = scale(Math.max(...vals));
  const H = 280, B = 46, L = tickW(top);
  const need = L + 30 + (fig.cats.length - 1) * (Math.max(longestWord(fig.cats), ...vals.map((v) => textW(fmt(v), 11))) + 6);
  const W = chartWidth(box, need);
  const gw = (W - L - 30) / (fig.cats.length - 1 || 1);
  const x = (i) => L + 15 + i * gw;
  return (
    <figure className="p-fig">
      {fig.title && <figcaption className="p-fig__t">{fig.title}</figcaption>}
      <SideScroll onWidth={setBox}>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: W }} className="p-chart" role="img" aria-label={chartLabel(fig)}>
        <Axes fig={fig} W={W} H={H} L={L} B={B} top={top} step={step}>
          {(y) => (
            <>
              {fig.series.map((s, si) => (
                <g key={s.name}>
                  <polyline points={s.values.map((v, i) => `${x(i)},${y(v)}`).join(" ")} stroke={SERIES[si]} className="p-chart__line" />
                  {s.values.map((v, i) => (
                    <g key={i}>
                      <circle cx={x(i)} cy={y(v)} r="3.5" fill={SERIES[si]} />
                      <text x={x(i)} y={y(v) - 8} className="p-chart__val" textAnchor="middle">{fmt(v)}</text>
                    </g>
                  ))}
                </g>
              ))}
              {fig.cats.map((c, i) => (
                <CatLabel key={c} x={x(i)} y={H - B + 18} w={gw} text={c} />
              ))}
            </>
          )}
        </Axes>
      </svg>
      </SideScroll>
      <Legend series={fig.series} />
    </figure>
  );
}

function Pie({ fig }) {
  const total = fig.slices.reduce((a, s) => a + s.value, 0);
  const R = 92, cx0 = 130, cy0 = 120;
  let at = 0;
  const parts = fig.slices.map((s, i) => {
    const a0 = (at / total) * 2 * Math.PI;
    at += s.value;
    const a1 = (at / total) * 2 * Math.PI;
    const p = (a, r = R) => [cx0 + r * Math.sin(a), cy0 - r * Math.cos(a)];
    const [x0, y0] = p(a0);
    const [x1, y1] = p(a1);
    const [lx, ly] = p((a0 + a1) / 2, R * 0.64);
    const big = a1 - a0 > Math.PI ? 1 : 0;
    const d = fig.slices.length === 1 ? "" : `M${cx0},${cy0} L${x0},${y0} A${R},${R} 0 ${big} 1 ${x1},${y1} Z`;
    const share = (100 * s.value) / total;
    return { s, d, lx, ly, share, fill: PIE[i % PIE.length] };
  });
  const label = (pt) => (fig.unit === "%" ? `${fmt(pt.s.value)}%` : fig.unit ? `${fmt(pt.s.value)}` : `${Math.round(pt.share * 10) / 10}%`);
  return (
    <figure className="p-fig">
      {fig.title && <figcaption className="p-fig__t">{fig.title}</figcaption>}
      <div className="p-pie">
        <svg viewBox="0 0 260 240" className="p-chart p-chart--pie" role="img" aria-label={chartLabel(fig)}>
          {parts.map((pt) => (
            <path key={pt.s.name} d={pt.d} fill={pt.fill} className="p-chart__slice" />
          ))}
          {parts.map((pt) => (
            <text key={pt.s.name} x={pt.lx} y={pt.ly + 4} className="p-chart__plab" textAnchor="middle">{label(pt)}</text>
          ))}
        </svg>
        <ul className="p-legend p-legend--col">
          {parts.map((pt) => (
            <li key={pt.s.name}><i style={{ background: pt.fill }} />{pt.s.name}</li>
          ))}
        </ul>
      </div>
      {fig.unit && fig.unit !== "%" && <p className="p-qhint">Values in {fig.unit}.</p>}
    </figure>
  );
}
const PIE = ["#2342A0", "#2B6E4A", "#AE2329", "#563F8E", "#B8862B", "#3A3E44", "#3D8FA8", "#8A5A2B"];

// A screen reader gets the numbers as text.
function chartLabel(fig) {
  if (fig.kind === "pie") return `${fig.title ? `${fig.title}. ` : ""}${fig.slices.map((s) => `${s.name} ${fmt(s.value)}`).join(", ")}`;
  const per = fig.series.map((s) => `${s.name}: ${fig.cats.map((c, i) => `${c} ${fmt(s.values[i])}`).join(", ")}`);
  return `${fig.title ? `${fig.title}. ` : ""}${fig.unit ? `In ${fig.unit}. ` : ""}${per.join(". ")}`;
}

// ── Venn diagrams ─────────────────────────────────────────────────────────
// Where each region's number sits, as % of the picture, for 2 and 3 sets.
const VENN = {
  2: {
    box: [400, 250],
    circles: [[150, 130, 98], [250, 130, 98]],
    labels: [[95, 22, "end"], [305, 22, "start"]],
    regions: { 0: [100, 130], 1: [300, 130], "01": [200, 130], out: [365, 232] },
  },
  3: {
    box: [400, 360],
    circles: [[155, 135, 98], [245, 135, 98], [200, 213, 98]],
    labels: [[92, 30, "end"], [308, 30, "start"], [312, 318, "start"]],
    regions: { 0: [112, 105], 1: [288, 105], 2: [200, 268], "01": [200, 88], "02": [140, 205], "12": [260, 205], "012": [200, 160], out: [365, 345] },
  },
};

function Venn({ fig, rough }) {
  const n = fig.sets.length;
  const L = VENN[n];
  const [typed, setTyped] = useState({});
  if (!L) return <VennList fig={fig} />;
  const [w, h] = L.box;
  const pct = ([x, y]) => ({ left: `${(100 * x) / w}%`, top: `${(100 * y) / h}%` });
  const regionName = (k) =>
    k === "out" ? `none of ${fig.sets.join(", ")}` : [...k].map((c) => fig.sets[Number(c)]).join(" and ") + (k.length < n ? " only" : "");
  return (
    <figure className="p-fig">
      <div className="p-venn" style={{ aspectRatio: `${w} / ${h}` }}>
        <svg viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
          <rect x="1" y="1" width={w - 2} height={h - 2} className="p-venn__box" />
          {L.circles.map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} className="p-venn__c" style={{ stroke: SERIES[i] }} />
          ))}
          {L.labels.map(([x, y, anchor], i) => (
            <text key={i} x={x} y={y} textAnchor={anchor} className="p-venn__lab" style={{ fill: SERIES[i] }}>{fig.sets[i]}</text>
          ))}
        </svg>
        {Object.entries(L.regions).map(([k, pos]) => {
          const v = fig.values?.[k];
          if (v !== undefined) {
            return (
              <span key={k} className="p-venn__v" style={pct(pos)} aria-label={`${regionName(k)}: ${v}`}>{fmt(v)}</span>
            );
          }
          if (!rough) return null;
          return (
            <input
              key={k}
              className="p-venn__in"
              style={pct(pos)}
              inputMode="numeric"
              maxLength={4}
              aria-label={`Your note for ${regionName(k)}`}
              value={typed[k] || ""}
              onChange={(e) => setTyped((t) => ({ ...t, [k]: e.target.value.replace(/[^0-9a-z?]/gi, "") }))}
            />
          );
        })}
      </div>
      <figcaption>
        {fig.total !== undefined && <>Total {fmt(fig.total)}. </>}
        {rough && <span className="p-qhint">The empty boxes are for your own working; nothing in them is checked.</span>}
      </figcaption>
    </figure>
  );
}

// Four sets don't draw well as circles: list the known regions instead.
function VennList({ fig }) {
  // four sets: a table of regions, the ones in a single set first, then
  // pairs, threes and all of them, with "none" last
  const list = (names) => (names.length < 2 ? names[0] : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`);
  const name = (k) =>
    k === "out" ? "None of them" : k.length === fig.sets.length ? `All ${fig.sets.length}` : `${list([...k].map((c) => fig.sets[Number(c)]))} only`;
  const order = (k) => (k === "out" ? 99 : k.length);
  const rows = Object.entries(fig.values || {}).sort(([a], [b]) => order(a) - order(b) || a.localeCompare(b));
  // a question built from counts only gives a region or two, which its
  // wording already says; a table of them would just repeat it
  if (rows.length < 4) return null;
  return (
    <figure className="p-fig">
      <table className="p-dtable p-vennlist">
        <tbody>
          {rows.map(([k, v]) => (
            <tr key={k}>
              <th scope="row">{name(k)}</th>
              <td className="is-num">{fmt(v)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {fig.total !== undefined && <figcaption>Total {fmt(fig.total)}.</figcaption>}
    </figure>
  );
}

// ── Sets to choose between (Set selection, M7) ───────────────────────────
// Whole DILR sets to read, not solve: the setup, the data and the question
// stems, with typed answers marked. One set fills the sheet; four (brief)
// sit side by side, numbered like the options below them.
function SetsToRead({ fig }) {
  const many = fig.sets.length > 1;
  return (
    <div className={cx("p-sets", many && "p-sets--four")}>
      {fig.sets.map((s, i) => (
        <article key={i} className="p-set">
          <header className="p-set__head">
            {many && <span className="p-set__n">{i + 1}</span>}
            <h3 className="p-set__t">{s.title}</h3>
            <span className="p-set__type">{s.type}</span>
          </header>
          {s.setup.split(/\n\s*\n/).map((para, k) => (
            <p key={k} className="p-set__setup">{para}</p>
          ))}
          {s.data?.kind === "clues" ? (
            <ol className="p-set__clues">
              {s.data.items.map((c, k) => (
                <li key={k}>{c}</li>
              ))}
            </ol>
          ) : (
            s.data && <Figure fig={s.data} rough={false} />
          )}
          <p className="p-set__qh">Questions</p>
          <ol className="p-set__qs">
            {s.questions.map((q, k) => (
              <li key={k}>
                {q.text}
                {q.tita && <span className="p-set__tita">Typed answer</span>}
              </li>
            ))}
          </ol>
        </article>
      ))}
    </div>
  );
}

// ── VARC (M8) ─────────────────────────────────────────────────────────────
// A passage on the page: paragraphs of plain text, with marked sentences
// (underlined, highlighted, or labelled A and B), one paragraph picked out
// (focus), or numbered blanks for a cloze.
function Passage({ fig }) {
  return (
    <figure className="p-psg">
      {fig.title && <figcaption className="p-psg__t">{fig.title}</figcaption>}
      {fig.paras.map((parts, i) => (
        <p key={i} className={cx("p-psg__p", fig.focus === i && "is-focus", fig.focus != null && fig.focus !== i && "is-dim")}>
          {fig.focus === i && <span className="sr-only">The marked paragraph: </span>}
          {parts.map((x, k) => {
            if (typeof x === "string") return <span key={k}>{x}</span>;
            if (x.blank != null)
              return (
                <span key={k} className="p-psg__blank" aria-label={`blank ${x.blank}`}>
                  {x.blank}
                </span>
              );
            if (x.mark === "A" || x.mark === "B")
              return (
                <span key={k} className="p-psg__ab">
                  <span className="p-psg__tag" aria-hidden="true">{x.mark}</span>
                  <span className="sr-only">Sentence {x.mark}: </span>
                  {x.t}
                </span>
              );
            return (
              <span key={k} className={x.mark === "u" ? "p-psg__u" : "p-psg__hl"}>
                {x.t}
              </span>
            );
          })}
        </p>
      ))}
    </figure>
  );
}

// Sentences to put in order, numbered as you'll type them.
function Numbered({ fig }) {
  return (
    <ol className="p-num">
      {fig.items.map((t, i) => (
        <li key={i}>
          <span className="p-num__n">{i + 1}</span>
          <span>{t}</span>
        </li>
      ))}
    </ol>
  );
}

// An RC question from the Drills bank, with its right answer marked.
function RcQuestion({ fig }) {
  return (
    <figure className="p-rcq">
      <p className="p-psg__p">{fig.para}</p>
      <p className="p-rcq__q">{fig.question}</p>
      <ol className="p-rcq__opts">
        {fig.options.map((o, i) => (
          <li key={i} className={i === fig.marked ? "is-right" : undefined}>
            <span className="p-opt__k">{i + 1}</span>
            <span>{o}</span>
            {i === fig.marked && <span className="p-rcq__tag">Right answer</span>}
          </li>
        ))}
      </ol>
    </figure>
  );
}
