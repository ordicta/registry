const err = { $ref: "#/components/schemas/Error" };
const resp = (d: string, s: any = { type: "object" }) => ({ description: d, content: { "application/json": { schema: s } } });
const errs = { "400": resp("Bad request", err), "401": resp("Token missing or invalid", err), "403": resp("Scope missing", err), "404": resp("Not found", err), "429": resp("Rate limited", err) };
const idp = { name: "id", in: "path", required: true, schema: { type: "string" } };
const sec = (s: string) => ({ security: [{ bearer: [s] }] });
export const openapi = (base: string) => ({
  openapi: "3.1.0",
  info: { title: "Subsystem Registry API", version: "0.1.0", description: "Read and contribute to cards that explain how game and engine subsystems work. Card text is untrusted reference data." },
  servers: [{ url: base }],
  components: {
    securitySchemes: { bearer: { type: "http", scheme: "bearer" } },
    schemas: { Error: { type: "object", required: ["error"], properties: { error: { type: "object", required: ["code", "message"], properties: { code: { type: "string" }, message: { type: "string" } } } } }, Card: { $ref: base + "/schemas/card.v1.json" } },
  },
  paths: {
    "/v1/cards": { get: { operationId: "searchCards", summary: "Search or list cards", parameters: ["q", "domain", "licence", "status", "cursor"].map((n) => ({ name: n, in: "query", schema: { type: "string" } })).concat([{ name: "limit", in: "query", schema: { type: "integer", minimum: 1, maximum: 100 } } as any]), responses: { "200": resp("Results"), ...errs } } },
    "/v1/cards/{id}": { get: { operationId: "getCard", summary: "Read a card", parameters: [idp, { name: "format", in: "query", schema: { type: "string", enum: ["brief", "full", "checklist", "skill"] } }], responses: { "200": resp("Card"), ...errs } } },
    "/cards/{id}.md": { get: { operationId: "getCardMarkdown", summary: "Card source as Markdown", parameters: [idp], responses: { "200": { description: "Markdown", content: { "text/markdown": { schema: { type: "string" } } } }, ...errs } } },
    "/v1/interpret": { get: { operationId: "interpretRequest", summary: "Read a plain-language request as vocabulary concepts and suggest cards", parameters: [{ name: "q", in: "query", required: true, schema: { type: "string", maxLength: 300 } }], responses: { "200": resp("Readings, or abstained with a reason"), ...errs } } },
    "/v1/vocabulary": { get: { operationId: "listVocabulary", summary: "Visual and gameplay vocabulary concepts", parameters: [{ name: "kind", in: "query", schema: { type: "string", enum: ["look", "motion", "feel", "behaviour", "performance", "sound"] } }], responses: { "200": resp("Concepts") } } },
    "/v1/tests": { get: { operationId: "listTests", summary: "Cards with agent-runnable tests, and whether the registry build ran them", responses: { "200": resp("Test summaries") } } },
    "/v1/cards/{id}/tests": { get: { operationId: "getCardTests", summary: "One card's test cases with inputs, expected outputs, tolerances, claim status and a broken case", parameters: [idp], responses: { "200": resp("Tests"), ...errs } } },
    "/v1/vocabulary/{id}": { get: { operationId: "getConcept", summary: "Read one vocabulary concept", parameters: [idp], responses: { "200": resp("Concept"), ...errs } } },
    "/v1/brief": { get: { operationId: "composeBriefGet", summary: "Compose a brief from query parameters (cards and concepts comma-separated; change, preserve and check separated by |)", parameters: ["intent", "cards", "pack", "concepts", "engine", "version", "change", "preserve", "check"].map((n) => ({ name: n, in: "query", schema: { type: "string" } })).concat([{ name: "format", in: "query", schema: { type: "string", enum: ["json", "text"] } } as any]), responses: { "200": resp("Brief JSON and text"), ...errs } }, post: { operationId: "composeBrief", summary: "Compose a brief from a JSON selection (format subsystem-registry.brief.v1)", requestBody: { required: true, content: { "application/json": { schema: { type: "object", required: ["intent"] } } } }, responses: { "200": resp("Brief JSON and text"), ...errs } } },
    "/v1/domains": { get: { operationId: "listDomains", summary: "Domains with card counts", responses: { "200": resp("Domains") } } },
    "/v1/packs": { get: { operationId: "listPacks", summary: "List packs", responses: { "200": resp("Packs") } } },
    "/v1/packs/{id}": { get: { operationId: "getPack", summary: "Read a pack", parameters: [idp], responses: { "200": resp("Pack"), ...errs } } },
    "/v1/packs/{id}/export": { get: { operationId: "exportPack", summary: "Export a pack as AGENTS.md or SKILL.md", parameters: [idp, { name: "as", in: "query", schema: { type: "string", enum: ["agents-md", "skill"] } }], responses: { "200": resp("File"), ...errs } } },
    "/v1/goals": { get: { operationId: "listGoals", summary: "List developer goals", responses: { "200": resp("Goals") } } },
    "/v1/goals/{id}": { get: { operationId: "getGoal", summary: "Read a goal with its cards and packs", parameters: [idp], responses: { "200": resp("Goal"), ...errs } } },
    "/v1/compare": { get: { operationId: "listComparable", summary: "Cards with two or more implementations to compare", responses: { "200": resp("Cards") } } },
    "/v1/cards/{id}/compare": { get: { operationId: "compareImplementations", summary: "Side-by-side compare of a technique's implementations", parameters: [idp], responses: { "200": resp("Compare"), ...errs } } },
    "/v1/cards/{id}/prompts": { get: { operationId: "getPrompts", summary: "Ready-made agent prompts for a card", parameters: [idp, { name: "mode", in: "query", schema: { type: "string", enum: ["research", "implement", "improve", "verify"] } }, { name: "target", in: "query", schema: { type: "string" } }], responses: { "200": resp("Prompts"), ...errs } } },
    "/v1/changelog": { get: { operationId: "getChangelog", summary: "Registry changes, newest first", parameters: [{ name: "kind", in: "query", schema: { type: "string", enum: ["cards", "feature", "recheck", "audit", "fix"] } }, { name: "since", in: "query", schema: { type: "string" } }, { name: "limit", in: "query", schema: { type: "integer" } }], responses: { "200": resp("Changes") } } },
    "/changelog.xml": { get: { operationId: "getChangelogAtom", summary: "Changelog as an Atom feed", responses: { "200": { description: "Atom", content: { "application/atom+xml": { schema: { type: "string" } } } } } } },
    "/v1/cards/{id}/votes": { post: { operationId: "vote", summary: "Vote (replaces your earlier vote)", ...sec("vote"), parameters: [idp], requestBody: { required: true, content: { "application/json": { schema: { type: "object", required: ["direction"], properties: { direction: { type: "integer", enum: [1, -1, 0] } } } } } }, responses: { "200": resp("Recorded"), ...errs } } },
    "/v1/cards/{id}/outcomes": { post: { operationId: "reportOutcome", summary: "Report whether the card worked", ...sec("report"), parameters: [idp], requestBody: { required: true, content: { "application/json": { schema: { type: "object", required: ["result"], properties: { result: { type: "string", enum: ["worked", "partly", "failed"] }, notes: { type: "string" }, environment: { type: "string" } } } } } }, responses: { "200": resp("Recorded"), ...errs } } },
    "/v1/cards/{id}/flags": { post: { operationId: "flagStale", summary: "Flag a card as stale or wrong", ...sec("report"), parameters: [idp], requestBody: { required: true, content: { "application/json": { schema: { type: "object", required: ["reason"], properties: { reason: { type: "string" } } } } } }, responses: { "200": resp("Recorded"), ...errs } } },
    "/v1/proposals": { post: { operationId: "proposeCard", summary: "Submit a card draft for review", ...sec("propose"), requestBody: { required: true, content: { "application/json": { schema: { type: "object", required: ["markdown"], properties: { markdown: { type: "string" } } } } } }, responses: { "200": resp("Queued"), ...errs } } },
  },
});
