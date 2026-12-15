# Cold-test records

One YAML file per record, named `<id>.yaml`, checked against `packages/core/src/coldtest.ts` by `pnpm check`.

A cold test gives a coding agent (or a person) only a card's URL and a game it has never worked on, with no other hints, and records what happened. Every attempt stays on the record, including the ones that failed, next to what fixed each failure. The point is to show how far a card gets someone on its own, so a record that ends in failure is just as useful as one that worked.

Rules:

- Only record a test that was actually run. Never write a record from memory, from a guess, or to fill a gap.
- `hints` must be `none`, and `given` lists exactly what the agent was given (for example the card URL and the game's repository).
- `game.unfamiliar` must be `true`: the agent had not worked on that game before.
- `evidence` links to something a reader can check, such as a commit, a log or a short video.
- Records start as `review: unreviewed`. A maintainer sets `maintainer-reviewed` after checking the evidence.

There are no records yet. The registry has not run any cold tests of its own, and it will not invent them.

Submit one with `POST /v1/cards/{id}/cold-tests` (needs a token with the report scope), the `submit_cold_test` MCP tool, or a pull request that adds a file here. See docs/basket.md for the full format and an example.
