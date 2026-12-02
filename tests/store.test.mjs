import test from "node:test";
import assert from "node:assert/strict";
import os from "node:os";
import path from "node:path";
import fs from "node:fs";
import { createStore } from "../lib/store.mjs";
import { buildSeed } from "../lib/seed-data.mjs";

const seed = buildSeed();
const liker = seed.profiles.find((p) => p.likesMe).id;
const nonLiker = seed.profiles.find((p) => !p.likesMe).id;

function fresh() {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "coy-")), "db.json");
  return createStore(file);
}

test("seeds at least 30 profiles, some of whom liked the user", () => {
  assert.ok(seed.profiles.length >= 30);
  assert.ok(seed.profiles.filter((p) => p.likesMe).length >= 5);
});

test("like on someone who liked me creates a match", () => {
  const s = fresh();
  const r = s.swipe(liker, "like");
  assert.equal(r.matched, true);
  assert.equal(r.profile.id, liker);
  assert.equal(s.getMatches().length, 1);
});

test("like on someone who did not like me creates no match and reveals nothing", () => {
  const s = fresh();
  const r = s.swipe(nonLiker, "like");
  assert.equal(r.matched, false);
  assert.equal(r.profile, null);
  assert.equal(s.getMatches().length, 0);
});

test("pass never creates a match, even on a liker", () => {
  const s = fresh();
  assert.equal(s.swipe(liker, "pass").matched, false);
  assert.equal(s.getMatches().length, 0);
});

test("swiping the same profile twice is rejected", () => {
  const s = fresh();
  s.swipe(nonLiker, "pass");
  const r = s.swipe(nonLiker, "like");
  assert.equal(r.ok, false);
  assert.equal(r.status, 409);
});

test("feed excludes swiped profiles and never exposes likesMe", () => {
  const s = fresh();
  const before = s.getFeed();
  assert.equal(before.length, 40);
  s.swipe(before[0].id, "pass");
  const after = s.getFeed();
  assert.equal(after.length, 39);
  assert.ok(!after.some((p) => p.id === before[0].id));
  assert.ok(before.every((p) => !("likesMe" in p)));
});

test("matches never expose likesMe", () => {
  const s = fresh();
  s.swipe(liker, "like");
  assert.ok(s.getMatches().every((p) => !("likesMe" in p)));
});

test("invalid input is rejected", () => {
  const s = fresh();
  assert.equal(s.swipe(1, "superlike").status, 400);
  assert.equal(s.swipe("1", "like").status, 400);
  assert.equal(s.swipe(9999, "like").status, 404);
});

test("swipes and matches persist across store instances (reload)", () => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "coy-")), "db.json");
  createStore(file).swipe(liker, "like");
  const reopened = createStore(file);
  assert.equal(reopened.getMatches().length, 1);
  assert.ok(!reopened.getFeed().some((p) => p.id === liker));
});
