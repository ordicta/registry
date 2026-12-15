# Security policy

## Reporting a vulnerability

Please report security problems privately, not in a public issue. The only reporting route is GitHub's private vulnerability reporting on this repository: https://github.com/ordicta/registry/security/advisories/new (or the Security tab, "Report a vulnerability"). There is no email address for security reports, so please do not send them by email, social media or public issues.

Include what you found, how to reproduce it and what you think the impact is. We will acknowledge a report within a few days and tell you when it is fixed. We do not run a bounty programme.

## Scope

In scope: the Worker and API (`apps/api`), the MCP endpoint, the website (`apps/web`), the build and deploy scripts, and the GitHub Actions workflows in this repository.

Out of scope: mistakes in card content (open an ordinary issue for those), volume-based denial of service, and findings that need a stolen token or a modified client.

## How the service is built, briefly

- Reads are public and need no account. Writes (votes, outcome reports, flags, card proposals) need a scoped bearer token. Tokens are stored only as hashes.
- Anonymous and token requests are rate limited per client by a Durable Object.
- Card text is stored and served as data and marked as untrusted. Markdown is sanitised before it is shown, and the site sets a strict content security policy.
- The repository holds no secrets. Deploy credentials live in the hosting provider and in GitHub Actions secrets.
