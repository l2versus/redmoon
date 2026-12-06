export type Briefing = {
  name: string;
  email: string;
  project: string;
};

export function validateBriefing(input: unknown): Briefing | null {
  if (!input || typeof input !== "object") return null;
  const { name, email, project } = input as Record<string, unknown>;
  if (typeof name !== "string" || typeof email !== "string" || typeof project !== "string") return null;
  const briefing = { name: name.trim(), email: email.trim(), project: project.trim() };
  if (
    briefing.name.length < 2 || briefing.name.length > 100 ||
    briefing.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(briefing.email) ||
    briefing.project.length < 10 || briefing.project.length > 2000
  ) return null;
  return briefing;
}
