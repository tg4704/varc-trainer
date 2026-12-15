// Mock Doctor (MVP_PLAN.md §3.13).
//   /mocks           your mocks and the trend across them; guests get the sample
//   /mocks/new       log a mock: the mock, then a row per lost question
//   /mocks/:id       the report on one mock
//   /mocks/:id/edit  the same form, filled in
//   /mocks/sample    the report on a made-up mock, for anyone
// Your own mocks need an account (the API says 401 to guests).
import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useLocation, useNavigate, useParams } from "react-router-dom";
import PageMeta from "../../components/PageMeta.jsx";
import { BackButton, Button, Icon, Stamp, cx } from "../../paper/ui.jsx";
import { useAuth } from "../../auth.jsx";
import * as api from "../../api.js";
import { track } from "../../analytics.js";
import { PAPER, refreshHabit } from "../habit.js";
import { SECTION_LABEL } from "../data.js";

const SECTIONS = ["qa", "dilr", "varc"];
const BLANK_ROWS = 5;
const SCORE_ROWS = [["overall", "Overall"], ["qa", "QA"], ["dilr", "DILR"], ["varc", "VARC"]];

const fmtDate = (iso) =>
  new Date(`${String(iso).slice(0, 10)}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
const fmtShort = (iso) =>
  new Date(`${String(iso).slice(0, 10)}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
const localToday = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const lowerFirst = (s) => s.charAt(0).toLowerCase() + s.slice(1);
const andList = (parts) => (parts.length < 2 ? parts.join("") : `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}`);
// A reason as it reads in a sentence: "most went on taking too long".
const NOUN = {
  method: ["not knowing the method"],
  misread: ["misreading the question"],
  slip: ["a calculation slip", "calculation slips"],
  trap: ["falling for a trap", "falling for traps"],
  slow: ["taking too long"],
  guess: ["guessing"],
};
const noun = (key, n) => (n === 1 ? NOUN[key][0] : NOUN[key][1] || NOUN[key][0]);
const minutes = (sec) => {
  const m = Math.round(sec / 60);
  return m < 1 ? "under a minute" : plural(m, "minute");
};

// "2.5" or "2:30" minutes to seconds; "" is null; anything else NaN.
function parseTime(s) {
  const t = String(s).trim();
  if (!t) return null;
  const mmss = /^(\d{1,2}):([0-5]\d)$/.exec(t);
  if (mmss) return Number(mmss[1]) * 60 + Number(mmss[2]);
  if (/^\d{1,2}([.,]\d+)?$/.test(t)) return Math.round(Number(t.replace(",", ".")) * 60);
  return NaN;
}
const showTime = (sec) => (sec == null ? "" : sec % 60 === 0 ? String(sec / 60) : `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`);

function useViewerKey() {
  const { user, loading } = useAuth();
  return loading ? null : user ? `u${user.id}` : "guest";
}

// Fetches once per key (who's looking, and which mock).
function useLoad(load, key) {
  const [state, setState] = useState({ data: null, error: null });
  useEffect(() => {
    if (!key) return undefined;
    let live = true;
    setState({ data: null, error: null });
    load().then(
      (data) => live && setState({ data, error: null }),
      (error) => live && setState({ data: null, error })
    );
    return () => { live = false; };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return state;
}

const toLogin = (from) => <Navigate to="/login?why=mocks" replace state={{ from }} />;

// ── /mocks ──────────────────────────────────────────────────────
export function MocksHome() {
  const key = useViewerKey();
  const guest = key === "guest";
  const { data, error } = useLoad(() => (guest ? api.getMockSample() : api.getMocks()), key);
  return (
    <div className="p-pg p-mk">
      <PageMeta title="Mock Doctor · Graspr" description="Log the questions a mock cost you and why. See where the marks went and which skills to practise." />
      <header className="p-pg__head p-mk__head">
        <div>
          <h1 className="p-pg__t">Mock Doctor</h1>
          <p className="p-pg__sub">Log the questions a mock cost you and why. See where the marks went and what to practise.</p>
        </div>
        {key && !guest && <Button to="/mocks/new">Log a mock</Button>}
      </header>

      {guest && (
        <div className="p-pg__guest">
          <p>
            <strong>Mock Doctor needs an account.</strong> Your mocks are kept with your login, not in this browser.
            Below is the report on a made-up mock, so you can see what you'd get.
          </p>
          <Button size="sm" to="/login?why=mocks">Log in or sign up</Button>
        </div>
      )}

      {error && <p className="p-pg__err" role="alert">Mock Doctor didn't load. Check your connection and reload the page.</p>}
      {!data && !error && <p className="p-pg__loading" aria-busy="true">Loading…</p>}
      {data && guest && (
        <>
          <MockHead mock={data.mock} as="h2" sample />
          <Report data={data} />
        </>
      )}
      {data && !guest && <MyMocks data={data} />}
    </div>
  );
}

function MyMocks({ data }) {
  if (!data.mocks.length) {
    return (
      <section className="p-prog__sec">
        <p className="p-pg__empty">
          No mocks yet. After your next one, log the questions it cost you: the section, the topic, and why each one went.
          It takes about 3 minutes, and the report shows where the marks went and which skills to practise.{" "}
          <Link className="p-inlink" to="/mocks/sample">See a sample report</Link>
        </p>
      </section>
    );
  }
  return (
    <>
      {data.trend.rows.length >= 2 && <Trend trend={data.trend} />}
      <section className="p-prog__sec" aria-labelledby="mk-list-h">
        <h2 className="p-pg__h2" id="mk-list-h">Your mocks</h2>
        {data.trend.rows.length < 2 && (
          <p className="p-pg__lede">Log one more and you'll see how your losses change from mock to mock.</p>
        )}
        <ol className="p-mklist">
          {data.mocks.map((m) => (
            <li key={m.id}>
              <Link className="p-mkitem" to={`/mocks/${m.id}`}>
                <span className="p-mkitem__name">{m.name}</span>
                <span className="p-mkitem__meta">
                  {m.seriesLabel}, {fmtDate(m.takenOn)}
                  {m.scores?.overall?.percentile != null && `. ${m.scores.overall.percentile} percentile`}
                </span>
                <span className="p-mkitem__lost">
                  {m.lost
                    ? `${plural(m.lost, "question")} lost.${m.topReason ? ` Top reason: ${lowerFirst(m.topReason.label)} (${m.topReason.n}).` : ""}`
                    : "No lost questions logged yet."}
                </span>
                <Icon name="arrow" className="p-mkitem__go" />
              </Link>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}

// Questions lost per mock, split by section, oldest first.
function Trend({ trend }) {
  const max = Math.max(1, ...trend.rows.map((r) => r.lost));
  const [prev, last] = trend.rows.slice(-2);
  return (
    <section className="p-prog__sec" aria-labelledby="mk-trend-h">
      <h2 className="p-pg__h2" id="mk-trend-h">Across your mocks</h2>
      <p className="p-pg__lede">Questions lost in each mock, oldest at the top.</p>
      <ul className="p-mklegend" aria-label="Colours">
        {SECTIONS.map((s) => (
          <li key={s}><span className={`p-mklegend__sw is-${s}`} aria-hidden="true" />{SECTION_LABEL[s]}</li>
        ))}
      </ul>
      <ol className="p-mktrend">
        {trend.rows.map((r) => (
          <li key={r.id} className="p-mktrend__row">
            <span className="p-mktrend__label">
              <span>{r.name}</span>
              <small>{fmtShort(r.takenOn)}{r.percentile != null && `, ${r.percentile} percentile`}</small>
            </span>
            <span
              className="p-mktrend__bar"
              role="img"
              aria-label={`${plural(r.lost, "question")} lost: QA ${r.bySection.qa}, DILR ${r.bySection.dilr}, VARC ${r.bySection.varc}`}
            >
              {SECTIONS.filter((s) => r.bySection[s] > 0).map((s) => (
                <span
                  key={s}
                  className={`p-mktrend__seg is-${s}`}
                  style={{ width: `${(r.bySection[s] / max) * 100}%` }}
                  title={`${SECTION_LABEL[s]}: ${r.bySection[s]}`}
                />
              ))}
            </span>
            <span className="p-mktrend__n">{r.lost}</span>
          </li>
        ))}
      </ol>
      {trend.changes.length > 0 && (
        <>
          <h3 className="p-pg__h3">What moved since {prev.name}</h3>
          <table className="p-mkchg">
            <thead>
              <tr><th scope="col">Reason</th><th scope="col">{prev.name}</th><th scope="col">{last.name}</th></tr>
            </thead>
            <tbody>
              {trend.changes.map((c) => (
                <tr key={c.key}>
                  <th scope="row">{c.label}</th>
                  <td>{c.from}</td>
                  <td className={c.to < c.from ? "is-down" : "is-up"}>
                    {c.to} <span className="p-mkchg__d">({c.to < c.from ? "down" : "up"} {Math.abs(c.to - c.from)})</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </section>
  );
}

// ── One mock's head and report ──────────────────────────────────
function MockHead({ mock, as: H = "h1", sample, children }) {
  const scores = SCORE_ROWS.filter(([k]) => mock.scores?.[k]).map(([k, label]) => {
    const s = mock.scores[k];
    const bits = [s.score != null && `${s.score}`, s.percentile != null && `${s.percentile} percentile`].filter(Boolean);
    return `${label} ${bits.join(", ")}`;
  });
  return (
    <header className={cx("p-mkhead", sample && "is-sample")}>
      {sample && <p className="p-mkhead__tag">Sample report</p>}
      <H className={H === "h1" ? "p-pg__t" : "p-pg__h2"}>{mock.name}</H>
      <p className="p-mkhead__meta">
        {sample ? "A made-up mock, run through the same report you'd get." : `${mock.seriesLabel}, taken ${fmtDate(mock.takenOn)}.`}
      </p>
      {scores.length > 0 && <p className="p-mkhead__scores">{scores.join(". ")}.</p>}
      {children}
    </header>
  );
}

function outcomeLine(o) {
  const parts = [o.wrong && `${o.wrong} wrong`, o.skipped && `${o.skipped} skipped`, o.unreached && `${o.unreached} not reached`].filter(Boolean);
  return parts.length ? `${andList(parts)}.` : "";
}

function Report({ data }) {
  const { report, options } = data;
  if (!report.lost) {
    return (
      <p className="p-pg__empty p-mk__gap">
        No lost questions logged for this mock, so there's nothing to report yet. Edit it to add the questions it cost you.
      </p>
    );
  }
  const t = report.time;
  return (
    <>
      <div className="p-mksum">
        <p className="p-mksum__n"><span>{report.lost}</span> {report.lost === 1 ? "question" : "questions"} lost</p>
        <p className="p-mksum__s">
          {outcomeLine(report.byOutcome)}
          {t && ` You spent ${minutes(t.sec)} on ${t.of === report.lost ? (report.lost === 1 ? "it" : "them") : `the ${t.of} you timed`}.`}
        </p>
      </div>
      <Grid report={report} reasons={options.reasons} />
      <TopTopics topics={report.topTopics} />
      <Recommend list={report.recommend} />
    </>
  );
}

// "Most went on taking too long (3). Next: calculation slips and traps (2 each)."
function reasonLine(rs) {
  const group = (n) => rs.filter((r) => r.n === n);
  const names = (g) => andList(g.map((r) => noun(r.key, r.n)));
  const each = (g) => `(${g[0].n}${g.length > 1 ? " each" : ""})`;
  if (rs.length === 1) return `All of them went on ${noun(rs[0].key, 2)}.`;
  const first = group(rs[0].n);
  if (first.length === rs.length) return `They were spread out: ${names(first)} ${each(first)}.`;
  if (first.length > 1) return `Most went on ${names(first)} ${each(first)}.`;
  const next = group(rs[1].n);
  return `Most went on ${noun(rs[0].key, rs[0].n)} (${rs[0].n}). Next: ${names(next)} ${each(next)}.`;
}

function Grid({ report, reasons }) {
  const max = Math.max(1, ...report.grid.flatMap((g) => Object.values(g.byReason)));
  const shade = (n) => (n ? `is-${Math.min(4, Math.ceil((n / max) * 4))}` : "is-0");
  const total = (k) => report.grid.reduce((a, g) => a + g.byReason[k], 0);
  return (
    <section className="p-prog__sec" aria-labelledby="mk-grid-h">
      <h2 className="p-pg__h2" id="mk-grid-h">Where the marks went</h2>
      <p className="p-pg__lede">
        {reasonLine(report.reasons)} Each box counts the questions lost in that section for that reason.
      </p>
      {/* reasons across on wide screens, down the side on phones */}
      <table className="p-mkgrid p-mkgrid--wide">
        <thead>
          <tr>
            <th scope="col"><span className="p-sr">Section</span></th>
            {reasons.map((r) => (
              <th scope="col" key={r.key}><abbr title={r.label}>{r.short}</abbr></th>
            ))}
            <th scope="col" className="is-total">Total</th>
          </tr>
        </thead>
        <tbody>
          {report.grid.map((g) => (
            <tr key={g.section}>
              <th scope="row">{SECTION_LABEL[g.section]}</th>
              {reasons.map((r) => (
                <td key={r.key} className={shade(g.byReason[r.key])}>{g.byReason[r.key]}</td>
              ))}
              <td className="is-total">{g.lost}</td>
            </tr>
          ))}
          <tr className="is-sum">
            <th scope="row">All</th>
            {reasons.map((r) => <td key={r.key}>{total(r.key)}</td>)}
            <td className="is-total">{report.lost}</td>
          </tr>
        </tbody>
      </table>
      <table className="p-mkgrid p-mkgrid--tall">
        <thead>
          <tr>
            <th scope="col"><span className="p-sr">Reason</span></th>
            {report.grid.map((g) => <th scope="col" key={g.section}>{SECTION_LABEL[g.section]}</th>)}
            <th scope="col" className="is-total">All</th>
          </tr>
        </thead>
        <tbody>
          {reasons.map((r) => (
            <tr key={r.key}>
              <th scope="row">{r.label}</th>
              {report.grid.map((g) => (
                <td key={g.section} className={shade(g.byReason[r.key])}>{g.byReason[r.key]}</td>
              ))}
              <td className="is-total">{total(r.key)}</td>
            </tr>
          ))}
          <tr className="is-sum">
            <th scope="row">Total</th>
            {report.grid.map((g) => <td key={g.section}>{g.lost}</td>)}
            <td className="is-total">{report.lost}</td>
          </tr>
        </tbody>
      </table>
    </section>
  );
}

const whyLine = (reasons) => reasons.map((r) => `${lowerFirst(r.label)} (${r.n})`).join(", ");

function TopTopics({ topics }) {
  return (
    <section className="p-prog__sec" aria-labelledby="mk-top-h">
      <h2 className="p-pg__h2" id="mk-top-h">Leaking most</h2>
      <p className="p-pg__lede">The topics that cost you the most questions in this mock.</p>
      <ol className="p-leaks">
        {topics.map((t, i) => (
          <li key={t.key} className="p-leak">
            <span className="p-leak__n" aria-hidden="true">{i + 1}</span>
            <span className={cx("p-leak__sw", PAPER[t.section], `p-sw--${t.section}`)}>{SECTION_LABEL[t.section]}</span>
            <span className="p-leak__body">
              <span className="p-leak__name">{t.label}</span>
              <span className="p-leak__why">{plural(t.n, "question")} lost. Why: {whyLine(t.reasons)}.</span>
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Recommend({ list }) {
  return (
    <section className="p-prog__sec" aria-labelledby="mk-rec-h">
      <h2 className="p-pg__h2" id="mk-rec-h">Practise these</h2>
      <p className="p-pg__lede">Skills that work on what this mock cost you, best fit first.</p>
      <ol className="p-leaks">
        {list.map((s) => {
          const why = [
            ...s.topics.map((t) => `${t.label} (${plural(t.n, "lost", "lost")})`),
            ...s.reasons.map((r) => `${noun(r.key, r.n)} (${r.n})`),
          ];
          return (
            <li key={s.skillId} className="p-leak">
              <span className={cx("p-leak__sw", PAPER[s.section], `p-sw--${s.section}`)}>{SECTION_LABEL[s.section]}</span>
              <span className="p-leak__body">
                <span className="p-leak__name">{s.name}</span>
                <span className="p-leak__why">For {andList(why)}.</span>
              </span>
              <Button size="sm" variant="line" to={`/drill/${s.skillId}`} aria-label={`Practise ${s.name} now`}>Practise now</Button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

// ── /mocks/sample ───────────────────────────────────────────────
export function MockSamplePage() {
  const key = useViewerKey();
  const { data, error } = useLoad(() => api.getMockSample(), key && "sample");
  return (
    <div className="p-pg p-mk">
      <PageMeta title="Sample report · Mock Doctor · Graspr" />
      <BackButton to="/mocks" lead="Back to">Mock Doctor</BackButton>
      {error && <p className="p-pg__err" role="alert">The sample didn't load. Check your connection and reload the page.</p>}
      {!data && !error && <p className="p-pg__loading" aria-busy="true">Loading…</p>}
      {data && (
        <>
          <MockHead mock={data.mock} sample />
          <Report data={data} />
          <div className="p-mk__foot">
            <Button to={key === "guest" ? "/login?why=mocks" : "/mocks/new"}>{key === "guest" ? "Log in to log your own" : "Log a mock"}</Button>
          </div>
        </>
      )}
    </div>
  );
}

// ── /mocks/:id ──────────────────────────────────────────────────
export function MockReportPage() {
  const { id } = useParams();
  const key = useViewerKey();
  const location = useLocation();
  const navigate = useNavigate();
  const { data, error } = useLoad(() => api.getMock(id), key && key !== "guest" && `${key}:${id}`);
  const [confirm, setConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [delError, setDelError] = useState(null);
  const saved = location.state?.saved;

  if (key === "guest") return toLogin(location.pathname);

  async function remove() {
    setDeleting(true);
    setDelError(null);
    try {
      await api.deleteMock(id);
      navigate("/mocks", { replace: true });
    } catch {
      setDelError("That didn't delete. Check your connection and try again.");
      setDeleting(false);
    }
  }

  return (
    <div className="p-pg p-mk">
      <PageMeta title={`${data?.mock.name || "Mock"} · Mock Doctor · Graspr`} />
      <BackButton to="/mocks" lead="Back to">Mock Doctor</BackButton>
      {error?.status === 404 && <p className="p-pg__empty p-mk__gap">There's no mock of yours with that number. It may have been deleted.</p>}
      {error && error.status !== 404 && <p className="p-pg__err" role="alert">This report didn't load. Check your connection and reload the page.</p>}
      {!data && !error && <p className="p-pg__loading" aria-busy="true">Loading…</p>}
      {data && (
        <>
          <MockHead mock={data.mock}>
            {saved?.points > 0 && <Stamp tone="green" fresh small="points" className="p-mkhead__stamp">+{saved.points}</Stamp>}
          </MockHead>
          {saved && (
            <p className="p-mk__saved" role="status">
              {saved.edited ? "Saved your changes." : "Saved."}
              {saved.points > 0 && " Logging a mock earns 10 points, twice a week at most."}
              {saved.capped && !saved.edited && " No points this time: logging a mock earns points twice a week, and you've had both this week."}
              {saved.badges?.map((b) => ` New badge: ${b.name}.`)}
            </p>
          )}
          <Report data={data} />
          <div className="p-mk__foot">
            <Button variant="line" to={`/mocks/${id}/edit`}>Edit this mock</Button>
            {!confirm && <Button variant="line" onClick={() => setConfirm(true)}>Delete it</Button>}
          </div>
          {confirm && (
            <div className="p-mk__confirm" role="group" aria-labelledby="mk-del-h">
              <p id="mk-del-h"><strong>Delete {data.mock.name}?</strong> Its questions and report go too, and this can't be undone. Points it earned stay.</p>
              <div className="p-mk__foot">
                <Button variant="ink" onClick={remove} disabled={deleting}>{deleting ? "Deleting…" : "Delete it"}</Button>
                <Button variant="line" onClick={() => setConfirm(false)} disabled={deleting}>Keep it</Button>
              </div>
              {delError && <p className="p-pg__err" role="alert">{delError}</p>}
            </div>
          )}
        </>
      )}
    </div>
  );
}

// ── /mocks/new and /mocks/:id/edit ──────────────────────────────
export function MockFormPage() {
  const { id } = useParams();
  const key = useViewerKey();
  const location = useLocation();
  const { data, error } = useLoad(() => (id ? api.getMock(id) : api.getMocks()), key && key !== "guest" && `${key}:${id || "new"}`);
  if (key === "guest") return toLogin(location.pathname);
  return (
    <div className="p-pg p-mk">
      <PageMeta title={`${id ? "Edit a mock" : "Log a mock"} · Mock Doctor · Graspr`} />
      <BackButton to={id ? `/mocks/${id}` : "/mocks"} lead="Back to">{id ? "the report" : "Mock Doctor"}</BackButton>
      <header className="p-pg__head p-mk__formhead">
        <h1 className="p-pg__t">{id ? "Edit a mock" : "Log a mock"}</h1>
        {!id && <p className="p-pg__sub">The mock first, then one row for each question it cost you.</p>}
      </header>
      {error?.status === 404 && <p className="p-pg__empty">There's no mock of yours with that number.</p>}
      {error && error.status !== 404 && <p className="p-pg__err" role="alert">This didn't load. Check your connection and reload the page.</p>}
      {!data && !error && <p className="p-pg__loading" aria-busy="true">Loading…</p>}
      {data && <MockForm id={id} options={data.options} initial={id ? data : null} last={id ? null : data.mocks[0]} />}
    </div>
  );
}

function scoreStrings(scores = {}) {
  return Object.fromEntries(SCORE_ROWS.map(([k]) => [k, { score: scores[k]?.score ?? "", percentile: scores[k]?.percentile ?? "" }]));
}

function MockForm({ id, options, initial, last }) {
  const navigate = useNavigate();
  const nextKey = useRef(0);
  const blank = (section = "qa") => ({ key: nextKey.current++, section, topic: "", outcome: "wrong", reason: "", time: "", qty: 1 });
  const [series, setSeries] = useState(initial?.mock.series || last?.series || "");
  const [name, setName] = useState(initial?.mock.name || "");
  const [takenOn, setTakenOn] = useState(initial?.mock.takenOn || localToday());
  const [scores, setScores] = useState(() => scoreStrings(initial?.mock.scores));
  const [rows, setRows] = useState(() => {
    const r = (initial?.items || []).map((it) => ({ key: nextKey.current++, section: it.section, topic: it.topic, outcome: it.outcome, reason: it.reason, time: showTime(it.timeSec), qty: it.qty || 1 }));
    while (r.length < BLANK_ROWS) r.push(blank(r.at(-1)?.section));
    return r;
  });
  const [focusKey, setFocusKey] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const errRef = useRef(null);

  useEffect(() => {
    if (focusKey === null) return;
    document.getElementById(`mk-topic-${focusKey}`)?.focus();
    setFocusKey(null);
  }, [focusKey]);
  useEffect(() => { if (error) errRef.current?.focus(); }, [error]);

  const topicsFor = (s) => options.topics.filter((t) => t.section === s);
  const groupOf = (key) => options.topics.find((t) => t.key === key)?.group || null;
  // questions logged: a set or a passage counts each question it cost you
  const filled = rows.filter((r) => r.topic).reduce((a, r) => a + (groupOf(r.topic) ? r.qty : 1), 0);

  // A section change carries down to the empty rows below, so logging the
  // DILR questions after the QA ones means changing the section once.
  function update(key, patch) {
    setRows((rs) => {
      const at = rs.findIndex((r) => r.key === key);
      return rs.map((r, i) => {
        if (i > at && patch.section && !r.topic) return { ...r, section: patch.section };
        if (i !== at) return r;
        const n = { ...r, ...patch };
        if (patch.section && !topicsFor(n.section).some((t) => t.key === n.topic)) n.topic = "";
        if (!groupOf(n.topic)) n.qty = 1;
        if (patch.outcome === "unreached" && !n.reason) n.reason = "slow";
        return n;
      });
    });
  }
  function addRows(k) {
    const sec = rows.at(-1)?.section || "qa";
    const more = Array.from({ length: k }, () => blank(sec));
    setRows([...rows, ...more]);
    setFocusKey(more[0].key); // the first new row's topic, once it's on the page
  }
  function removeRow(key) {
    setRows((rs) => (rs.length === 1 ? [blank(rs[0].section)] : rs.filter((r) => r.key !== key)));
  }
  function onTimeKey(e, i) {
    if (e.key !== "Enter") return;
    e.preventDefault();
    if (i === rows.length - 1) addRows(1);
    else setFocusKey(rows[i + 1].key);
  }

  async function submit(e) {
    e.preventDefault();
    setError(null);
    const items = [];
    for (const [i, r] of rows.entries()) {
      if (!r.topic) { items.push({ topic: "" }); continue; }
      const t = parseTime(r.time);
      if (Number.isNaN(t)) return setError(`Row ${i + 1}: write the time in minutes, like 2.5 or 2:30, or leave it empty.`);
      items.push({ section: r.section, topic: r.topic, outcome: r.outcome, reason: r.reason || null, timeSec: t, qty: groupOf(r.topic) ? r.qty : 1 });
    }
    const body = { series, name, takenOn, scores, items };
    setBusy(true);
    try {
      const res = id ? await api.updateMock(id, body) : await api.createMock(body);
      if (!id) track("mock_logged", { series: body.series, lost: filled });
      refreshHabit();
      navigate(`/mocks/${res.id}`, { replace: Boolean(id), state: { saved: { points: res.points, capped: res.capped, badges: res.badges, edited: Boolean(id) } } });
    } catch (err) {
      setError(err.status && err.status < 500 ? err.message : "That didn't save. Check your connection and try again.");
      setBusy(false);
    }
  }

  return (
    <form className="p-mkform" onSubmit={submit} noValidate>
      <fieldset className="p-mkform__set">
        <legend className="p-pg__h2">The mock</legend>
        <div className="p-mkform__mock">
          <label>
            <span className="p-field">Test series</span>
            <select className="p-inp p-sel" value={series} onChange={(e) => setSeries(e.target.value)}>
              <option value="">Pick one</option>
              {options.series.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
            </select>
          </label>
          <label>
            <span className="p-field">Name</span>
            <input className="p-inp" value={name} onChange={(e) => setName(e.target.value)} placeholder="AIMCAT 2612" maxLength={options.nameMax} autoComplete="off" />
          </label>
          <label>
            <span className="p-field">Date you took it</span>
            <input className="p-inp" type="date" value={takenOn} max={localToday()} onChange={(e) => setTakenOn(e.target.value)} />
          </label>
        </div>
        <details className="p-mkscores" open={Boolean(initial && Object.keys(initial.mock.scores || {}).length)}>
          <summary>Scores and percentiles, if you have them</summary>
          <table className="p-mkscores__t">
            <thead><tr><th scope="col"><span className="p-sr">Section</span></th><th scope="col">Score</th><th scope="col">Percentile</th></tr></thead>
            <tbody>
              {SCORE_ROWS.map(([k, label]) => (
                <tr key={k}>
                  <th scope="row">{label}</th>
                  {["score", "percentile"].map((f) => (
                    <td key={f}>
                      <input
                        className="p-inp"
                        inputMode="decimal"
                        aria-label={`${label} ${f}`}
                        value={scores[k][f]}
                        onChange={(e) => setScores((s) => ({ ...s, [k]: { ...s[k], [f]: e.target.value } }))}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </fieldset>

      <fieldset className="p-mkform__set">
        <legend className="p-pg__h2">The questions you lost</legend>
        <p className="p-pg__lede">
          A row for each question you got wrong, skipped or didn't reach. A DILR set or an RC passage takes one row: say how
          many of its questions you lost. Rows with no topic are left out. Enter in the minutes box goes to the next row.
        </p>
        <div className="p-mkrow is-head" aria-hidden="true">
          <span className="p-mkrow__n">#</span><span>Section</span><span>Topic</span><span>Lost</span><span>What happened</span><span>Why</span><span>Minutes</span><span />
        </div>
        <ol className="p-mkrows">
          {rows.map((r, i) => {
            const q = `Question ${i + 1}`;
            return (
              <li key={r.key} className={cx("p-mkrow", r.topic && "is-filled")}>
                <span className="p-mkrow__n" aria-hidden="true">{i + 1}</span>
                <span className="p-mkrow__sec" role="radiogroup" aria-label={`${q}: section`}>
                  {options.sections.map((s) => (
                    <button key={s.key} type="button" role="radio" aria-checked={r.section === s.key}
                      className={cx("p-mksec", `p-mksec--${s.key}`)} onClick={() => update(r.key, { section: s.key })}>
                      {s.label}
                    </button>
                  ))}
                </span>
                <select id={`mk-topic-${r.key}`} className={cx("p-sel p-mkrow__topic", !r.topic && "is-empty")} aria-label={`${q}: topic`} value={r.topic} onChange={(e) => update(r.key, { topic: e.target.value })}>
                  <option value="">Topic</option>
                  {topicsFor(r.section).map((t) => <option key={t.key} value={t.key}>{t.label}</option>)}
                </select>
                {groupOf(r.topic) ? (
                  <select className="p-sel p-mkrow__qty" aria-label={`${q}: how many of this ${groupOf(r.topic)}'s questions you lost`}
                    value={r.qty} onChange={(e) => update(r.key, { qty: Number(e.target.value) })}>
                    {Array.from({ length: options.qtyMax || 6 }, (_, k) => k + 1).map((k) => <option key={k} value={k}>{k}</option>)}
                  </select>
                ) : (
                  <span className="p-mkrow__qty is-one" aria-hidden="true">{r.topic ? "1" : ""}</span>
                )}
                <select className="p-sel p-mkrow__out" aria-label={`${q}: what happened`} value={r.outcome} onChange={(e) => update(r.key, { outcome: e.target.value })}>
                  {options.outcomes.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}
                </select>
                <select className={cx("p-sel p-mkrow__why", !r.reason && "is-empty")} aria-label={`${q}: why`} value={r.reason} onChange={(e) => update(r.key, { reason: e.target.value })}>
                  <option value="">Why?</option>
                  {options.reasons.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}
                </select>
                <input
                  className="p-sel p-mkrow__time"
                  aria-label={`${q}: minutes spent, if you know`}
                  inputMode="decimal"
                  placeholder="min"
                  value={r.time}
                  onChange={(e) => update(r.key, { time: e.target.value })}
                  onKeyDown={(e) => onTimeKey(e, i)}
                />
                <button type="button" className="p-mkrow__x" aria-label={`Remove row ${i + 1}`} onClick={() => removeRow(r.key)}>
                  <Icon name="x" />
                </button>
              </li>
            );
          })}
        </ol>
        <div className="p-mk__add">
          <Button variant="line" size="sm" onClick={() => addRows(1)}>Add a row</Button>
          <Button variant="line" size="sm" onClick={() => addRows(5)}>Add 5 rows</Button>
        </div>
        <TopicAsk sections={options.sections} />
      </fieldset>

      <div className="p-mkform__foot">
        <p className="p-mkform__count" aria-live="polite">{plural(filled, "question")} logged</p>
        {error && <p className="p-pg__err" role="alert" tabIndex={-1} ref={errRef}>{error}</p>}
        <Button type="submit" disabled={busy}>{busy ? "Saving…" : id ? "Save changes" : "Save and see the report"}</Button>
      </div>
    </form>
  );
}

// "Can't find your topic?": a line to us, kept apart from the feedback tab so
// the missing topics are easy to find in admin.
function TopicAsk({ sections }) {
  const [open, setOpen] = useState(false);
  const [section, setSection] = useState("qa");
  const [text, setText] = useState("");
  const [state, setState] = useState(null); // null | "busy" | "sent" | an error
  const boxRef = useRef(null);
  useEffect(() => { if (open) boxRef.current?.focus(); }, [open]);

  async function send() {
    const t = text.trim();
    if (!t || state === "busy") return;
    setState("busy");
    try {
      const label = sections.find((s) => s.key === section)?.label || section;
      await api.sendFeedback({ kind: "topic", route: window.location.pathname, body: `${label}: ${t}` });
      track("mock_topic_asked", { section });
      setText("");
      setState("sent");
    } catch (e) {
      setState(e.message || "That didn't send. Try again.");
    }
  }

  if (!open) {
    return (
      <p className="p-mkask__q">
        Can't find your topic? <button type="button" className="p-inlink p-mkask__link" onClick={() => { setOpen(true); setState(null); }}>Tell us</button>
      </p>
    );
  }
  return (
    <div className="p-mkask" role="group" aria-label="Tell us a topic that's missing">
      {state === "sent" ? (
        <>
          <p className="p-mkask__t">Thanks. We read every one, and add the topics people keep asking for. For now, pick the closest topic so your report still counts it.</p>
          <div className="p-mkask__btns">
            <Button size="sm" variant="line" onClick={() => setState(null)}>Tell us another</Button>
            <Button size="sm" variant="line" onClick={() => setOpen(false)}>Done</Button>
          </div>
        </>
      ) : (
        <>
          <p className="p-mkask__t">Which section, and what's the topic?</p>
          <div className="p-mkask__row">
            <span className="p-mkrow__sec" role="radiogroup" aria-label="Section">
              {sections.map((s) => (
                <button key={s.key} type="button" role="radio" aria-checked={section === s.key}
                  className={cx("p-mksec", `p-mksec--${s.key}`)} onClick={() => setSection(s.key)}>
                  {s.label}
                </button>
              ))}
            </span>
            <input ref={boxRef} className="p-inp p-mkask__in" value={text} maxLength={280} placeholder="Like: clocks and calendars"
              aria-label="The topic you couldn't find" onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); send(); } }} />
          </div>
          {state && state !== "busy" && <p className="p-pg__err" role="alert">{state}</p>}
          <div className="p-mkask__btns">
            <Button size="sm" variant="line" onClick={() => setOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={send} disabled={!text.trim() || state === "busy"}>{state === "busy" ? "Sending…" : "Send"}</Button>
          </div>
        </>
      )}
    </div>
  );
}
