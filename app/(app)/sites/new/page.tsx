import { listTemplates } from "@/lib/templates";
import { NewSiteForm } from "./new-site-form";

export default function NewSitePage() {
  const templates = listTemplates().map((t) => ({
    id: t.id,
    name: t.name,
    description: t.description,
    thumbnail: t.thumbnail,
  }));

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Create a site</h1>
        <p className="mt-1 text-sm text-[var(--color-muted-foreground)]">
          Pick a template, give your site a name and a subdomain. You can change everything later.
        </p>
      </div>
      <NewSiteForm templates={templates} />
    </div>
  );
}
