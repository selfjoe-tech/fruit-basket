// app/api/products/delete/route.ts
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/app/lib/supabaseAdmin";

export async function POST(req: Request) {
  try {
    const { id, filePath } = await req.json();

    if (!id) return NextResponse.json({ success: false, error: "Missing id" }, { status: 400 });

    // delete file from storage first (if provided)
    if (filePath) {
      const { error: storageError } = await supabaseAdmin.storage.from("images").remove([filePath]);
      if (storageError) {
        console.error("storage deletion error", storageError);
        // proceed to delete DB row anyway or choose to abort — here we abort
        return NextResponse.json({ success: false, error: storageError.message }, { status: 500 });
      }
    }

    // delete DB row
    const { data, error } = await supabaseAdmin.from("products").delete().eq("id", id).select().single();

    if (error) {
      console.error("delete product error", error);
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, product: data });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ success: false, error: String(err) }, { status: 500 });
  }
}
