// app/api/auth/check/route.ts
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/app/lib/supabaseAdmin";

export async function POST(req: Request) {
  try {
    const { email: rawEmail } = await req.json();
    if (!rawEmail) return NextResponse.json({ error: "Email required" }, { status: 400 });

    const email = rawEmail.trim().toLowerCase();

    const { data, error } = await supabaseAdmin
      .schema("admin_auth")
      .from("auth")
      .select("id, name, role, email, hashedPassword")
      .ilike("email", email)
      .maybeSingle();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    if (!data) {
      return NextResponse.json({ exists: false }, { status: 200 });
    }

    // don't return hashedPassword to client — only whether it exists
    const hasPassword = !!data.hashedPassword;
    return NextResponse.json({
      exists: true,
      hasPassword,
      user: { id: data.id, name: data.name, role: data.role, email: data.email },
    }, { status: 200 });
  } catch (err: any) {
    return NextResponse.json({ error: "No Internet" }, { status: 500 });
  }
}
