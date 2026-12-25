# Gingerbread Fighting · Game guide

- **Scope** First browser edition, one local session
- **Status** current
- **Basis** [Play scenarios](CONOPS.md#scenarios)
- **Format** 1

## Start here

| Task | Actor | First scenario |
| --- | --- | --- |
| Play | One or two people | [GF-S1](CONOPS.md#scenarios) |

## Commands

| Directory | Prerequisites | Action | Expected signal | Failure and recovery |
| --- | --- | --- | --- | --- |
| Root | Node 24 | node tests/rules.mjs | Rules passed | Inspect the assertion, correct and rerun |
| Root | Python 3 | python -m http.server 8246 --bind 127.0.0.1 | Title at port 8246 | Free the port or choose another |

## Map

| Task | Authority | Implementation | Check |
| --- | --- | --- | --- |
| Choose a mode | [Requirements](REQUIREMENTS.md) | [Architecture](ARCHITECTURE.md) | [Verification](VERIFICATION.md) |
| Review the interface | [Audiences](AUDIENCE.md) | [Communication](VOICE.md) | [Limits](CONSTRAINTS.md) |

## Open work

| Open item | Impact | Next check |
| --- | --- | --- |
| [Roadmap](ROADMAP.md) | Shared controls | Check physical phone reach |
