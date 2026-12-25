# Gingerbread Fighting

[Play the game](https://xasmodeanx.github.io/gingerbread-fighting/)

Choose **Play It Safe** for a peaceful present hunt. Choose **Fighting** to battle over a shared pick. Then select one player against a dinosaur or two players on one screen. In two-player Fighting, team up against a dinosaur or choose Versus.

Turn a shared phone sideways. Drag each white joystick toward the presents and tap Pick when the arrow appears. In a fight, tap repeatedly. On a computer, use WASD and Space for P1, arrow keys and Enter for P2. Escape pauses.

Each round hides three toys and three lumps of coal. Each human toy earns three shared tokens and a decoration. Open My Tree to hang your toys. The tree shows up to 24 at once. Earn 10 XP per round and five per human toy. Every 30 XP unlocks a five-token gift. The shop has three free tokens to start and another treat after a round. Select the wearer before equipping gear. Progress resets on refresh.

## Run locally

No build step. From the project root run `python -m http.server 8246 --bind 127.0.0.1` and open http://127.0.0.1:8246/ in a WebGL browser. Play a safe round as a first check. Run `node tests/rules.mjs` with Node 24 and follow the [browser checks](tests/qa-browser/README.md). Publish the root as static files.

See the [engineering guide](docs/engineering/index.md) and [first scenario](docs/engineering/CONOPS.md#scenarios). Third-party files include Three.js 0.160.1 (MIT) and Fredoka Latin Bold 5.2.5 (OFL). Licenses are in vendor.
