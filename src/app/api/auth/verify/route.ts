// app/api/auth/verify/route.ts
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { supabaseAdmin } from "@/app/lib/supabaseAdmin";
import bcrypt from "bcryptjs";
import { signJwt, jwtExpiryTimestamp } from "@/app//lib/jwt";
import { v4 as uuidv4 } from "uuid";

const SALT_ROUNDS = 12;

export async function POST(req: Request) {
  try {
    const { email: rawEmail, password } = await req.json();
    if (!rawEmail || !password) {
      return NextResponse.json({ error: "Email and password required" }, { status: 400 });
    }
    const email = rawEmail.trim().toLowerCase();

    // Query your admin_auth.auth table (keeps your previous approach)
    const { data, error } = await supabaseAdmin
      .schema("admin_auth")
      .from("auth")
      .select("id, name, role, email, hashedPassword")
      .ilike("email", email)
      .maybeSingle();

      

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    if (!data || !data.hashedPassword) return NextResponse.json({ error: "User not found or no password set" }, { status: 401 });

    const match = await bcrypt.compare(password, data.hashedPassword);
    if (!match) return NextResponse.json({ error: "Wrong Password" }, { status: 401 });

    // create session row in DB
    const sessionId = uuidv4();
    const maxAgeSeconds = Number(process.env.JWT_EXP_SECONDS || 3600);
    const expiresAt = new Date(Date.now() + maxAgeSeconds * 1000).toISOString();

    const { error: insertErr } = await supabaseAdmin
      .schema("admin_auth")
      .from("sessions")
      .insert([{ id: sessionId, user_id: data.id, expires_at: expiresAt, revoked: false }]);

    if (insertErr) {
      console.error("session insert err", insertErr);
      return NextResponse.json({ error: "Failed to create session" }, { status: 500 });
    }

    // sign JWT including sid
    const token = await signJwt({ sub: data.id, email: data.email, role: data.role }, sessionId);
    const maxAge = maxAgeSeconds;

    // get cookie store (await to avoid nextjs sync/dynamic warning)
    const cookieStore = await cookies() as any;

    // set httpOnly session cookie (secure)
    cookieStore.set({
      name: "session",
      value: token,
      httpOnly: true,
      path: "/",
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge,
    });

    // set client-readable expiry cookie
    cookieStore.set({
      name: "session_exp",
      value: String(jwtExpiryTimestamp()),
      httpOnly: false,
      path: "/",
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge,
    });

    // set client-readable admin_id cookie so front-end can use it
    // NOTE: this exposes the admin id to client-side JS (but not session token)
    cookieStore.set({
      name: "admin_id",
      value: String(data.id),
      httpOnly: false,
      path: "/",
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge,
    });

    return NextResponse.json({
      ok: true,
      user: { 
        id: data.id,
        name: data.name,
        email: data.email, 
        path: data.role === "management" ? "home" : "orders",
      },
    }, { status: 200 });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ error: "No Internet" }, { status: 500 });
  }
}
