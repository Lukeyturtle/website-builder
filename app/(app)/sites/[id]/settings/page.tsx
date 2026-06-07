import { notFound } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { createSupabaseServerClient, getCurrentUser } from "@/lib/supabase/server";
import { rootDomain } from "@/lib/utils";
import type { SiteRow } from "@/lib/supabase/types";
import { PublishToggle } from "./publish-toggle";
import { CustomDomainCard } from "./custom-domain-card";
import { DangerZone } from "./danger-zone";

export default async function SiteSettingsPage({ params }: { params: Promise<{ id: string }> }) {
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

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">{site.name} · Settings</h1>
          <p className="text-xs text-[var(--color-muted-foreground)]">
            {site.subdomain}.{rootDomain()}
          </p>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link href={`/sites/${site.id}/edit`}>Back to editor</Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Publishing</CardTitle>
          <CardDescription>
            Toggle whether your site is live at{" "}
            <span className="font-mono text-[var(--color-foreground)]">
              {site.subdomain}.{rootDomain()}
            </span>
            .
          </CardDescription>
        </CardHeader>
        <CardContent>
          <PublishToggle siteId={site.id} published={site.published} />
        </CardContent>
      </Card>

      <CustomDomainCard
        siteId={site.id}
        domain={site.custom_domain}
        verified={site.custom_domain_verified}
      />

      <DangerZone siteId={site.id} />
    </div>
  );
}
