import { notFound } from "next/navigation";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getTemplate, parseContent } from "@/lib/templates";
import "@/app/globals.css";

// Public render. Reached via middleware rewrite from a subdomain or custom domain.
// Uses the admin client (service role) so RLS doesn't block reads for an anonymous visitor.
export const revalidate = 60;

export default async function PublicSitePage({ params }: { params: Promise<{ siteId: string }> }) {
  const { siteId } = await params;
  const admin = createSupabaseAdminClient();
  const { data } = await admin
    .from("sites")
    .select("template_id, content, published")
    .eq("id", siteId)
    .maybeSingle();

  if (!data || !data.published) notFound();

  const template = getTemplate(data.template_id);
  if (!template) notFound();

  const content = parseContent(data.template_id, data.content);
  const Component = template.Component;
  return <Component content={content as never} />;
}
