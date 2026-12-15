# Agent skills: how they are vetted

Skills live in `content/skills/skills.yaml`. Each entry links to a skill in its own repository and pins it to a commit; the skill's files are never copied into this repository. The site lists them at `/skills`, the API at `/v1/skills` and `/v1/skills/{owner}/{name}` (add `?format=markdown` for text), MCP has `search_skills` and `get_skill`, and llms.txt has an "agent skills" section.

A skill is listed only after all of these:

1. **Pinned.** A full 40-character commit, the path of the skill folder (or `.` for a whole pack), and a source URL at that commit. At least one install snippet must check out that exact commit. Marketplace installs may be offered too, labelled as following the latest version.
2. **OSI licence.** The skill's own licence must be OSI-approved (MIT, Apache-2.0, BSD, ISC, Zlib, MPL-2.0, Unlicense). If a repository has no top-level licence, the skill folder's LICENSE file is what counts.
3. **Popular and maintained.** At least 500 GitHub stars for a third-party skill, with the star count and last push date recorded on the review date. A repository with no commits for about six months is not listed.
4. **Read in full.** SKILL.md, references and every script at the pinned commit, plus a pattern scan of the whole repository for network calls, process launches, credential paths, telemetry, obfuscation, destructive commands and prompt-injection phrases. If a repository is too large to read in full, it is not listed.
5. **No remote code at run time.** Nothing that downloads and runs code itself (for example `npx --yes` of an unpinned package, or `curl | sh`). The checker rejects install snippets that pipe a download into a shell or run `npx -y`.
6. **No data leaving the machine.** Skills that upload files or prompts to a third-party service, or send telemetry, are not listed.
7. **Nothing that weakens safety.** No text that tells the agent to ignore the user, hide what it does, skip permission prompts or turn off safety checks, and no broad destructive commands.

Each entry records:

- `summary` and `description`: what it does, in our own words.
- `engines`: from a fixed list (`engine-neutral`, `godot`, `unity`, `unreal`, `bevy`, `threejs`, `phaser`, `pixijs`, `roblox`, `defold`, `love2d`, `pygame`, `ebitengine`, `blender`, `webgl`, `p5js`).
- `format`: `skill`, `pack` (many skills, often with a router) or `mcp-server`.
- `reviewed` (the date checked), `safety` (what we read and found) and `audit`: how many files were read, which scripts it runs and what permissions it needs.
- `maintainer`, `stars`, `last_push` and `licence` for credit and reputation.
- `cards` and `shaders`: the registry entries it relates to, shown on both sides.

`pnpm check` enforces the schema, the pinned install, the pinned URL, the star floor, known cards and shaders, unique ids and the install-snippet rules. Rejected skills are kept under `rejected:` with the reason, so they are not reviewed again by accident; the site and API show them too.

Where no reviewed skill fits a card, the card says so instead of listing something loosely related. Every card also offers itself as a first-party skill (`subreg get <id> --format skill`).
