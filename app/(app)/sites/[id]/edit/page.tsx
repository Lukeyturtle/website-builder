import { notFound } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { createSupabaseServerClient, getCurrentUser } from "@/lib/supabase/server";
import { getTemplate, parseContent } from "@/lib/templates";
import type { SiteRow } from "@/lib/supabase/types";
import { Editor } from "./editor";

export default async function EditSitePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("sites")
    .select("*")
    .eq("id", id)
    .eq("owner_id", user!.id)
    .maybeSingle();

  if (!data) notFound();
  const site = data as SiteRow;
  const template = getTemplate(site.template_id);
  if (!template) notFound();

  const initialContent = parseContent(site.template_id, site.content) ?? template.defaultContent;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">{site.name}</h1>
          <p className="text-xs text-[var(--color-muted-foreground)]">
            {template.name} · {site.published ? "Published" : "Draft"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href={`/sites/${site.id}/settings`}>Settings</Link>
          </Button>
        </div>
      </div>
      <Editor
        siteId={site.id}
        templateId={site.template_id}
        initialContent={initialContent as Record<string, unknown>}
      />
    </div>
  );
}
