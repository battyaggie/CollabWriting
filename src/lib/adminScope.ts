// Who may manage whom on the administrator page (Vercel version).
//
// Main administrators are the addresses in the environment variable ADMIN_EMAIL (Mark). They see and manage everyone.
// University administrators are teachers a main administrator has promoted (Firestore collection "teacherAdmins").
// They see and manage only teachers whose address ends in their own domain, for example @other-university.ac.at.
// Pure functions only, so they can be tested without Firebase.

/** Free-mail providers: a domain shared by the general public must never define "my university". */
const PUBLIC_DOMAINS = new Set([
  "gmail.com", "googlemail.com", "gmx.at", "gmx.net", "gmx.de", "gmx.com", "web.de", "outlook.com", "hotmail.com",
  "hotmail.de", "live.com", "msn.com", "yahoo.com", "yahoo.de", "icloud.com", "me.com", "mac.com", "aol.com",
  "proton.me", "protonmail.com", "mail.com", "aon.at", "a1.net", "chello.at", "t-online.de", "freenet.de", "bluewin.ch",
]);

export const domainOf = (email: string): string => {
  const e = email.trim().toLowerCase();
  const at = e.lastIndexOf("@");
  return at < 0 ? "" : e.slice(at + 1);
};

export const isPublicDomain = (email: string): boolean => PUBLIC_DOMAINS.has(domainOf(email));

export type Role = "main" | "university" | "none";

/** Main administrators come from ADMIN_EMAIL; university administrators from the stored list. */
export function roleOf(email: string, mainAdmins: string[], universityAdmins: string[]): Role {
  const e = email.trim().toLowerCase();
  if (mainAdmins.includes(e)) return "main";
  if (universityAdmins.includes(e) && !isPublicDomain(e)) return "university";
  return "none";
}

/** May this administrator see and manage (add, remove, send link for) this teacher address? */
export function canManage(adminEmail: string, role: Role, targetEmail: string): boolean {
  if (role === "main") return true;
  if (role !== "university") return false;
  const d = domainOf(adminEmail);
  return d !== "" && !isPublicDomain(adminEmail) && domainOf(targetEmail) === d;
}

/** Only main administrators may promote or demote administrators. Returns an error text, or null if fine. */
export function whyNotPromotable(targetEmail: string, mainAdmins: string[]): string | null {
  const e = targetEmail.trim().toLowerCase();
  if (mainAdmins.includes(e)) return "This address is already a main administrator.";
  if (isPublicDomain(e)) {
    return "An address at a public email provider (gmail.com and similar) cannot be a university administrator, because everybody shares that domain.";
  }
  if (domainOf(e) === "") return "Unknown address.";
  return null;
}
