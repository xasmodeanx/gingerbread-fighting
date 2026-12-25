// GF-REQ-001 through GF-REQ-008. Local game rules. Space in metres, time in seconds.
export const toys = ["Train", "Star", "Bear"];
export const goods = [
  ["Berry scarf", 3],
  ["Blue vest", 4],
  ["Cookie sword", 5],
  ["Candy cane sword", 7],
];
export const spots = [
  [-5, 0],
  [-3, 1],
  [-1, 1.5],
  [1, 1.5],
  [3, 1],
  [5, 0],
];
export const threshold = 30;
/** Fresh tab. The team shares purchases but chooses equipment separately. */
export function session() {
  return {
    coins: 0,
    xp: 0,
    bonus: 0,
    bag: [],
    tree: [],
    free: true,
    owned: [],
    gear: [
      [-1, -1],
      [-1, -1],
    ],
    round: 0,
  };
}
/** Spend once or toggle owned equipment. Invalid IDs and unaffordable purchases do nothing. */
export function buy(s, i, id) {
  if (!s.gear[i] || !Number.isInteger(id) || !goods[id]) return false;
  if (!s.owned.includes(id)) {
    if (s.coins < goods[id][1]) return false;
    s.coins -= goods[id][1];
    s.owned.push(id);
  }
  const slot = Number(id >= 2);
  s.gear[i][slot] = s.gear[i][slot] === id ? -1 : id;
  return true;
}
/** Claim a shop treat once per completed round or spend one earned XP box. */
export function claim(s, kind) {
  if (kind === "free" && s.free) {
    s.coins += 3;
    s.free = false;
    return 3;
  }
  if (kind === "xp" && s.bonus > 0) {
    s.coins += 5;
    s.bonus--;
    return 5;
  }
  return 0;
}
/** Transfer the oldest toy exactly once to the shared tree. */
export function hang(s) {
  if (s.bag.length) s.tree.push(s.bag.shift());
}
/** Spawn six hidden gifts and characters for the selected route. rng returns a value in [0,1). */
export function start(s, mode, n, team = false, rng = Math.random) {
  const loot = [...toys, null, null, null];
  for (let i = 5; i > 0; i--) {
    let j = Math.floor(rng() * (i + 1));
    [loot[i], loot[j]] = [loot[j], loot[i]];
  }
  const ai = n === 1 || team;
  const players = Array.from({ length: n + Number(ai) }, (_, i) => ({
    x: i === 0 ? -1 : 1,
    z: i === 2 ? 3 : 5.5,
    ai: i === n,
    pick: -1,
    hp: 6,
    swing: 0,
    moving: false,
    face: Math.PI,
  }));
  return {
    s,
    mode,
    n,
    team,
    players,
    loot,
    phase: "pick",
    time: 0,
    ai,
    aiTarget: -1,
    results: [],
    rng,
  };
}
/** Nearest reachable present, excluding already reserved safe gifts. -1 means out of range. */
export function near(g, p) {
  let best = 1.65,
    id = -1;
  spots.forEach(([x, z], i) => {
    if (g.mode === "safe" && g.players.some((q) => q.pick === i)) return;
    const d = Math.hypot(p.x - x, p.z - z);
    if (d < best) {
      best = d;
      id = i;
    }
  });
  return id;
}
/** One press picks a gift or strikes a rival after the countdown. Held inputs never repeat. */
export function action(g, i) {
  const p = g.players[i];
  if (!p || p.ai) return;
  if (g.phase === "pick" && p.pick === -1) {
    p.pick = near(g, p);
    if (g.players.slice(0, g.n).every((q) => q.pick >= 0)) {
      if (g.ai) {
        const ids = spots
          .map((_, j) => j)
          .filter((j) => !g.players.some((q) => q.pick === j));
        g.aiTarget =
          g.mode === "safe" || (g.s.round > 0 && g.rng() < 0.2)
            ? ids[Math.floor(g.rng() * ids.length)]
            : g.players[Math.floor(g.rng() * g.n)].pick;
        g.phase = "chase";
      } else resolve(g);
    }
  } else if (g.phase === "fight" && g.time >= 1 && p.swing <= 0) hit(g, i);
}
/** Decide whether opponents overlap. Teammates never hit each other. */
function resolve(g) {
  const last = g.players.at(-1);
  if (
    g.mode === "fight" &&
    g.players.slice(0, -1).some((p) => p.pick === last.pick)
  ) {
    g.phase = "fight";
    g.time = 0;
    g.nextHit = 2;
    last.hp = g.team ? 10 : 6;
    g.players.forEach((p, i) => {
      p.x = i === g.players.length - 1 ? 0.65 : -0.65;
      p.z = g.team && i === 1 ? 2.58 : 1.48;
      p.face = p.x > 0 ? -Math.PI / 2 : Math.PI / 2;
      p.moving = false;
    });
  } else finish(g, -1);
}
/** Score one blow. A shared team victory opens each unique chosen gift once. */
function hit(g, i) {
  const last = g.players.length - 1;
  const p = g.players[i],
    enemy = g.players[i === last ? 0 : last];
  p.swing = 0.24;
  enemy.hp = Math.max(0, enemy.hp - (p.ai ? 1 : Math.max(1, g.s.gear[i][1])));
  if (g.team) g.players[1].hp = g.players[0].hp;
  if (enemy.hp === 0) finish(g, i === last ? last : 0);
}
/** Settle the round once. Only human loot pays, each round earns 10 XP plus 5 per toy. */
function finish(g, winner) {
  if (g.phase === "done") return;
  g.phase = "done";
  g.time = 0;
  g.battle = winner !== -1;
  g.prizes = [];
  const s = g.s,
    opened = new Set();
  let xp = 10;
  g.players.forEach((p, i) => {
    const side = i === g.players.length - 1 ? i : 0;
    const name = p.ai ? "Dino" : "P" + (i + 1);
    if (winner !== -1 && side !== winner && p.pick === g.players.at(-1).pick) {
      g.results.push(name + " lost the fight");
      return;
    }
    if (opened.has(p.pick)) return;
    opened.add(p.pick);
    const toy = g.loot[p.pick];
    const label =
      g.team && g.players[0].pick === g.players[1].pick && !p.ai
        ? "Team"
        : name;
    g.results.push(
      label +
        (toy
          ? " wins! " + toy + (p.ai ? "" : " +3 tokens")
          : " got coal! Round lost"),
    );
    if (!p.ai) g.prizes.push(toy || "Coal");
    if (toy && !p.ai) {
      s.coins += 3;
      s.bag.push(toy);
      xp += 5;
    }
  });
  s.xp += xp;
  g.earned = xp;
  s.round++;
  s.free = true;
  if (s.xp >= threshold) {
    s.bonus++;
    s.xp -= threshold;
  }
}
/** Advance both sides once. axes are normalised [right,back] vectors. Cap long gaps. */
export function tick(g, dt, axes) {
  dt = Math.min(0.08, Math.max(0, dt));
  g.time += dt;
  g.players.forEach((p, i) => {
    p.swing = Math.max(0, p.swing - dt);
    p.moving = false;
    if (g.phase === "pick" && !p.ai && p.pick < 0) {
      const [x, z] = axes[i] || [0, 0],
        len = Math.hypot(x, z);
      if (len > 0.1) {
        p.moving = true;
        p.face = Math.atan2(x, z);
        p.x = Math.max(
          -5.8,
          Math.min(5.8, p.x + (x * dt * 4) / Math.max(1, len)),
        );
        const front = Math.max(
          1.33,
          2.96 - Math.max(0, Math.abs(p.x) - 1) * 0.36,
        );
        p.z = Math.max(
          front,
          Math.min(7, p.z + (z * dt * 4) / Math.max(1, len)),
        );
      }
    }
  });
  if (g.phase === "chase") {
    const p = g.players.at(-1),
      [x, z] = spots[g.aiTarget],
      dx = x - p.x,
      dz = z - p.z,
      d = Math.hypot(dx, dz);
    if (d < 0.25) {
      p.pick = g.aiTarget;
      resolve(g);
    } else {
      p.x += (dx / d) * Math.min(dt * 5, d);
      p.z += (dz / d) * Math.min(dt * 5, d);
      p.face = Math.atan2(dx, dz);
      p.moving = true;
    }
  } else if (g.phase === "fight" && g.ai && g.time >= g.nextHit) {
    hit(g, g.n);
    g.nextHit = g.time + 0.85;
  }
}
