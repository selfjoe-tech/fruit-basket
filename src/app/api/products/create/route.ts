// app/api/products/create/route.ts
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/app/lib/supabaseAdmin";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    // validate minimal fields (name, price, category etc)
    const { name, description, price, category, image_url, weight, status } = body;

    if (!name) {
      return NextResponse.json({ success: false, error: "Missing product name" }, { status: 400 });
    }

    const insertData: any = {
      name,
      description: description ?? null,
      price: price ?? 0,
      category: category ?? null,
      image_url: image_url ?? null,
      weight: weight ?? null,
      status: status ?? "unpublished",
    };

    const { data, error } = await supabaseAdmin.from("products").insert(insertData).select().single();

    if (error) {
      console.error("create product error", error);
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, product: data });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ success: false, error: String(err) }, { status: 500 });
  }
}
