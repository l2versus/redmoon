import { validateBriefing } from "../../lib/briefing";

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type");
  if (!contentType?.startsWith("application/json")) {
    return Response.json({ status: "invalid" }, { status: 415 });
  }
  const input: unknown = await request.json().catch(() => null);
  const briefing = validateBriefing(input);
  if (!briefing) return Response.json({ status: "invalid" }, { status: 400 });

  const target = process.env.REDMOON_CRM_WEBHOOK;
  if (!target) return Response.json({ status: "local" });

  try {
    const url = new URL(target);
    if (url.protocol !== "https:") throw new Error("Endpoint do CRM precisa usar HTTPS.");
    const token = process.env.REDMOON_CRM_TOKEN;
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ ...briefing, source: "redmoon-website" }),
      redirect: "error",
      signal: AbortSignal.timeout(7000),
    });
    if (response.ok) return Response.json({ status: "sent" });
  } catch {
    // The caller can keep the briefing and retry without exposing CRM details.
  }
  return Response.json({ status: "unavailable" }, { status: 502 });
}
