import {
  session,
  start,
  goods,
  near,
  tick,
  action,
  claim,
  buy,
  hang,
  threshold,
} from "./game.mjs";
import { world } from "./world.mjs";
// GF-REQ-001 to GF-REQ-008. Navigation, local controls and feedback.
const main = document.querySelector("main"),
  canvas = document.querySelector("canvas");
const s = session(),
  draw = world(canvas, s);
let page = "home",
  mode = "safe",
  n = 1,
  team = false,
  g,
  wearer = 0,
  back = "home",
  message = "",
  last = performance.now(),
  clock = 0;
const axes = [
    [0, 0],
    [0, 0],
  ],
  pointers = new Map(),
  keys = new Set();
const icons = {
  safe: '<rect fill="#f53554" x="5" y="18" width="38" height="26" rx="4"/><path fill="none" stroke="#ffde67" stroke-width="5" d="M24 16C1 15 14 -6 24 16C34 -6 47 15 24 16V44"/><path fill="#ffdb55" d="M2 14H46V22H2Z"/>',
  fight:
    '<g transform="rotate(-38 24 24)"><path stroke="#fffae8" stroke-width="9" stroke-linecap="round" fill="none" d="M23 43V14C23 2 40 2 40 15"/><path stroke="#ff2b46" stroke-width="8" stroke-dasharray="5 6" fill="none" d="M23 43V14C23 2 40 2 40 15"/><rect fill="#ffcc42" x="10" y="31" width="27" height="6" rx="3"/></g><path fill="#ffdf5e" d="M9 1L12 8L18 10L12 12L9 20L7 12L0 10L7 8Z"/>',
};
function choice(id, title, hint, style) {
  return `<button class="choice ${style}" data-id="${id}"><svg aria-hidden="true" viewBox="0 0 48 48">${icons[style]}</svg><span>${title}<small>${hint}</small></span></button>`;
}
function btn(id, label, style = "") {
  return `<button class="${style}" data-id="${id}">${label}</button>`;
}
function row(...items) {
  return '<div class="row">' + items.join("") + "</div>";
}
function card(title, ...items) {
  return (
    '<section class="card"><h2>' +
    title +
    "</h2>" +
    items.join("") +
    "</section>"
  );
}
function feedback() {
  return '<p role="status" class="caption">' + message + "</p>";
}
function balance() {
  return `<p class="coins">Shared tokens · ${s.coins}</p>`;
}
function xp() {
  return `<div>XP · ${s.xp} / ${threshold}<meter aria-label="Experience" max="${threshold}" value="${s.xp}"></meter></div>`;
}
function rewards() {
  return row(
    s.bag.length ? btn("tree", "My Tree · " + s.bag.length + " ready") : "",
    s.bonus ? btn("xp", "Open XP gift ×" + s.bonus) : "",
  );
}
function shop() {
  const list = goods
    .map(([label, cost], i) => {
      const equipped = s.gear[wearer].includes(i),
        owned = s.owned.includes(i);
      return `<button data-id="item${i}" class="${equipped ? "go" : ""}" ${!owned && s.coins < cost ? "disabled" : ""}>${label}<small>${equipped ? "Take off" : owned ? "Wear" : cost + " tokens"}</small></button>`;
    })
    .join("");
  return card(
    "Christmas Shop",
    balance(),
    row(
      btn("switch", "Dress P" + (wearer + 1) + " ⇄", "dark"),
      s.free ? btn("free", "Free +3 tokens", "go") : "",
    ),
    '<div class="goods">' + list + "</div>",
    feedback(),
    '<p class="note">Swords help in fights. Free treat after each round. Refreshing resets everything.</p>',
    btn("back", "Done", "dark"),
  );
}
/** Create one scoped pad and one action target for each local player. */
function pane(i) {
  return `<div class="pane"><span class="badge">P${i + 1}</span><span class="hint" role="status"></span>
 <div class="pad" aria-label="Player ${i + 1} movement" data-pad="${i}"><b></b></div>
 <button class="act" data-act="${i}">Pick</button>
 <span class="keys">${i ? "Arrows · Enter" : "WASD · Space"}</span></div>`;
}
/** Clear stale movement on navigation, lost focus and interruption. */
function reset() {
  keys.clear();
  pointers.clear();
  axes.forEach((a) => a.fill(0));
  document.querySelectorAll(".pad b").forEach((b) => (b.style.transform = ""));
}
/** Replace one screen, preserving earned rewards and active round when paused. */
function show(next, notice = "") {
  const focus = document.activeElement?.dataset?.id;
  reset();
  message = notice;
  page = next;
  main.className = page;
  let html = "";
  if (page === "home")
    html =
      "<section><h1>Gingerbread<b>Fighting</b></h1>" +
      choice("fight", "Fighting", "Battle for the same gift", "fight") +
      choice("safe", "Play It Safe", "Pick a gift • No fighting", "safe") +
      '</section><div class="corner">' +
      btn("tree", "My Tree · " + s.tree.length) +
      btn("shop", "Shop") +
      "</div>";
  if (page === "count" || page === "teams")
    html =
      "<section><h2>" +
      (page === "teams"
        ? "Pick a side"
        : mode === "safe"
          ? "Play It Safe"
          : "Fighting") +
      "</h2>" +
      (page === "count"
        ? choice("one", "1 Player", "You and a dino", "safe") +
          choice("two", "2 Players", "Share one screen", "fight")
        : choice("team", "Team Up", "Together against a dino", "safe") +
          choice("versus", "Versus", "Battle each other", "fight")) +
      row(btn(page === "teams" ? "count" : "home", "Back", "dark")) +
      "</section>";
  if (page === "play")
    html =
      pane(0) +
      (n === 2 ? pane(1) : "") +
      '<div class="bars"></div><div class="rotate">Turn your phone sideways to play together.</div><button class="pause dark" aria-label="Pause" data-id="pause">Ⅱ</button>';
  if (page === "pause")
    html = card(
      "Paused",
      "<p>Move to a gift. Pick it when the arrow appears.</p>",
      mode === "fight" ? "<p>Same pick? Tap to strike!</p>" : "",
      btn("play", "Resume", "go"),
      btn("home", "Leave round", "dark"),
    );
  if (page === "result")
    html = card(
      "Round " + s.round,
      g.results.map((r) => "<p>" + r + "</p>").join(""),
      balance(),
      xp(),
      feedback(),
      rewards(),
      row(
        btn("again", "Play again", "go"),
        btn("shop", "Shop"),
        btn("home", "Menu", "dark"),
      ),
      '<p class="note">Progress lasts until you refresh.</p>',
    );
  if (page === "tree")
    html = card(
      "My Tree",
      `<p>${s.tree.length} hung · ${s.bag.length} ready</p>`,
      s.bag.length
        ? btn("hang", "Hang " + s.bag[0], "go")
        : "<p>Find toys in presents to decorate!</p>",
      xp(),
      s.bonus ? btn("xp", "Open XP gift ×" + s.bonus) : "",
      feedback(),
      btn("back", "Done", "dark"),
    );
  if (page === "shop") html = shop();
  main.innerHTML = html;
  if (page === "play") hud();
  else if (focus && page !== "home")
    main
      .querySelector('button[data-id="' + focus + '"]')
      ?.focus({ preventScroll: true });
}
function begin() {
  g = start(s, mode, n, team);
  show("play");
}
/** Route only visible menu actions. Game controls have separate physical bindings. */
main.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.act != null) {
    if (!e.detail && page === "play") action(g, +b.dataset.act);
    return;
  }
  const id = b.dataset.id;
  if (id === "fight" || id === "safe") {
    mode = id;
    show("count");
  } else if (id === "one" || id === "two") {
    n = id === "one" ? 1 : 2;
    team = false;
    if (n === 2 && mode === "fight") show("teams");
    else begin();
  } else if (id === "team" || id === "versus") {
    team = id === "team";
    begin();
  } else if (id === "again") begin();
  else if (id === "tree" || id === "shop") {
    back = page;
    wearer = 0;
    show(id);
  } else if (id === "back") show(back);
  else if (id === "switch") {
    wearer = 1 - wearer;
    show("shop");
  } else if (id.startsWith("item")) {
    buy(s, wearer, +id.at(-1));
    show("shop");
  } else if (id === "free" || id === "xp") {
    const amount = claim(s, id);
    show(page, amount ? "+" + amount + " shared tokens!" : "");
  } else if (id === "hang") {
    const name = s.bag[0];
    hang(s);
    show("tree", name + " is on the tree!");
  } else show(id);
});
/** Capture each stick independently, even if the finger crosses the split. */
function move(e) {
  const a = pointers.get(e.pointerId);
  if (!a) return;
  const dx = e.clientX - a.x,
    dy = e.clientY - a.y,
    k = Math.max(a.r, Math.hypot(dx, dy));
  axes[a.i] = [dx / k, dy / k];
  a.el.firstElementChild.style.transform =
    "translate(" + (dx / k) * a.r + "px," + (dy / k) * a.r + "px)";
}
main.addEventListener("pointerdown", (e) => {
  if (page !== "play") return;
  const pad = e.target.closest(".pad"),
    act = e.target.closest(".act");
  if (act) {
    e.preventDefault();
    action(g, +act.dataset.act);
  }
  if (!pad) return;
  e.preventDefault();
  const i = +pad.dataset.pad;
  if ([...pointers.values()].some((p) => p.i === i)) return;
  const r = pad.getBoundingClientRect();
  pad.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, {
    i,
    x: r.x + r.width / 2,
    y: r.y + r.height / 2,
    r: r.width * 0.29,
    el: pad,
  });
  move(e);
});
main.addEventListener("pointermove", move);
for (const type of ["pointerup", "pointercancel", "lostpointercapture"])
  main.addEventListener(type, (e) => {
    const a = pointers.get(e.pointerId);
    if (a) {
      axes[a.i] = [0, 0];
      a.el.firstElementChild.style.transform = "";
      pointers.delete(e.pointerId);
    }
  });
