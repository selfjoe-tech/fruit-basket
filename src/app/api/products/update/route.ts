// app/api/products/update/route.ts
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/app/lib/supabaseAdmin";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { id, name, description, price, category, image_url, weight, status } = body;

    if (!id) {
      return NextResponse.json({ success: false, error: "Missing id" }, { status: 400 });
    }

    const updateData: any = {
      ...(name !== undefined && { name }),
      ...(description !== undefined && { description }),
      ...(price !== undefined && { price }),
      ...(category !== undefined && { category }),
      ...(image_url !== undefined && { image_url }), // full publicUrl stored as-is
      ...(weight !== undefined && { weight }),
      ...(status !== undefined && { status }),
    };

    const { data, error } = await supabaseAdmin
      .from("products")
      .update(updateData)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      console.error("update product error:", error);
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, product: data });
  } catch (err) {
    console.error("update product route error:", err);
    return NextResponse.json({ success: false, error: String(err) }, { status: 500 });
  }
}
