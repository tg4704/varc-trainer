// Which skills a guest can open (R0, MVP_PLAN.md §13 item 1).
const { test } = require("node:test");
const assert = require("node:assert/strict");

test("guests can open the first 3 skills of each section and no others", () => {
  const { SKILLS, SECTIONS, guestOpen, guestOpenIds } = require("./registry");
  assert.equal(guestOpenIds.size, 3 * SECTIONS.length);
  for (const sec of SECTIONS) {
    const inSection = SKILLS.filter((s) => s.section === sec.key);
    assert.deepEqual(inSection.filter(guestOpen), inSection.slice(0, 3), `${sec.key}: the first three`);
  }
});
