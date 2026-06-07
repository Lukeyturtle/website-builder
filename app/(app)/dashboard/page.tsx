import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { createSupabaseServerClient, getCurrentUser } from "@/lib/supabase/server";
import { getTemplate } from "@/lib/templates";
import { rootDomain } from "@/lib/utils";
import type { SiteRow } from "@/lib/supabase/types";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  const supabase = await createSupabaseServerClient();
  const { data: sites } = await supabase
    .from("sites")
    .select("*")
    .eq("owner_id", user!.id)
    .order("created_at", { ascending: false });

  const rows = (sites ?? []) as SiteRow[];

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Your sites</h1>
          <p className="mt-1 text-sm text-[var(--color-muted-foreground)]">
            {rows.length === 0
              ? "You don't have any sites yet."
              : `${rows.length} site${rows.length === 1 ? "" : "s"}.`}
          </p>
        </div>
        <Button asChild>
          <Link href="/sites/new">New site</Link>
        </Button>
      </div>

      {rows.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-start gap-4 p-8">
            <p className="text-sm text-[var(--color-muted-foreground)]">
              Pick a template, edit a few fields, and you&apos;ll have a published portfolio in a
              few minutes.
            </p>
            <Button asChild>
              <Link href="/sites/new">Create your first site</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((site) => {
            const template = getTemplate(site.template_id);
            const url = site.custom_domain && site.custom_domain_verified
              ? `https://${site.custom_domain}`
              : `https://${site.subdomain}.${rootDomain()}`;
            return (
              <li key={site.id}>
                <Card className="overflow-hidden">
                  <Link href={`/sites/${site.id}/edit`} className="block">
                    <div className="relative aspect-[4/3] w-full bg-[var(--color-muted)]">
                      {template?.thumbnail ? (
                        <Image
                          src={template.thumbnail}
                          alt={template.name}
                          fill
                          className="object-cover"
                          sizes="(max-width: 768px) 100vw, 400px"
                        />
                      ) : null}
                    </div>
                  </Link>
                  <CardContent className="flex flex-col gap-2 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="truncate font-medium">{site.name}</div>
                        <div className="truncate text-xs text-[var(--color-muted-foreground)]">
                          {site.subdomain}.{rootDomain()}
                        </div>
                      </div>
                      <span
                        className={
                          "inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-xs font-medium " +
                          (site.published
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-neutral-100 text-neutral-600")
                        }
                      >
                        {site.published ? "Published" : "Draft"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 pt-2">
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/sites/${site.id}/edit`}>Edit</Link>
                      </Button>
                      <Button asChild variant="ghost" size="sm">
                        <Link href={`/sites/${site.id}/settings`}>Settings</Link>
                      </Button>
                      {site.published ? (
                        <Button asChild variant="ghost" size="sm">
                          <a href={url} target="_blank" rel="noreferrer">
                            View ↗
                          </a>
                        </Button>
                      ) : null}
                    </div>
                  </CardContent>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
