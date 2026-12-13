# Agent skills: how they are vetted

Skills live in `content/skills/skills.yaml`. A skill is listed only after all of these:

1. **Pinned.** A full 40-character commit and the path of the skill folder. Install snippets copy that exact commit; marketplace installs are offered too, and the safety note says they follow the latest version.
2. **Licence.** The skill's own licence must be permissive (MIT, Apache-2.0, BSD, ISC, CC0, CC-BY-4.0, Zlib). If a repository has no top-level licence, the skill folder's LICENSE file is what counts.
3. **Read in full.** SKILL.md, references and every script at the pinned commit, plus a pattern scan for network calls, process launches, credential paths and prompt-injection phrases.
4. **No remote code at run time.** Nothing that downloads and runs code itself (for example `npx --yes` of an unpinned package, or `curl | sh`). The checker also rejects install snippets that pipe a download into a shell.
5. **No data leaving the machine.** Skills that upload files or prompts to a third-party service are not listed.
6. **Reputation.** Maintainer, stars and last push are recorded with the review date.

Rejected skills are kept under `rejected:` with the reason, so they are not reviewed again by accident.

Where no reviewed skill fits a card, the card says so instead of listing something loosely related. Every card also offers itself as a first-party skill (`subreg get <id> --format skill`).
