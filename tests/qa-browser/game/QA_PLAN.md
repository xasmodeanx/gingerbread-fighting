# Game

Use a fresh WebGL browser, first on a computer, then at 640 × 320 with touch. See [setup](../../../README.md). Run node tests/rules.mjs to check the hidden state independently.

1. GF-REQ-001, GF-REQ-002. Enter Play It Safe, two players. Check red hats with white trim and a blue bow on P2. Move both pads forward. Release one, cross the divider and interrupt the other. Resume with both still. Match each yellow arrow with the chosen present. Reject a second reservation. Rotate back to landscape if prompted.
2. GF-REQ-003. Try solo Fighting, Team Up and Versus. Use WASD with Space and arrows with Enter. Distinct opponents' picks skip fighting. Matching opponents get a countdown. Tap to strike, check a win and a loss. In a team both inputs lower the dinosaur's health. Return to safe play with weapons equipped and verify nobody takes damage.
3. GF-REQ-004, GF-REQ-005. Check individual results and token totals. Hang a prize and revisit the tree. Coal adds no tokens. A repeated visit adds nothing.
4. GF-REQ-006, GF-REQ-007. Complete rounds until the XP present appears. Claim once. Switch wearer and equip a scarf. Verify that balance decreases once, both hats remain, the free shop claim expires until another round, and refreshing resets progress.
5. GF-REQ-008. Load the published link in a fresh browser and finish a round. Check for missing assets and errors. Test missing WebGL separately and expect a retry message.
