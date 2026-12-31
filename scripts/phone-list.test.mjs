import assert from "node:assert/strict";
import test from "node:test";
import { listAtArrival, screenIcons } from "./phone-list.mjs";
test("only a phone arriving at a scene is shown the list before it folds", () => {
  assert.equal(listAtArrival({ phone: true, key: "" }), "show");
  assert.equal(listAtArrival({ phone: true, key: "project/a" }), "show");
  assert.equal(listAtArrival({ phone: true, key: "project/a/details" }), "fold");
  assert.equal(listAtArrival({ phone: true, calm: true }), "fold");
  assert.equal(listAtArrival({ phone: false }), "fold");
});
test("a screen shows the icons of its own stack, three at most, and nothing for a skill without one", () => {
  const skills = ["a", "b", "c", "d"].map((name) => ({ name, usage: "", icon: `/images/${name}.svg` })).concat({ name: "plain", usage: "" });
  assert.deepEqual(screenIcons(["c", "plain", "missing", "a"], skills).map((skill) => skill.name), ["c", "a"]);
  assert.equal(screenIcons(["a", "b", "c", "d"], skills).length, 3);
  assert.deepEqual(screenIcons([], skills), []);
});
