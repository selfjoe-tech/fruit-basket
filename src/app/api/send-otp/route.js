// pages/api/send-otp.js  (App Router POST handler)
import axios from "axios";
import bcrypt from "bcryptjs";
import crypto from "crypto";

const INFOBIP_API_KEY = process.env.INFOBIP_API_KEY;
const INFOBIP_SENDER = process.env.INFOBIP_SENDER || "InfoSMS";
const OTP_TTL = Number(process.env.OTP_TTL_SECONDS || 300);
const OTP_LENGTH = Number(process.env.OTP_LENGTH || 6);

const otpStore = global.__OTP_STORE__ || new Map();
global.__OTP_STORE__ = otpStore;

// also keep sendRateMap global for consistency
const sendRateMap = global.__SEND_RATE_MAP__ || new Map();
global.__SEND_RATE_MAP__ = sendRateMap;

function genOtp(length = 6) {
  const max = 10 ** length;
  const num = crypto.randomInt(0, max);
  return String(num).padStart(length, "0");
}

export async function POST(req) {
  try {
    const body = await req.json();
    const phone = body?.phone;

    if (!phone) {
      return new Response(JSON.stringify({ error: "phone is required (E.164 recommended)" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    // rate limiting
    const HOUR_MS = 60 * 60 * 1000;
    const now = Date.now();
    const r = sendRateMap.get(phone) || { count: 0, firstRequestTs: now };
    if (now - r.firstRequestTs > HOUR_MS) {
      r.count = 0;
      r.firstRequestTs = now;
    }
    r.count += 1;
    sendRateMap.set(phone, r);
    if (r.count > 5) {
      return new Response(JSON.stringify({ error: "Too many OTP requests for this phone. Try again later." }), {
        status: 429,
        headers: { "Content-Type": "application/json" },
      });
    }

    // generate + store OTP
    const otp = genOtp(OTP_LENGTH);
    const hash = await bcrypt.hash(otp, 10);
    const expiresAt = Date.now() + OTP_TTL * 1000;
    otpStore.set(phone, { hash, expiresAt, attempts: 0 });

    const payload = {
      messages: [
        {
          from: INFOBIP_SENDER,
          destinations: [{ to: phone }],
          text: `THE FRUIT BASKET. Your verification code is ${otp}. It will expire in ${Math.floor(OTP_TTL / 60)} minutes.`,
        },
      ],
    };

    const response = await axios.post(`https://api.infobip.com/sms/2/text/advanced`, payload, {
      headers: {
        Authorization: INFOBIP_API_KEY && INFOBIP_API_KEY.startsWith("App ")
          ? INFOBIP_API_KEY
          : `App ${INFOBIP_API_KEY}`,
        "Content-Type": "application/json",
      },
      timeout: 10000,
    });

    console.log("OTP SENT to", phone);

    return new Response(
      JSON.stringify({ ok: true, message: "OTP sent (if the phone is reachable).", sendResponse: response.data }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (err) {
    console.error("send-otp error:", err?.response?.data ?? err?.message ?? err);

    // Remove stored OTP on failure
    try {
      const body = await req.json().catch(() => ({}));
      if (body?.phone) otpStore.delete(body.phone);
    } catch (_) {}

    return new Response(
      JSON.stringify({ error: "Failed to send OTP", details: err?.response?.data ?? err?.message ?? String(err) }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
