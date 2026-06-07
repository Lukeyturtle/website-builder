// Thin wrapper over the Vercel Domains API. Used by /api/domains/{add,verify,remove}.
// Docs: https://vercel.com/docs/rest-api/endpoints/projects#add-a-domain-to-a-project

const VERCEL_API = "https://api.vercel.com";

function teamQuery() {
  const team = process.env.VERCEL_TEAM_ID;
  return team ? `?teamId=${team}` : "";
}

function authHeaders() {
  const token = process.env.VERCEL_TOKEN;
  if (!token) throw new Error("VERCEL_TOKEN is not configured");
  return { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
}

function projectId() {
  const id = process.env.VERCEL_PROJECT_ID;
  if (!id) throw new Error("VERCEL_PROJECT_ID is not configured");
  return id;
}

export type VerificationRecord = { type: string; domain: string; value: string };

export type AddDomainResult =
  | { ok: true; verification?: VerificationRecord[] }
  | { ok: false; error: string };

export async function addDomain(domain: string): Promise<AddDomainResult> {
  const res = await fetch(
    `${VERCEL_API}/v10/projects/${projectId()}/domains${teamQuery()}`,
    {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({ name: domain }),
    },
  );
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
    return { ok: false, error: body?.error?.message ?? `Vercel returned ${res.status}` };
  }
  const json = (await res.json()) as { verification?: VerificationRecord[] };
  return { ok: true, verification: json.verification };
}

export async function removeDomain(domain: string) {
  await fetch(
    `${VERCEL_API}/v9/projects/${projectId()}/domains/${encodeURIComponent(domain)}${teamQuery()}`,
    { method: "DELETE", headers: authHeaders() },
  ).catch(() => undefined);
}

export type VerifyResult = {
  configured: boolean;
  misconfigured: boolean;
  raw?: unknown;
};

export async function getDomainConfig(domain: string): Promise<VerifyResult> {
  const res = await fetch(
    `${VERCEL_API}/v6/domains/${encodeURIComponent(domain)}/config${teamQuery()}`,
    { headers: authHeaders() },
  );
  if (!res.ok) return { configured: false, misconfigured: true };
  const json = (await res.json()) as { misconfigured?: boolean };
  return {
    configured: !json.misconfigured,
    misconfigured: !!json.misconfigured,
    raw: json,
  };
}
