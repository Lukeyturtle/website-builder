"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { attachCustomDomain, detachCustomDomain, verifyCustomDomain } from "../../actions";

export function CustomDomainCard({
  siteId,
  domain,
  verified,
}: {
  siteId: string;
  domain: string | null;
  verified: boolean;
}) {
  const [input, setInput] = useState("");
  const [pending, startTransition] = useTransition();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Custom domain</CardTitle>
        <CardDescription>
          Point your own domain at this site. Supports automatic SSL via Vercel.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {domain ? (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="font-mono text-sm">{domain}</div>
                <div className="text-xs text-[var(--color-muted-foreground)]">
                  {verified ? "Verified · serving" : "Pending DNS verification"}
                </div>
              </div>
              <span
                className={
                  "rounded-full px-2 py-0.5 text-xs font-medium " +
                  (verified
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-amber-100 text-amber-700")
                }
              >
                {verified ? "Verified" : "Pending"}
              </span>
            </div>

            {!verified ? (
              <div className="rounded-md border border-[var(--color-border)] bg-[var(--color-muted)]/40 p-4 text-sm">
                <p>
                  Add this DNS record at your registrar, then click <b>Check status</b>:
                </p>
                <pre className="mt-2 overflow-x-auto rounded bg-[var(--color-card)] p-3 text-xs">
{`Type:  CNAME
Name:  ${domain.split(".").length > 2 ? domain.split(".")[0] : "@"}
Value: cname.vercel-dns.com`}
                </pre>
              </div>
            ) : null}

            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={pending}
                onClick={() =>
                  startTransition(async () => {
                    const result = await verifyCustomDomain(siteId);
                    if (!result.ok) {
                      toast.error(result.error);
                      return;
                    }
                    toast[result.data?.verified ? "success" : "message"](
                      result.data?.verified ? "Verified — your site is live." : "Not verified yet.",
                    );
                  })
                }
              >
                Check status
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={pending}
                onClick={() =>
                  startTransition(async () => {
                    const result = await detachCustomDomain(siteId);
                    if (!result.ok) toast.error(result.error);
                    else toast.success("Domain removed");
                  })
                }
              >
                Remove domain
              </Button>
            </div>
          </div>
        ) : (
          <form
            className="flex items-end gap-3"
            action={() => {
              if (!input) return;
              startTransition(async () => {
                const result = await attachCustomDomain(siteId, input);
                if (!result.ok) {
                  toast.error(result.error);
                  return;
                }
                toast.success("Domain added. Configure DNS and click Check status.");
                setInput("");
              });
            }}
          >
            <div className="flex flex-1 flex-col gap-2">
              <Label htmlFor="domain">Domain</Label>
              <Input
                id="domain"
                value={input}
                onChange={(e) => setInput(e.target.value.toLowerCase())}
                placeholder="yourdomain.com"
                autoCapitalize="off"
                autoCorrect="off"
              />
            </div>
            <Button type="submit" disabled={pending || !input}>
              {pending ? "Adding…" : "Add domain"}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
