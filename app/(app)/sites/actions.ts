"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createSupabaseServerClient, getCurrentUser } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getTemplate } from "@/lib/templates";
import { isValidSubdomain } from "@/lib/utils";
import { addDomain, getDomainConfig, removeDomain } from "@/lib/vercel";

type Result<T = unknown> = { ok: true; data?: T } | { ok: false; error: string };

const createInput = z.object({
  name: z.string().min(1).max(80),
  subdomain: z.string(),
  template_id: z.string(),
});

export async function createSite(formData: FormData): Promise<Result<{ id: string }>> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Not authenticated" };

  const parsed = createInput.safeParse({
    name: formData.get("name"),
    subdomain: String(formData.get("subdomain") ?? "").toLowerCase(),
    template_id: formData.get("template_id"),
  });
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };

  const { name, subdomain, template_id } = parsed.data;
  if (!isValidSubdomain(subdomain)) {
    return { ok: false, error: "Subdomain must be 1–32 chars, lowercase letters/numbers/hyphens, and not reserved." };
  }
  const template = getTemplate(template_id);
  if (!template) return { ok: false, error: "Unknown template" };

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("sites")
    .insert({
      owner_id: user.id,
      name,
      subdomain,
      template_id,
      content: template.defaultContent as Record<string, unknown>,
    })
    .select("id")
    .single();

  if (error) {
    if (error.code === "23505") return { ok: false, error: "That subdomain is already taken." };
    return { ok: false, error: error.message };
  }

  revalidatePath("/dashboard");
  return { ok: true, data: { id: data.id } };
}

export async function updateContent(siteId: string, content: unknown): Promise<Result> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Not authenticated" };

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("sites")
    .update({ content: content as Record<string, unknown> })
    .eq("id", siteId)
    .eq("owner_id", user.id);
  if (error) return { ok: false, error: error.message };

  revalidateTag(`site:${siteId}`);
  return { ok: true };
}

export async function setPublished(siteId: string, published: boolean): Promise<Result> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Not authenticated" };
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("sites")
    .update({ published })
    .eq("id", siteId)
    .eq("owner_id", user.id);
  if (error) return { ok: false, error: error.message };
  revalidateTag(`site:${siteId}`);
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function deleteSite(siteId: string): Promise<Result> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Not authenticated" };
  const supabase = await createSupabaseServerClient();
  // Look up custom_domain to detach from Vercel before deleting the row.
  const { data: site } = await supabase
    .from("sites")
    .select("custom_domain")
    .eq("id", siteId)
    .eq("owner_id", user.id)
    .single();
  if (site?.custom_domain) {
    await removeDomain(site.custom_domain).catch(() => undefined);
  }
  const { error } = await supabase.from("sites").delete().eq("id", siteId).eq("owner_id", user.id);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/dashboard");
  redirect("/dashboard");
}

const domainSchema = z
  .string()
  .min(3)
  .max(253)
  .regex(/^[a-z0-9.-]+\.[a-z]{2,}$/i, "Enter a valid domain (e.g. example.com)");

export async function attachCustomDomain(siteId: string, domain: string): Promise<Result> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Not authenticated" };

  const parsed = domainSchema.safeParse(domain.trim().toLowerCase());
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid domain" };
  const value = parsed.data;

  const supabase = await createSupabaseServerClient();
  // Ensure the site belongs to the user
  const { data: site, error: lookupError } = await supabase
    .from("sites")
    .select("id, custom_domain")
    .eq("id", siteId)
    .eq("owner_id", user.id)
    .single();
  if (lookupError || !site) return { ok: false, error: "Site not found" };

  // Detach old custom domain (if any) from Vercel first
  if (site.custom_domain && site.custom_domain !== value) {
    await removeDomain(site.custom_domain).catch(() => undefined);
  }

  const result = await addDomain(value);
  if (!result.ok) return { ok: false, error: result.error };

  const { error } = await supabase
    .from("sites")
    .update({ custom_domain: value, custom_domain_verified: false })
    .eq("id", siteId)
    .eq("owner_id", user.id);
  if (error) return { ok: false, error: error.message };

  revalidatePath(`/sites/${siteId}/settings`);
  return { ok: true };
}

export async function verifyCustomDomain(siteId: string): Promise<Result<{ verified: boolean }>> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Not authenticated" };
  const supabase = await createSupabaseServerClient();
  const { data: site } = await supabase
    .from("sites")
    .select("custom_domain")
    .eq("id", siteId)
    .eq("owner_id", user.id)
    .single();
  if (!site?.custom_domain) return { ok: false, error: "No custom domain attached" };

  const config = await getDomainConfig(site.custom_domain);
  const verified = config.configured;
  if (verified) {
    await supabase
      .from("sites")
      .update({ custom_domain_verified: true })
      .eq("id", siteId)
      .eq("owner_id", user.id);
  }
  revalidatePath(`/sites/${siteId}/settings`);
  return { ok: true, data: { verified } };
}

export async function detachCustomDomain(siteId: string): Promise<Result> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Not authenticated" };
  const supabase = await createSupabaseServerClient();
  const { data: site } = await supabase
    .from("sites")
    .select("custom_domain")
    .eq("id", siteId)
    .eq("owner_id", user.id)
    .single();
  if (site?.custom_domain) {
    await removeDomain(site.custom_domain).catch(() => undefined);
  }
  const { error } = await supabase
    .from("sites")
    .update({ custom_domain: null, custom_domain_verified: false })
    .eq("id", siteId)
    .eq("owner_id", user.id);
  if (error) return { ok: false, error: error.message };
  revalidatePath(`/sites/${siteId}/settings`);
  return { ok: true };
}

// Internal helper: admin client bypasses RLS for host -> site lookup on the public render path.
export async function getPublishedSiteByHost(host: string) {
  const admin = createSupabaseAdminClient();
  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? "localhost:3000";
  const baseHost = rootDomain.split(":")[0];

  let query = admin.from("sites").select("*").eq("published", true).limit(1);

  if (host === baseHost || host === `www.${baseHost}`) {
    return null;
  }

  if (host.endsWith(`.${baseHost}`)) {
    const subdomain = host.slice(0, host.length - baseHost.length - 1);
    query = query.eq("subdomain", subdomain);
  } else {
    query = query.eq("custom_domain", host).eq("custom_domain_verified", true);
  }

  const { data } = await query.maybeSingle();
  return data;
}
