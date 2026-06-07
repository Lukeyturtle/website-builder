"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { SchemaForm } from "@/components/editor/FormRenderer";
import { Button } from "@/components/ui/button";
import { getTemplate } from "@/lib/templates";
import { updateContent } from "../../actions";

export function Editor({
  siteId,
  templateId,
  initialContent,
}: {
  siteId: string;
  templateId: string;
  initialContent: Record<string, unknown>;
}) {
  const template = useMemo(() => getTemplate(templateId), [templateId]);
  const methods = useForm({
    defaultValues: initialContent,
    resolver: template ? zodResolver(template.schema) : undefined,
    mode: "onChange",
  });

  const [previewVersion, setPreviewVersion] = useState(() => Date.now());
  const [savingState, setSavingState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSavedRef = useRef<string>(JSON.stringify(initialContent));

  useEffect(() => {
    const subscription = methods.watch((value) => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(async () => {
        const serialized = JSON.stringify(value);
        if (serialized === lastSavedRef.current) return;
        setSavingState("saving");
        const result = await updateContent(siteId, value);
        if (!result.ok) {
          setSavingState("error");
          toast.error(result.error);
          return;
        }
        lastSavedRef.current = serialized;
        setSavingState("saved");
        setPreviewVersion(Date.now());
      }, 1200);
    });
    return () => {
      subscription.unsubscribe();
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [methods, siteId]);

  if (!template) return <p>Unknown template</p>;

  return (
    <FormProvider {...methods}>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[420px_1fr]">
        <div className="flex max-h-[calc(100vh-180px)] flex-col gap-4 overflow-y-auto pr-2">
          <SaveIndicator state={savingState} />
          <SchemaForm schema={template.schema as never} siteId={siteId} />
          <div className="pb-12" />
        </div>
        <div className="sticky top-4 h-[calc(100vh-180px)] overflow-hidden rounded-lg border border-[var(--color-border)] bg-white">
          <iframe
            key={previewVersion}
            src={`/preview/${siteId}?v=${previewVersion}`}
            className="h-full w-full"
            title="Live preview"
          />
        </div>
      </div>
    </FormProvider>
  );
}

function SaveIndicator({ state }: { state: "idle" | "saving" | "saved" | "error" }) {
  const label =
    state === "saving"
      ? "Saving…"
      : state === "saved"
      ? "Saved"
      : state === "error"
      ? "Save failed"
      : "Edits autosave";
  const color =
    state === "error"
      ? "text-[var(--color-destructive)]"
      : state === "saving"
      ? "text-[var(--color-muted-foreground)]"
      : "text-[var(--color-muted-foreground)]";
  return (
    <div className="flex items-center justify-between text-xs">
      <span className={color}>{label}</span>
      <Button type="button" variant="ghost" size="sm" disabled>
        ⌘ + S autosaves
      </Button>
    </div>
  );
}
