// How long an answer took. The browser times the question from when it was
// on screen; the server only knows when it handed the question out. The
// browser's number is used, within what the server can check:
//   - it can't be longer than the question has existed
//   - under 0.3s isn't a person, so it isn't believed
//   - `maxGapMs`: for a question that goes on screen as soon as it's handed
//     out (the daily), the two clocks have to roughly agree
// When the claim isn't believed, the server's own time stands.
const MIN_MS = 300;

function repTime(claimed, elapsedMs, { maxGapMs = null } = {}) {
  const elapsed = Math.max(0, elapsedMs);
  if (claimed == null || claimed < MIN_MS) return elapsed;
  if (maxGapMs != null && elapsed - claimed > maxGapMs) return elapsed;
  return Math.min(claimed, elapsed + 1000);
}

module.exports = { repTime, MIN_MS };
