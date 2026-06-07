"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn, rootDomain } from "@/lib/utils";
import { createSite } from "../actions";

type TemplateSummary = { id: string; name: string; description: string; thumbnail: string };

export function NewSiteForm({ templates }: { templates: TemplateSummary[] }) {
  const router = useRouter();
  const [templateId, setTemplateId] = useState(templates[0]?.id ?? "");
  const [name, setName] = useState("");
  const [subdomain, setSubdomain] = useState("");
  const [pending, startTransition] = useTransition();

  return (
    <form
      className="flex flex-col gap-8"
      action={(formData) => {
        if (!templateId) {
          toast.error("Pick a template");
          return;
        }
        formData.set("template_id", templateId);
        startTransition(async () => {
          const result = await createSite(formData);
          if (!result.ok) {
            toast.error(result.error);
            return;
          }
          if (result.data?.id) router.push(`/sites/${result.data.id}/edit`);
        });
      }}
    >
      <div>
        <Label>Template</Label>
        <ul className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {templates.map((t) => (
            <li key={t.id}>
              <button
                type="button"
                onClick={() => setTemplateId(t.id)}
                className={cn(
                  "block w-full overflow-hidden rounded-lg border bg-[var(--color-card)] text-left transition-colors",
                  templateId === t.id
                    ? "border-[var(--color-primary)] ring-2 ring-[var(--color-primary)]"
                    : "border-[var(--color-border)] hover:border-[var(--color-ring)]",
                )}
              >
                <div className="relative aspect-[4/3] w-full bg-[var(--color-muted)]">
                  <Image
                    src={t.thumbnail}
                    alt={t.name}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                </div>
                <div className="p-4">
                  <div className="font-medium">{t.name}</div>
                  <div className="mt-1 text-xs text-[var(--color-muted-foreground)]">
                    {t.description}
                  </div>
                </div>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="name">Site name</Label>
          <Input
            id="name"
            name="name"
            placeholder="My portfolio"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="subdomain">Subdomain</Label>
          <div className="flex items-stretch overflow-hidden rounded-md border border-[var(--color-input)]">
            <Input
              id="subdomain"
              name="subdomain"
              placeholder="luke"
              value={subdomain}
              onChange={(e) => setSubdomain(e.target.value.toLowerCase())}
              className="flex-1 rounded-none border-0 focus-visible:ring-0"
              required
              autoCapitalize="off"
              autoCorrect="off"
              pattern="[a-z0-9]([a-z0-9-]{0,30}[a-z0-9])?"
              title="Lowercase letters, numbers, and hyphens"
            />
            <div className="flex items-center bg-[var(--color-muted)] px-3 text-sm text-[var(--color-muted-foreground)]">
              .{rootDomain()}
            </div>
          </div>
        </div>
      </div>

      <div>
        <Button type="submit" disabled={pending}>
          {pending ? "Creating…" : "Create site"}
        </Button>
      </div>
    </form>
  );
}
