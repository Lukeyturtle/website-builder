import { notFound } from "next/navigation";
import { createSupabaseServerClient, getCurrentUser } from "@/lib/supabase/server";
import { getTemplate, parseContent } from "@/lib/templates";
import "@/app/globals.css";

// Auth-gated live preview used by the editor's iframe. Always shows the latest content,
// even for unpublished sites.
export default async function PreviewPage({ params }: { params: Promise<{ siteId: string }> }) {
  const { siteId } = await params;
  const user = await getCurrentUser();
  if (!user) notFound();

  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("sites")
    .select("template_id, content, owner_id")
    .eq("id", siteId)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (!data) notFound();
  const template = getTemplate(data.template_id);
  if (!template) notFound();

  const content = parseContent(data.template_id, data.content);
  const Component = template.Component;
  return <Component content={content as never} />;
}
