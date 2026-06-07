"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { deleteSite } from "../../actions";

export function DangerZone({ siteId }: { siteId: string }) {
  const [confirm, setConfirm] = useState("");
  const [pending, startTransition] = useTransition();
  const enabled = confirm.trim().toLowerCase() === "delete";

  return (
    <Card className="border-[var(--color-destructive)]/40">
      <CardHeader>
        <CardTitle className="text-[var(--color-destructive)]">Danger zone</CardTitle>
        <CardDescription>Deleting a site is permanent. The custom domain (if any) is detached from Vercel.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <p className="text-sm">
          Type <span className="font-mono">delete</span> to confirm.
        </p>
        <div className="flex items-center gap-3">
          <Input
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="delete"
            className="max-w-xs"
          />
          <Button
            variant="destructive"
            disabled={!enabled || pending}
            onClick={() =>
              startTransition(async () => {
                const result = await deleteSite(siteId);
                if (result && "error" in result) toast.error(result.error);
              })
            }
          >
            {pending ? "Deleting…" : "Delete site"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
