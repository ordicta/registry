// A design board with locks: the person pins cards, concepts, values and notes, and marks each one locked (keep
// exactly as it is) or open (free to change). The board travels inside a brief; locked items become things to keep
// and checks, and a handoff lists them as locked decisions. Pure functions shared by the API, MCP, CLI and website.
import { z } from "zod";

export const BOARD_FORMAT = "subsystem-registry.board.v1";
const CONTROL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;
const UNSAFE = /<\s*\/?\s*(script|iframe|object|embed|style)\b|javascript:/i;
const text = (max: number) => z.string().max(max).refine((s) => !CONTROL.test(s), "control characters are not allowed").refine((s) => !UNSAFE.test(s), "markup such as <script> is not allowed").transform((s) => s.trim());
export const BoardItem = z.object({
  kind: z.enum(["card", "concept", "value", "note"]),
  ref: z.string().regex(/^[a-z]+\.[a-z0-9]+(?:-[a-z0-9]+)*$/, "ref must be a card or concept id").optional(),
  name: text(120).pipe(z.string().min(1, "every item needs a name")),
  value: z.union([z.number().finite(), text(80)]).optional(), unit: text(40).default(""),
  note: text(300).default(""), locked: z.boolean().default(false),
}).strict().superRefine((x, ctx) => {
  if ((x.kind === "card" || x.kind === "concept") && !x.ref) ctx.addIssue({ code: "custom", path: ["ref"], message: "a " + x.kind + " item needs its id in ref" });
  if (x.kind === "value" && x.value === undefined) ctx.addIssue({ code: "custom", path: ["value"], message: "a value item needs a value" });
});
export const Board = z.object({ format: z.literal(BOARD_FORMAT).default(BOARD_FORMAT), title: text(120).default(""), items: z.array(BoardItem).max(40).default([]) }).strict();
export type Board = z.infer<typeof Board>;
export type BoardItem = z.infer<typeof BoardItem>;

const val = (i: BoardItem) => (i.value === undefined ? "" : String(i.value) + (i.unit ? " " + i.unit : ""));
/** One line per item, as it appears in briefs and handoffs. */
export function boardLine(i: BoardItem) {
  const what = i.kind === "value" ? i.name + ": " + val(i) : i.kind === "note" ? i.name : i.name + (i.ref && i.ref !== i.name ? " (" + i.ref + ")" : "");
  return what + (i.note ? ". " + i.note : "");
}
/** What the board adds to a brief: cards and concepts to include, chosen values, things to keep, things free to change, and checks for locked values. */
export function boardToBrief(b: Board) {
  const locked = b.items.filter((i) => i.locked), open = b.items.filter((i) => !i.locked);
  return {
    cards: [...new Set(b.items.filter((i) => i.kind === "card").map((i) => i.ref!))],
    concepts: [...new Set(b.items.filter((i) => i.kind === "concept").map((i) => i.ref!))],
    values: b.items.filter((i) => i.kind === "value").map((i) => ({ name: i.name, value: i.value!, unit: i.unit, origin: "user-choice" as const, source: "design board, " + (i.locked ? "locked" : "open to change") })),
    preserve: locked.map((i) => (i.kind === "value" ? i.name + " stays at " + val(i) : i.kind === "note" ? i.name : "Keep using " + boardLine(i)) + " (locked on the design board)"),
    change: open.filter((i) => i.kind === "note").map((i) => i.name + (i.note ? ". " + i.note : "") + " (open on the design board)"),
    checks: locked.filter((i) => i.kind === "value").map((i) => i.name + " is still " + val(i) + " after the change"),
    locked: locked.map(boardLine), open: open.map(boardLine),
  };
}
