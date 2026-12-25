import assert from "node:assert/strict";
import {
  start,
  session,
  action,
  tick,
  near,
  spots,
  claim,
  buy,
  hang,
} from "../src/game.mjs";
// GF-REQ-001, GF-REQ-002. Move both characters independently.
function place(g, i, j) {
  const p = g.players[i];
  [p.x, p.z] = spots[j];
  p.z += 1;
  action(g, i);
}
function run(g, k) {
  for (let j = 0; j < k; j++) tick(g, 0.05, []);
}
let g = start(session(), "safe", 2);
tick(g, 0.05, [
  [1, 0],
  [-1, 0],
]);
assert.equal(g.players[0].x, -0.8);
assert.equal(g.players[1].x, 0.8);
for (let i = 0; i < 6; i++) {
  const p = g.players[0];
  p.x = spots[i][0];
  p.z = 7;
  for (let j = 0; j < 40; j++) tick(g, 0.05, [[0, -1]]);
  assert.equal(near(g, p), i);
}
place(g, 0, 2);
place(g, 1, 2);
assert.equal(g.players[1].pick, -1);
place(g, 1, 3);
assert.equal(g.phase, "done");
// GF-REQ-003. No fight for distinct gifts. Both human sides can win a contest.
for (const who of [0, 1]) {
  g = start(session(), "fight", 2);
  place(g, 0, 1);
  place(g, 1, 1);
  assert.equal(g.phase, "fight");
  action(g, who);
  assert.equal(g.players[1 - who].hp, 6);
  run(g, 21);
  for (let j = 0; j < 6; j++) {
    action(g, who);
    action(g, who);
    run(g, 5);
  }
  assert.equal(g.phase, "done");
  assert.equal(g.players[1 - who].hp, 0);
  assert.equal(g.prizes.length, 1);
}
g = start(session(), "fight", 2);
place(g, 0, 0);
place(g, 1, 5);
assert.equal(g.phase, "done");
g = start(session(), "fight", 2, true);
place(g, 0, 0);
place(g, 1, 0);
run(g, 80);
assert.equal(g.phase, "fight");
assert.ok(g.players[0].hp < 6);
assert.equal(g.players[0].hp, g.players[1].hp);
run(g, 140);
assert.equal(g.phase, "done");
assert.equal(g.s.coins, 0);
g = start(session(), "fight", 1);
place(g, 0, 0);
run(g, 60);
assert.equal(g.phase, "fight");
g.s.gear[0][1] = 3;
action(g, 0);
run(g, 6);
action(g, 0);
assert.equal(g.phase, "done");
// GF-REQ-004, GF-REQ-005, GF-REQ-006. Exact deck, no duplicate loot, independent XP boundary.
for (let i = 0; i < 100; i++) {
  const s = session();
  g = start(s, "safe", 1);
  assert.equal(g.loot.filter(Boolean).length, 3);
  assert.equal(g.loot.length, 6);
  const j = i % 6,
    toy = g.loot[j];
  place(g, 0, j);
  run(g, 48);
  assert.equal(g.phase, "done");
  action(g, 0);
  assert.equal(s.coins, toy ? 3 : 0);
  assert.equal(s.xp, toy ? 15 : 10);
  assert.deepEqual(s.tree, []);
  hang(s);
  hang(s);
  assert.deepEqual(s.tree, toy ? [toy] : []);
}
for (const x of [19, 20, 21]) {
  const s = session();
  s.xp = x;
  g = start(s, "safe", 1);
  place(g, 0, g.loot.indexOf(null));
  run(g, 50);
  assert.equal(s.xp, (x + 10) % 30);
  assert.equal(claim(s, "xp"), x === 19 ? 0 : 5);
  assert.equal(claim(s, "xp"), 0);
}
// GF-REQ-007. No overspend, double charge or equipment spill.
const s = session();
assert.equal(buy(s, 0, 0), false);
assert.equal(claim(s, "free"), 3);
assert.equal(claim(s, "free"), 0);
assert.equal(buy(s, 1, 0), true);
assert.equal(s.coins, 0);
assert.deepEqual(s.gear, [
  [-1, -1],
  [0, -1],
]);
assert.equal(buy(s, 0, 0), true);
assert.equal(buy(s, 0, 7), false);
assert.equal(s.coins, 0);
console.log("Rules passed");
