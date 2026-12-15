// List cursors for GET /v1/cards.
export class BadCursor extends Error { readonly status = 400; readonly code = "E_BAD_CURSOR"; }

/** Turns a list cursor back into an offset. A cursor is base64 of a whole number; anything else is rejected. */
export function cursorOffset(cursor?: string) {
  if (!cursor) return 0;
  let text = "";
  try { text = atob(cursor); } catch { throw new BadCursor("cursor is not valid; use the next_cursor from a previous response"); }
  if (!/^\d{1,7}$/.test(text)) throw new BadCursor("cursor is not valid; use the next_cursor from a previous response");
  return Number(text);
}
