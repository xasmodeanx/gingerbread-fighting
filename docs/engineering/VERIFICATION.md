# Gingerbread Fighting · Game checks

- **Scope** First browser edition, one local session
- **Status** current
- **Basis** [Play scenarios](CONOPS.md#scenarios)
- **Format** 1

## Verification matrix

| ID | Scenario and origin | Verification cases | Responsible component | Evidence |
| --- | --- | --- | --- | --- |
| GF-REQ-001<br>active | GF-S1 play rules | GF-T001 | ui, game | [GF-R001](#results-and-evidence) |
| GF-REQ-002<br>active | GF-S1 play rules | GF-T002 | world, art, ui | [GF-R002](#results-and-evidence) |
| GF-REQ-003<br>active | GF-S1 play rules | GF-T003 | game, ui | [GF-R003](#results-and-evidence) |
| GF-REQ-004<br>active | GF-S1 play rules | GF-T004 | game | [GF-R004](#results-and-evidence) |
| GF-REQ-005<br>active | GF-S2 play rules | GF-T005 | game, world | [GF-R005](#results-and-evidence) |
| GF-REQ-006<br>active | GF-S2 play rules | GF-T006 | game, ui | [GF-R006](#results-and-evidence) |
| GF-REQ-007<br>active | GF-S2 play rules | GF-T007 | game, art, ui | [GF-R007](#results-and-evidence) |
| GF-REQ-008<br>active | GF-S1 play rules | GF-T008 | index.html, vendor | [GF-R008](#results-and-evidence) |

## Verification cases

| Case | Requirement | Condition and procedure | Expected result |
| --- | --- | --- | --- |
| GF-T001 | GF-REQ-001 | Choose both counts and try to reserve a taken box. | Only free boxes can be picked. No battle menu or fight. |
| GF-T002 | GF-REQ-002 | Move both with separate touches and keys, release one, cancel and resume. | Views follow independently, no stuck input. |
| GF-T003 | GF-REQ-003 | Choose identical and distinct gifts, check both winners and AI attacks. | Only rival overlap triggers combat. Shared hits never target teammates. |
| GF-T004 | GF-REQ-004 | Inspect 100 decks, settle a toy and coal repeatedly. | Each box pays once. AI never credits the wallet. |
| GF-T005 | GF-REQ-005 | Hang a toy twice and revisit the tree. | Only one ornament is added. |
| GF-T006 | GF-REQ-006 | End rounds one below, at and one above 30 XP, then claim twice. | Only complete groups pay, with surplus carried over. |
| GF-T007 | GF-REQ-007 | Try insufficient funds, exact price, re-equipping and attacking. | No duplicate charge, hats stay on and swords reduce required hits. |
| GF-T008 | GF-REQ-008 | Open the project URL in a fresh browser and play a round. | All assets load and a result appears. |

## Validation cases

| Case | Scenario | Participant and setting | Task | Observable success |
| --- | --- | --- | --- | --- |
| GF-V1 | GF-S1 | Two people sharing a phone | Open link and pick together | Both can reach targets comfortably |
| GF-V2 | GF-S2 | Player after a win | Hang the toy and buy clothes | Recognizes the toy and wearer |

## Results and evidence

| Result ID | Case | Method and entry point | Target, revision and environment | Expected | Observed | Result | Evidence, limits and next check |
| --- | --- | --- | --- | --- | --- | --- | --- |
| GF-R001 | GF-T001 | Rules and browser checks | First edition, Node 24 and Edge 159 | Only free boxes can be picked. No battle menu or fight. | Safe play finished with no combat | pass | [Replay](../../tests/qa-browser/game/QA_PLAN.md), physical trial pending |
| GF-R002 | GF-T002 | Rules and browser checks | First edition, Node 24 and Edge 159 | Views follow independently, no stuck input. | Simulated touches worked with independent pointer cancellation | pass | [Replay](../../tests/qa-browser/game/QA_PLAN.md), physical trial pending |
| GF-R003 | GF-T003 | Rules and browser checks | First edition, Node 24 and Edge 159 | Only rival overlap triggers combat. Shared hits never target teammates. | Both human winners in rules and solo and team battles in browser | pass | [Replay](../../tests/qa-browser/game/QA_PLAN.md), physical trial pending |
| GF-R004 | GF-T004 | Rules and browser checks | First edition, Node 24 and Edge 159 | Each box pays once. AI never credits the wallet. | 100 decks and payouts checked | pass | [Replay](../../tests/qa-browser/game/QA_PLAN.md), physical trial pending |
| GF-R005 | GF-T005 | Rules and browser checks | First edition, Node 24 and Edge 159 | Only one ornament is added. | Two fixed toy wins, one hung and one pending | pass | [Replay](../../tests/qa-browser/game/QA_PLAN.md), physical trial pending |
| GF-R006 | GF-T006 | Rules and browser checks | First edition, Node 24 and Edge 159 | Only complete groups pay, with surplus carried over. | XP boundaries and replay checked | pass | [Replay](../../tests/qa-browser/game/QA_PLAN.md), physical trial pending |
| GF-R007 | GF-T007 | Rules and browser checks | First edition, Node 24 and Edge 159 | No duplicate charge, hats stay on and swords reduce required hits. | Purchase and sword checks passed | pass | [Replay](../../tests/qa-browser/game/QA_PLAN.md), physical trial pending |
| GF-R008 | GF-T008 | Public browser | First edition, Node 24 and Edge 159 | All assets load and a result appears. | Awaiting publication | not-run | Repeat after deploy |

### Assurance

First edition before hosting, eight active obligations. Six fully verified locally, GF-REQ-002 partially verified through simulated touches, GF-REQ-008 unverified until hosting. No known failures. Physical validation is open for both scenarios.

## Findings and gaps

| Finding | Affected IDs | Severity and impact | Counterexample | Cause | Disposition and owner | Retest | Status and next action |
| --- | --- | --- | --- | --- | --- | --- | --- |
| GF-F1 | GF-REQ-002 | Medium, touch reach | Two simulated pointers cannot measure thumb comfort | Device variation | Playtesters | GF-V1 | Open, check actual device |
