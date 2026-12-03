import { test } from "node:test";
import assert from "node:assert/strict";
import { canManage, domainOf, isPublicDomain, roleOf, whyNotPromotable } from "../../src/lib/adminScope";

const main = ["mark@technikum-wien.at"];
const uni = ["boss@other-university.ac.at", "me@gmail.com"];

test("domainOf lower-cases and takes what follows the last @", () => {
  assert.equal(domainOf("Anna@Other-University.AC.at"), "other-university.ac.at");
  assert.equal(domainOf("nonsense"), "");
});

test("roles: main from ADMIN_EMAIL, university from the list, public domains never", () => {
  assert.equal(roleOf("MARK@technikum-wien.at", main, uni), "main");
  assert.equal(roleOf("boss@other-university.ac.at", main, uni), "university");
  assert.equal(roleOf("me@gmail.com", main, uni), "none");
  assert.equal(roleOf("stranger@x.org", main, uni), "none");
});

test("main administrator manages everyone", () => {
  assert.ok(canManage("mark@technikum-wien.at", "main", "a@b.c"));
  assert.ok(canManage("mark@technikum-wien.at", "main", "me@gmail.com"));
});

test("university administrator manages only the own domain", () => {
  const a = "boss@other-university.ac.at";
  assert.ok(canManage(a, "university", "anna@other-university.ac.at"));
  assert.ok(canManage(a, "university", "ANNA@Other-University.ac.at"));
  assert.ok(!canManage(a, "university", "anna@technikum-wien.at"));
  assert.ok(!canManage(a, "university", "anna@sub.other-university.ac.at"));
  assert.ok(!canManage(a, "university", "anna@evilother-university.ac.at"));
  assert.ok(!canManage(a, "university", "mark@technikum-wien.at"));
});

test("no role, no rights; a public-domain admin manages nobody", () => {
  assert.ok(!canManage("x@y.at", "none", "z@y.at"));
  assert.ok(!canManage("me@gmail.com", "university", "you@gmail.com"));
});

test("promotion is refused for main admins and public providers", () => {
  assert.ok(whyNotPromotable("mark@technikum-wien.at", main));
  assert.ok(whyNotPromotable("x@gmail.com", main));
  assert.ok(whyNotPromotable("x@gmx.at", main));
  assert.equal(whyNotPromotable("boss@other-university.ac.at", main), null);
  assert.ok(isPublicDomain("a@GMAIL.com"));
});
