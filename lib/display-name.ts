import { normalizeEmail } from "@/lib/rbac";

function parseAliases(value: string | undefined): Map<string, string> {
  const map = new Map<string, string>();
  for (const part of (value ?? "").split(",")) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const colon = trimmed.indexOf(":");
    if (colon <= 0) continue;
    const email = normalizeEmail(trimmed.slice(0, colon));
    const alias = trimmed.slice(colon + 1).trim();
    if (email && alias) map.set(email, alias);
  }
  return map;
}

export function displayNameFor(options: {
  email?: string | null;
  name?: string | null;
}): string {
  const email = normalizeEmail(options.email);
  const aliases = parseAliases(process.env.AUTHOR_ALIASES);
  if (email && aliases.has(email)) {
    return aliases.get(email)!;
  }

  const name = (options.name ?? "").trim();
  const lower = name.toLowerCase();

  if (lower === "david liu" || lower === "david") return "新郎";
  if (lower.includes("cherry")) return "Cherry";
  if (name) return name;
  if (email) return email.split("@")[0] ?? email;
  return "兄弟姊妹";
}
