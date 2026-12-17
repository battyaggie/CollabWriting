// Class list parsing and matching a joining student to a planned group.
// Run with: npx tsx --test server/test/classList.test.ts
import test from "node:test";
import assert from "node:assert/strict";
import { nameKey, parseClassList, plannedGroupFor, randomPlan } from "../../src/lib/classList";

test("one name per line, blank lines and extra spaces ignored", () => {
  const r = parseClassList("Anna\n\n  Ben  \r\nCarla   M.\n");
  assert.deepEqual(r.names, ["Anna", "Ben", "Carla M."]);
  assert.deepEqual(r.duplicates, []);
});

test("pasted spreadsheet rows keep only the first cell, header row skipped", () => {
  const r = parseClassList("First name\tSurname\tEmail\nAnna\tMüller\ta@x.at\nBen;Huber\nCarla, Wolf");
  assert.deepEqual(r.names, ["Anna", "Ben", "Carla"]);
});

test("duplicates are reported once and kept out of the list", () => {
  const r = parseClassList("Anna\nanna\nBen\nANNA \nBen");
  assert.deepEqual(r.names, ["Anna", "Ben"]);
  assert.deepEqual(r.duplicates, ["Anna", "Ben"]);
});

test("names with an initial are different names", () => {
  const r = parseClassList("Anna M.\nAnna K.");
  assert.deepEqual(r.names, ["Anna M.", "Anna K."]);
  assert.deepEqual(r.duplicates, []);
});

test("too long names are reported", () => {
  const r = parseClassList("x".repeat(41));
  assert.equal(r.tooLong.length, 1);
});

test("a joining name finds its planned group without case or spaces mattering", () => {
  const groups = [
    { id: "group-1", plannedNames: ["Anna", "Ben"] },
    { id: "group-2", plannedNames: ["Carla M."] },
    { id: "group-3" },
  ];
  assert.equal(plannedGroupFor(" carla  m. ", groups), "group-2");
  assert.equal(plannedGroupFor("BEN", groups), "group-1");
  assert.equal(plannedGroupFor("Dora", groups), null);
  assert.equal(plannedGroupFor("", groups), null);
  assert.equal(nameKey("Ä  b"), "ä b");
});

test("random plan spreads names evenly", () => {
  const names = ["a", "b", "c", "d", "e", "f", "g"];
  const plan = randomPlan(names, 3);
  const sizes = [0, 0, 0];
  names.forEach((n) => sizes[plan[n]]++);
  assert.deepEqual(sizes.sort(), [2, 2, 3]);
});
