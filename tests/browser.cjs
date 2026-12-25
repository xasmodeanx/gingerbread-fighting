// GF-REQ-001 through GF-REQ-008. Run against a served copy with Playwright and Edge.
const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    channel: "msedge",
    args: [
      "--enable-unsafe-swiftshader",
      "--use-angle=swiftshader",
      "--ignore-gpu-blocklist",
    ],
  });
  try {
    const p = await browser.newPage({
      viewport: { width: 640, height: 320 },
      hasTouch: true,
      isMobile: true,
    });
    const cdp = await p.context().newCDPSession(p);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("response", (r) => {
      if (!r.ok() && r.status() !== 304) errors.push(r.url());
    });
    p.setDefaultTimeout(15000);
    const shot = async (name) => {
      await p.waitForTimeout(310);
      if (process.env.CAPTURES)
        await p.screenshot({
          path: process.env.CAPTURES + "/" + name + ".png",
        });
    };
    const tap = async (id) => p.locator('[data-id="' + id + '"]').tap();
    const active = async (i) =>
      p.waitForSelector('[data-act="' + i + '"]:enabled');
    const done = async () => p.waitForSelector(".result");
    const text = () => p.locator("main").innerText();
    const act = async (i) => p.locator('[data-act="' + i + '"]').tap();
    const points = (...ids) =>
      ids.map((id) => ({ x: id === 1 ? 58 : 378, y: 242, id }));
    const touch = (type, ...ids) =>
      cdp.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: points(...ids),
      });
    await p.goto(process.argv[2] || "http://127.0.0.1:8246/");
    await p.waitForSelector(".home");
    await shot("start");
    await tap("safe");
    await tap("two");
    await shot("split");
    await touch("touchStart", 1, 2);
    await active(0);
    await active(1);
    await touch("touchEnd");
    await shot("pick");
    await act(0);
    await act(1);
    await done();
    console.log("Touch round", await text());
    assert.match(await text(), /P1 .*\n+P2 /);
    await shot("result");
    if (process.env.SMOKE) {
      assert.deepEqual(errors, []);
      return;
    }
    await tap("again");
    await p.evaluate(() =>
      document
        .querySelector(".pad")
        .addEventListener(
          "pointerdown",
          (e) => (window.firstFinger = e.pointerId),
          { once: true },
        ),
    );
    await touch("touchStart", 1, 2);
    await p.evaluate(() =>
      document.querySelector(".pad").dispatchEvent(
        new PointerEvent("pointercancel", {
          bubbles: true,
          pointerId: window.firstFinger,
        }),
      ),
    );
    await active(1);
    assert.equal(await p.locator('[data-act="0"]').isEnabled(), false);
    await touch("touchCancel");
    await p.evaluate(() => window.dispatchEvent(new Event("blur")));
    await tap("play");
    await p.waitForTimeout(1000);
    assert.equal(await p.locator('[data-act="0"]').isEnabled(), false);
    await tap("pause");
    await tap("home");
    await tap("shop");
    await tap("free");
    await tap("item0");
    await shot("shop");
    assert.match(await text(), /Take off/);
    await tap("back");
    await tap("fight");
    await tap("two");
    await tap("versus");
    await p.keyboard.down("w");
    await p.keyboard.down("ArrowUp");
    await active(0);
    await active(1);
    await p.keyboard.up("w");
    await p.keyboard.up("ArrowUp");
    await p.keyboard.press("Space");
    await p.keyboard.press("Enter");
    await done();
    assert.doesNotMatch(await text(), /lost the fight/);
    await tap("again");
    for (const key of ["w", "a", "ArrowLeft", "ArrowUp"])
      await p.keyboard.down(key);
    // Both reach the same leftmost box. Wait through slow software rendering.
    await p.evaluate(
      () =>
        new Promise((resolve) => {
          let t = performance.now(),
            time = 0;
          function frame(now) {
            time += Math.min(80, now - t);
            t = now;
            if (time > 2800) resolve();
            else requestAnimationFrame(frame);
          }
          requestAnimationFrame(frame);
        }),
    );
    for (const key of ["w", "a", "ArrowLeft", "ArrowUp"])
      await p.keyboard.up(key);
    await active(0);
    await active(1);
    await p.keyboard.press("Space");
    await p.keyboard.press("Enter");
    await p.waitForSelector(".act.fight:enabled");
    for (let i = 0; i < 15 && (await p.locator(".play").count()); i++) {
      await p.keyboard.press("Enter");
      await p.waitForTimeout(300);
    }
    await done();
    assert.match(await text(), /P1 lost the fight/);
    await p.reload();
    await tap("fight");
    await tap("one");
    await p.keyboard.down("w");
    await active(0);
    await p.keyboard.up("w");
    await p.keyboard.press("Space");
    await p.waitForSelector(".act.fight:enabled");
    await shot("fight");
    for (let i = 0; i < 12 && (await p.locator(".play").count()); i++) {
      await act(0);
      await p.waitForTimeout(270);
    }
    await done();
    console.log("Fight", await text());
    await shot("win");
    assert.doesNotMatch(await text(), /P1 lost the fight/);
    await p.reload();
    await tap("fight");
    await tap("two");
    await tap("team");
    await touch("touchStart", 1, 2);
    await active(0);
    await active(1);
    await touch("touchEnd");
    await act(0);
    await act(1);
    await p.waitForSelector(".act.fight:enabled");
    if (await p.locator(".play").count()) {
      await shot("team");
      for (let i = 0; i < 18 && (await p.locator(".play").count()); i++) {
        await act(i % 2);
        await p.waitForTimeout(170);
      }
    }
    await done();
    console.log("Team", await text());
    await tap("home");
    await p.reload();
    await tap("safe");
    // Leave the six-box shuffle in its initial order for two known toy wins.
    await p.evaluate(() => {
      Math.random = () => 0.99999;
    });
    await tap("one");
    for (let round = 0; round < 2; round++) {
      await p.keyboard.down("w");
      await active(0);
      await p.keyboard.up("w");
      await p.keyboard.press("Space");
      await done();
      if (round === 1) {
        await tap("xp");
        assert.match(await text(), /Shared tokens · 11/);
        await tap("tree");
        await tap("hang");
        assert.match(await text(), /1 hung · 1 ready/);
        await shot("tree");
        await tap("back");
        await done();
        break;
      }
      await tap("again");
    }
    assert.deepEqual(errors, []);
    console.log("Browser checks complete", browser.version());
  } finally {
    await browser.close();
  }
})();
