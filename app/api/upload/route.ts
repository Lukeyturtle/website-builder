import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml"]);

export async function POST(req: Request) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const form = await req.formData();
  const file = form.get("file");
  const siteId = String(form.get("site_id") ?? "");
  if (!(file instanceof File)) return NextResponse.json({ error: "No file" }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: "File too large" }, { status: 413 });
  if (!ALLOWED.has(file.type)) return NextResponse.json({ error: "Unsupported type" }, { status: 415 });

  // Confirm site ownership (storage RLS allows the user to write to their own folder, but we also
  // record an `assets` row, which requires the site_id be owned by them).
  const { data: site } = await supabase
    .from("sites")
    .select("id")
    .eq("id", siteId)
    .eq("owner_id", user.id)
    .maybeSingle();
  if (!site) return NextResponse.json({ error: "Site not found" }, { status: 404 });

  const ext = file.name.split(".").pop()?.toLowerCase() ?? "bin";
  const path = `${user.id}/${siteId}/${crypto.randomUUID()}.${ext}`;

  const arrayBuf = await file.arrayBuffer();
  const { error: uploadError } = await supabase.storage
    .from("site-assets")
    .upload(path, new Uint8Array(arrayBuf), {
      contentType: file.type,
      cacheControl: "31536000",
      upsert: false,
    });
  if (uploadError) return NextResponse.json({ error: uploadError.message }, { status: 500 });

  await supabase
    .from("assets")
    .insert({ site_id: siteId, storage_path: path, kind: "image" });

  const { data: publicUrl } = supabase.storage.from("site-assets").getPublicUrl(path);
  return NextResponse.json({ url: publicUrl.publicUrl, path });
}
