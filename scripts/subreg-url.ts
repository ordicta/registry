// The registry address for eval, test and screenshot scripts. There is deliberately no default:
// port 8787 on the maintainer's machine belongs to another app, so a missing SUBREG_URL must stop the script
// before it sends any request.
export function registryUrl(given?: string): string {
  const raw = (given ?? process.env.SUBREG_URL ?? "").trim();
  const hint = "Point it at a local registry on port 8797 or 8799, or the live site.";
  if (!raw) { console.error("SUBREG_URL is not set. " + hint); process.exit(2); }
  let u: URL;
  try { u = new URL(raw); } catch { console.error("SUBREG_URL is not a valid URL: " + raw + ". " + hint); process.exit(2); }
  const port = u.port || (u.protocol === "https:" ? "443" : "80");
  if (port === "8787") { console.error("SUBREG_URL points at port 8787, which is not the registry. " + hint); process.exit(2); }
  return raw.replace(/\/+$/, "");
}
