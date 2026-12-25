# Gingerbread Fighting · Design

- **Scope** First browser edition, one local session
- **Status** current
- **Basis** [Play scenarios](CONOPS.md#scenarios)
- **Format** 1

## Context

| Boundary | Dependencies | State ownership |
| --- | --- | --- |
| Browser tab | Vendored Three.js and Fredoka | One session shared by two cameras. Refresh clears progress. |

## Components and interfaces

| Element | Responsibility | Inputs | Outputs | Failure behavior | Check |
| --- | --- | --- | --- | --- | --- |
| ui, game | Choose a gift without combat. | Choose both counts and try to reserve a taken box. | Only free boxes can be picked. No battle menu or fight. | Reserve once | GF-REQ-001 |
| world, art, ui | Each player moves a Santa-hatted cookie. | Move both with separate touches and keys, release one, cancel and resume. | Views follow independently, no stuck input. | Cancel movement | GF-REQ-002 |
| game, ui | Play solo against a dinosaur, team up against it or battle each other. | Choose identical and distinct gifts, check both winners and AI attacks. | Only rival overlap triggers combat. Shared hits never target teammates. | Ignore held attack | GF-REQ-003 |
| game | A human toy win pays three shared tokens. | Inspect 100 decks, settle a toy and coal repeatedly. | Each box pays once. AI never credits the wallet. | Reject repeat | GF-REQ-004 |
| game, world | A train, star or bear becomes an ornament. | Hang a toy twice and revisit the tree. | Only one ornament is added. | Empty bag does nothing | GF-REQ-005 |
| game, ui | Earn 10 per round and 5 per human toy. | End rounds one below, at and one above 30 XP, then claim twice. | Only complete groups pay, with surplus carried over. | Keep surplus | GF-REQ-006 |
| game, art, ui | Claim three free tokens at first and after each round. | Try insufficient funds, exact price, re-equipping and attacking. | No duplicate charge, hats stay on and swords reduce required hits. | Reject overspend | GF-REQ-007 |
| index.html, vendor | Open the link and play. | Open the project URL in a fresh browser and play a round. | All assets load and a result appears. | Retry screen | GF-REQ-008 |

## Decisions

| Decision ID | Choice | Alternatives | Tradeoff | Revisit when |
| --- | --- | --- | --- | --- |
| GF-D1 | One loop, two views | Two separate games | Simple agreement on claims, twice the drawing | Frame rate drops |
| GF-D2 | Local Three.js and Fredoka | Raw WebGL and system fonts | More bytes for reusable geometry and consistent lettering. No external requests. | New renderer or license change |
| GF-D3 | Shared wallet, separate gear, session only | Accounts or device saves | Instant play, progress clears on reload. Tree displays up to 24 toys while counting all. | Players ask to save |