addEventListener("keydown", (e) => {
  if (e.code === "Escape" && !e.repeat) {
    if (page === "play") show("pause");
    else if (page === "pause") show("play");
    return;
  }
  if (page !== "play") return;
  keys.add(e.code);
  if (["Space", "Enter"].includes(e.code)) {
    if (document.activeElement?.classList.contains("pause")) return;
    e.preventDefault();
    if (!e.repeat) action(g, e.code === "Space" ? 0 : 1);
  }
});
addEventListener("keyup", (e) => keys.delete(e.code));
function pause() {
  reset();
  if (page === "play") show("pause");
}
addEventListener("blur", pause);
addEventListener("resize", reset);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pause();
});
canvas.addEventListener("webglcontextlost", (e) => {
  e.preventDefault();
  pause();
  main.innerHTML = card(
    "Graphics paused",
    "<p>Wait for the picture to return or reload to restart.</p>",
  );
});
canvas.addEventListener("webglcontextrestored", () => show(page));
function put(el, text) {
  if (el.textContent !== text) el.textContent = text;
}
/** Show each player only their own pick state and the shared fight or XP status. */
function hud() {
  const fight = g.phase === "fight";
  main.style.setProperty("--xp", fight ? "0%" : (s.xp / threshold) * 100 + "%");
  put(
    main.querySelector(".bars"),
    fight
      ? "P1" +
          (team ? " + P2" : "") +
          " ♥ " +
          g.players[0].hp +
          "   •   " +
          (g.ai ? "Dino" : "P2") +
          " ♥ " +
          g.players.at(-1).hp
      : "XP " + s.xp + " / " + threshold,
  );
  main.querySelectorAll(".pane").forEach((el, i) => {
    const p = g.players[i],
      ready = near(g, p) >= 0,
      act = el.querySelector(".act");
    el.querySelector(".pad").style.visibility = fight ? "hidden" : "";
    put(
      el.querySelector(".hint"),
      fight
        ? g.time < 1
          ? "Same gift! Get ready…"
          : "Tap fast to win!"
        : g.phase === "chase"
          ? "Dino is choosing…"
          : p.pick >= 0
            ? "Picked! Waiting for P" + (2 - i)
            : ready
              ? "Pick the marked gift!"
              : "Move to a present",
    );
    put(
      act,
      fight
        ? s.gear[i][1] >= 2
          ? "Swing"
          : "Punch"
        : p.pick >= 0
          ? "Picked"
          : "Pick",
    );
    act.disabled = fight ? g.time < 1 : p.pick >= 0 || !ready;
    act.className = "act " + (fight ? "fight" : ready ? "go" : "dark");
  });
}
function axis(i, l, r, u, d) {
  return [
    axes[i][0] + keys.has(r) - keys.has(l),
    axes[i][1] + keys.has(d) - keys.has(u),
  ];
}
function frame(now) {
  const dt = Math.min(0.08, (now - last) / 1000);
  last = now;
  clock += dt;
  if (page === "play" && !(n === 2 && innerWidth / innerHeight <= 1.14)) {
    tick(g, dt, [
      axis(0, "KeyA", "KeyD", "KeyW", "KeyS"),
      axis(1, "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"),
    ]);
    if (g.phase === "done") show("result", "+" + g.earned + " XP");
    else hud();
  }
  draw(page, g, clock, wearer);
  requestAnimationFrame(frame);
}
show("home");
requestAnimationFrame(frame);
