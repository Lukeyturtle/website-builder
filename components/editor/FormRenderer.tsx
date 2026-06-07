"use client";

import { useFormContext, useFieldArray, Controller, type FieldPath, type FieldValues } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ImageField } from "./ImageField";
import { fieldKind, humanLabel } from "@/lib/schemas";

function unwrap(schema: z.ZodTypeAny): z.ZodTypeAny {
  let s = schema;
  while (s instanceof z.ZodOptional || s instanceof z.ZodNullable || s instanceof z.ZodDefault) {
    s = (s as z.ZodOptional<z.ZodTypeAny>).unwrap();
  }
  return s;
}

function prettyKey(key: string) {
  return key
    .replace(/[_-]/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/^\w/, (c) => c.toUpperCase());
}

export function SchemaForm<S extends z.ZodObject<z.ZodRawShape>>({
  schema,
  siteId,
}: {
  schema: S;
  siteId: string;
}) {
  const shape = schema.shape;
  return (
    <div className="flex flex-col gap-8">
      {Object.entries(shape).map(([key, value]) => (
        <SchemaSection key={key} sectionKey={key} schema={value as z.ZodTypeAny} siteId={siteId} />
      ))}
    </div>
  );
}

function SchemaSection({
  sectionKey,
  schema,
  siteId,
}: {
  sectionKey: string;
  schema: z.ZodTypeAny;
  siteId: string;
}) {
  const inner = unwrap(schema);
  if (inner instanceof z.ZodObject) {
    return (
      <section className="rounded-lg border border-[var(--color-border)] p-5">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--color-muted-foreground)]">
          {prettyKey(sectionKey)}
        </h3>
        <div className="mt-4 flex flex-col gap-4">
          <ObjectFields path={sectionKey} schema={inner} siteId={siteId} />
        </div>
      </section>
    );
  }
  // Top-level primitive — render as a single field
  return (
    <section className="rounded-lg border border-[var(--color-border)] p-5">
      <PrimitiveField path={sectionKey} schema={inner} siteId={siteId} />
    </section>
  );
}

function ObjectFields({
  path,
  schema,
  siteId,
}: {
  path: string;
  schema: z.ZodObject<z.ZodRawShape>;
  siteId: string;
}) {
  return (
    <>
      {Object.entries(schema.shape).map(([key, value]) => {
        const child = unwrap(value as z.ZodTypeAny);
        const subpath = `${path}.${key}`;
        if (child instanceof z.ZodObject) {
          return (
            <div key={subpath} className="rounded-md border border-[var(--color-border)] p-4">
              <div className="text-xs font-medium uppercase tracking-wider text-[var(--color-muted-foreground)]">
                {prettyKey(key)}
              </div>
              <div className="mt-3 flex flex-col gap-3">
                <ObjectFields path={subpath} schema={child} siteId={siteId} />
              </div>
            </div>
          );
        }
        if (child instanceof z.ZodArray) {
          return (
            <ArrayField
              key={subpath}
              path={subpath}
              schema={child}
              siteId={siteId}
              label={humanLabel(child.description, prettyKey(key))}
            />
          );
        }
        return <PrimitiveField key={subpath} path={subpath} schema={child} siteId={siteId} />;
      })}
    </>
  );
}

function PrimitiveField({
  path,
  schema,
  siteId,
}: {
  path: string;
  schema: z.ZodTypeAny;
  siteId: string;
}) {
  const { control, register } = useFormContext();
  const desc = (schema as z.ZodString).description;
  const kind = fieldKind(desc);
  const last = path.split(".").pop() ?? path;
  const label = humanLabel(desc, prettyKey(last));

  if (kind === "image") {
    return (
      <div className="flex flex-col gap-2">
        <Label>{label}</Label>
        <Controller
          control={control}
          name={path as FieldPath<FieldValues>}
          render={({ field }) => (
            <ImageField
              value={(field.value as string) ?? ""}
              onChange={(url) => field.onChange(url)}
              siteId={siteId}
            />
          )}
        />
      </div>
    );
  }

  if (kind === "textarea") {
    return (
      <div className="flex flex-col gap-2">
        <Label htmlFor={path}>{label}</Label>
        <Textarea id={path} rows={4} {...register(path as FieldPath<FieldValues>)} />
      </div>
    );
  }

  if (kind === "url") {
    return (
      <div className="flex flex-col gap-2">
        <Label htmlFor={path}>{label}</Label>
        <Input id={path} type="url" placeholder="https://" {...register(path as FieldPath<FieldValues>)} />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={path}>{label}</Label>
      <Input id={path} {...register(path as FieldPath<FieldValues>)} />
    </div>
  );
}

function ArrayField({
  path,
  schema,
  siteId,
  label,
}: {
  path: string;
  schema: z.ZodArray<z.ZodTypeAny>;
  siteId: string;
  label: string;
}) {
  const { control } = useFormContext();
  const { fields, append, remove, move } = useFieldArray({
    control,
    name: path as FieldPath<FieldValues>,
  });
  const item = unwrap(schema.element);

  function defaultItem(): unknown {
    if (item instanceof z.ZodObject) {
      const out: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(item.shape)) {
        const u = unwrap(v as z.ZodTypeAny);
        if (u instanceof z.ZodArray) out[k] = [];
        else if (u instanceof z.ZodObject) out[k] = {};
        else out[k] = "";
      }
      return out;
    }
    return "";
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <Label>{label}</Label>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => append(defaultItem() as never)}
        >
          + Add
        </Button>
      </div>
      <ul className="flex flex-col gap-3">
        {fields.map((f, i) => (
          <li
            key={f.id}
            className="rounded-md border border-[var(--color-border)] bg-[var(--color-muted)]/40 p-4"
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wider text-[var(--color-muted-foreground)]">
                {label} #{i + 1}
              </span>
              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={i === 0}
                  onClick={() => move(i, i - 1)}
                >
                  ↑
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={i === fields.length - 1}
                  onClick={() => move(i, i + 1)}
                >
                  ↓
                </Button>
                <Button type="button" variant="ghost" size="sm" onClick={() => remove(i)}>
                  Remove
                </Button>
              </div>
            </div>
            {item instanceof z.ZodObject ? (
              <div className="flex flex-col gap-3">
                <ObjectFields path={`${path}.${i}`} schema={item} siteId={siteId} />
              </div>
            ) : (
              <PrimitiveField path={`${path}.${i}`} schema={item} siteId={siteId} />
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
