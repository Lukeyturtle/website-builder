"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { setPublished } from "../../actions";

export function PublishToggle({ siteId, published }: { siteId: string; published: boolean }) {
  const [value, setValue] = useState(published);
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex items-center gap-3">
      <Switch
        checked={value}
        disabled={pending}
        onCheckedChange={(next) => {
          const prev = value;
          setValue(next);
          startTransition(async () => {
            const result = await setPublished(siteId, next);
            if (!result.ok) {
              setValue(prev);
              toast.error(result.error);
            } else {
              toast.success(next ? "Site published" : "Site unpublished");
            }
          });
        }}
      />
      <span className="text-sm">{value ? "Published" : "Draft"}</span>
    </div>
  );
}
