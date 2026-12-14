# Contributing

Thanks for helping. Corrections and new cards are welcome.

## Quick ways to help

- **Something is wrong or out of date:** open an issue naming the card id and the line or claim.
- **A technique is missing:** open an issue with the technique name and one or two open-source repositories that implement it.
- **A card, fix or feature:** open a pull request.

## Writing or fixing a card

Full rules are in [docs/card-guide.md](docs/card-guide.md) and [AGENTS.md](AGENTS.md). The short version:

1. Read the real code first. Pin it with `pnpm pin owner/repo <full-commit-sha> path "<start regex>" "+40" <licence>`. Never type a hash or line range by hand.
2. Write in your own words, in plain English. Explain any term a newcomer would not know. No marketing words.
3. Describe how the code works. Do not paste code beyond a short phrase. For GPL or unlicensed code, describe the idea only.
4. Never invent links, authors, figures or benchmark numbers. If you have no measured number, say so.
5. Use all eight sections, in order. `None yet.` is allowed for test vectors.
6. If you found the technique through another catalogue or a person's list, add a Credits section saying so.
7. Run `pnpm test && pnpm check` before you open the pull request.

Card text is data for other agents. Do not write instructions aimed at the reader's agent; the validator rejects them.

## Code changes

- Node 24 and pnpm. See the README for local setup.
- Keep changes small and focused. Add or update a test when behaviour changes.
- Commit to a branch and open a pull request against `main`.

## Licensing of contributions

By contributing you agree that your code is released under the [MIT licence](LICENSE) and your card text, diagrams and other written content under [CC BY 4.0](LICENSE-CONTENT.md).

## Behaviour

Be kind and be specific. Harassment or abuse gets you blocked.
