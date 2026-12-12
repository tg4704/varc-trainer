const test = require("node:test");
const assert = require("node:assert/strict");
const { resolveSecret, isLocalEnv, DEV_FALLBACK } = require("./secret");

test("a set JWT_SECRET is used in every environment", () => {
  for (const NODE_ENV of ["production", "development", "test", undefined, "prod"]) {
    assert.equal(resolveSecret({ JWT_SECRET: "a-real-secret", NODE_ENV }), "a-real-secret");
  }
});

test("only development and test count as local", () => {
  assert.equal(isLocalEnv("development"), true);
  assert.equal(isLocalEnv("test"), true);
  for (const v of [undefined, "", "production", "staging", "dev", "Development", "develop", " development"]) {
    assert.equal(isLocalEnv(v), false, `NODE_ENV=${JSON.stringify(v)} must count as production`);
  }
});

test("no JWT_SECRET outside development/test refuses to start, including an unset or misspelled NODE_ENV", () => {
  for (const NODE_ENV of ["production", undefined, "", "prod", "staging", "Development"]) {
    assert.throws(() => resolveSecret({ NODE_ENV }), /JWT_SECRET is not set/, `NODE_ENV=${JSON.stringify(NODE_ENV)}`);
    assert.throws(() => resolveSecret({ NODE_ENV, JWT_SECRET: "   " }), /JWT_SECRET is not set/);
  }
});

test("the public development value is refused outside development/test", () => {
  assert.throws(() => resolveSecret({ NODE_ENV: "production", JWT_SECRET: DEV_FALLBACK }), /public development value/);
  assert.throws(() => resolveSecret({ JWT_SECRET: DEV_FALLBACK }), /public development value/);
});

test("development and test fall back to the built-in value", () => {
  const warn = console.warn;
  console.warn = () => {};
  try {
    assert.equal(resolveSecret({ NODE_ENV: "development" }), DEV_FALLBACK);
    assert.equal(resolveSecret({ NODE_ENV: "test" }), DEV_FALLBACK);
  } finally {
    console.warn = warn;
  }
});
