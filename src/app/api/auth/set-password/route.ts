// app/api/auth/set-password/route.ts
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/app/lib/supabaseAdmin";
import bcrypt from "bcryptjs";

const SALT_ROUNDS = 12;

export async function POST(req: Request) {
  try {
    const { email: rawEmail, password } = await req.json();

    if (!rawEmail || !password) return NextResponse.json({ error: "Email and password required" }, { status: 400 });

    const email = rawEmail.trim().toLowerCase();

    // Hash password server-side
    const hashed = await bcrypt.hash(password, SALT_ROUNDS);

    // Update row where email matches (case-insensitive)
    const { error } = await supabaseAdmin
      .schema("admin_auth")
      .from("auth")
      .update({ hashedPassword: hashed })
      .ilike("email", email);


    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    // Optionally return user info (without hash)
    return NextResponse.json({ ok: true, message: "Password set" }, { status: 200 });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Server error" }, { status: 500 });
  }
}
