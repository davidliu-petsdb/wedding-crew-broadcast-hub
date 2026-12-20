export type Role = "admin" | "crew" | "blocked";

function parseEmailList(value: string | undefined): Set<string> {
  return new Set(
    (value ?? "")
      .split(",")
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean),
  );
}

export function normalizeEmail(email: string | null | undefined): string {
  return (email ?? "").trim().toLowerCase();
}

export function getAdminEmails(): Set<string> {
  return parseEmailList(process.env.ADMIN_EMAILS);
}

export function getCrewEmails(): Set<string> {
  return parseEmailList(process.env.CREW_EMAILS);
}

export function resolveRole(email: string | null | undefined): Role {
  const normalized = normalizeEmail(email);
  if (!normalized) return "blocked";
  if (getAdminEmails().has(normalized)) return "admin";
  if (getCrewEmails().has(normalized)) return "crew";
  return "blocked";
}

export function isAllowed(email: string | null | undefined): boolean {
  return resolveRole(email) !== "blocked";
}

export function isAdmin(email: string | null | undefined): boolean {
  return resolveRole(email) === "admin";
}

export function isDevAuthBypassEnabled(): boolean {
  return (
    process.env.NODE_ENV !== "production" &&
    process.env.DEV_AUTH_BYPASS === "true"
  );
}
