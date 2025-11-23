// app/api/files/delete-by-url/route.ts
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/app/lib/supabaseAdmin";
import { extractObjectPathFromPublicUrl } from "@/app/lib//actions/dashboard-info/storage-utils";

export async function POST(req: Request) {
  try {
    const { publicUrl } = await req.json();

    if (!publicUrl) {
      return NextResponse.json({ success: false, error: "Missing publicUrl" }, { status: 400 });
    }

    const objectPath = extractObjectPathFromPublicUrl(publicUrl);
    if (!objectPath) {
      return NextResponse.json({ success: false, error: "Could not extract object path from URL" }, { status: 400 });
    }

    const { error } = await supabaseAdmin.storage.from("images").remove([objectPath]);

    if (error) {
      console.error("delete-by-url storage error:", error);
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, path: objectPath });
  } catch (err) {
    console.error("delete-by-url route error:", err);
    return NextResponse.json({ success: false, error: String(err) }, { status: 500 });
  }
}
