// app/api/files/upload/route.ts
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/app/lib/supabaseAdmin";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ success: false, error: "No file provided" }, { status: 400 });
    }

    // create a safe filename: timestamp + original name
    const originalName = (file as any).name ?? `upload_${Date.now()}`;
    const fileExt = originalName.includes(".") ? originalName.split(".").pop() : "";
    const filename = `product_images/${Date.now()}_${Math.random().toString(36).slice(2, 8)}${fileExt ? "." + fileExt : ""}`;

    // convert file to ArrayBuffer -> Uint8Array
    const buf = Buffer.from(await file.arrayBuffer());

    const { error: uploadError } = await supabaseAdmin.storage
      .from("images")
      .upload(filename, buf, { contentType: file.type });

    if (uploadError) {
      console.error("upload error", uploadError);
      return NextResponse.json({ success: false, error: uploadError.message }, { status: 500 });
    }

    // Make public url (CDN) — uses getPublicUrl
    const { data: publicData } = supabaseAdmin.storage.from("images").getPublicUrl(filename);
    const publicUrl = publicData?.publicUrl ?? null;

    return NextResponse.json({
      success: true,
      filename,
      publicUrl,
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ success: false, error: String(err) }, { status: 500 });
  }
}
