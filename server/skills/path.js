// The suggested order for a section with too many skills to scan (QA has 29).
// The page shows the next few as cards and keeps the full list below them.
//
// QA order: the number skills everything else leans on, then percentages and
// the arithmetic tricks (arithmetic is the largest share of CAT QA), then
// algebra and number systems, then the rest. Spot the trick is last: it asks
// you to choose between all the others.
const QA = [
  "qa-squares", "qa-fractions", "qa-percent-chains", "qa-trick-mul",
  "qa-multiply", "qa-trick-opt", "qa-trick-spv", "qa-trick-all",
  "qa-trick-wrk", "qa-trick-tsd", "qa-trick-rep",
  "qa-factorise", "qa-divisibility", "qa-trick-int", "qa-trick-cmb",
  "qa-powers-logs", "qa-trick-dom", "qa-trick-gra", "qa-trick-ext", "qa-trick-sym",
  "qa-cyclicity", "qa-trick-cyc", "qa-triplets", "qa-trick-geo",
  "qa-cubes", "qa-primes", "qa-trick-dig", "qa-trick-inv", "qa-spot-trick",
];
const ORDER = { qa: QA };
const SHOWN = 3;

// The next few for someone: at most one rusty skill, then what they've
// started (at most two, so there's always something new while there's
// anything new left), then the next untried ones. `except` is the skill the
// page already points at. Skills a guest can't open are left out.
function nextUp(section, skills, stats, { except = null, open = () => true } = {}) {
  const order = ORDER[section];
  if (!order) return [];
  const by = new Map(skills.map((s) => [s.id, s]));
  const list = order.filter((id) => by.has(id) && id !== except && stats.get(id)?.playable && open(by.get(id)));
  const state = (id) => stats.get(id).state;
  const rusty = list.filter((id) => stats.get(id).fresh?.state === "rusty").slice(0, 1);
  const going = list.filter((id) => state(id) === "progress");
  const fresh = list.filter((id) => state(id) === "new");
  const out = [...rusty, ...going.slice(0, 2)].slice(0, SHOWN);
  for (const id of [...fresh, ...going.slice(2)]) if (out.length < SHOWN) out.push(id);
  return out;
}

module.exports = { ORDER, SHOWN, nextUp };
