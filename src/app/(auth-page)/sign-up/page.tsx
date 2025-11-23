"use client";

import React, { useCallback, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { redirect } from "next/navigation";
import { ProfileDetails } from "@/app/(auth-page)/profile/ProfileDetails";
import { useStore } from "@/app/lib/ZustandManager"; // adjust path if needed


// shadcn wrapper (adjust path if needed)

/**
 * Phone-first auth flow (UI unchanged).
 *
 * Logic changes to fit our server routes:
 *  - POST /api/send-otp       -> expects { phone: "2783..." } (E.164-like, no plus) - returns { ok: true, ... }
 *  - POST /api/verify-otp     -> expects { phone: "2783...", otp: "123456" } - returns { ok: true, exists?: boolean, ... }
 *
 * NOTE: Default country code is 27 (South Africa). Change DEFAULT_COUNTRY_CODE if needed.
 */

export default function PhoneAuthPage({
  backgroundImage = "/sunflower-field.jpg",
  mobileImage = "/mobile-sunflower.jpg",
}) {
  const router = useRouter();

  // UI state

  
  const [step, setStep] = useState("phone"); // 'phone' | 'verify' | 'register'
  const [phoneRaw, setPhoneRaw] = useState(""); // digits only
  const [formattedPhone, setFormattedPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [refinedPhone, setRefinedPhone] = useState("")

  // OTP / registration state
  const [otp, setOtp] = useState("");
  const [resendLoading, setResendLoading] = useState(false);
  const [nameForRegistration, setNameForRegistration] = useState("");
  const [registerLoading, setRegisterLoading] = useState(false);

  const [number, setNumber] = useState("")
  
  // Default country code for E.164 conversion (no plus). Change if needed.
  const DEFAULT_COUNTRY_CODE = "27";

  const [exists, setExists] = useState(false)

  const [showNameInput, setShowName] = useState(false)

  // Format phone as "067 - 156 - 3046" while typing (UI only)
  const formatPhone = (digits) => {
    const d = digits.slice(0, 10);
    let out = "";
    if (d.length <= 3) out = d;
    else if (d.length <= 6) out = `${d.slice(0, 3)} ${d.slice(3)}`;
    else out = `${d.slice(0, 3)}  ${d.slice(3, 6)} ${d.slice(6, 10)}`;
    return out;
  };

  // Convert provided digits-only phone into API-friendly E.164-like format (no plus)
  // Examples:
  //  - "0671234567" -> "27671234567" (0-prefixed local SA -> 27 + rest)
  //  - "27831234567" -> "27831234567" (already country code)
  //  - "+27831234567" -> "27831234567"
  // If logic needs to support other country codes or input shapes, adapt here.
  const toE164 = (digits) => {
    if (!digits) return "";
    // strip leading plus and non-digits if any slipped in
    let d = digits.replace(/\D/g, "");
    if (d.startsWith("0") && d.length === 10) {
      // local 0XXXXXXXXX -> replace leading 0 with country code
      return DEFAULT_COUNTRY_CODE + d.slice(1);
    }
    // if it already seems to have country code (e.g., 27XXXXXXXXX) return as-is
    if (d.length >= 11) return d;
    // otherwise fallback to prefixing default country code
    return DEFAULT_COUNTRY_CODE + d;
  };

  // handle input change (keep digits only)
  const onPhoneChange = (e) => {
    const raw = e.target.value || "";
    const digits = raw.replace(/\D/g, "");
    setPhoneRaw(digits);
    setFormattedPhone(formatPhone(digits));
  };

  // validate phone length (10 digits local). We still accept other formats but require at least 9-10 digits
  const phoneIsValid = useCallback(() => {
    // Accept at least 9 digits (leniency) or exactly 10 local digits
    return phoneRaw.length >= 9;
  }, [phoneRaw]);

  // send OTP to phone (calls server)
  // client-side: safer sendOtp
const sendOtp = async () => {
  setError("");
  setInfo("");
  if (!phoneIsValid()) {
    setError("Please enter a valid phone number.");
    return;
  }

  const e164Phone = toE164(phoneRaw); // matches server keying
  setRefinedPhone(e164Phone);
  setLoading(true);
  try {
    const res = await fetch("/api/send-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: e164Phone }),
    });

    // read the raw text first (avoids throwing if server returned invalid JSON)
    const text = await res.text();

    let payload = null;
    try {
      payload = text ? JSON.parse(text) : null;
    } catch (parseErr) {
      console.error("Failed to parse /api/send-otp response as JSON. Raw response:", text);
      // If server returns HTML error page or text, show generic message:
      setError("Server returned an unexpected response. Check server logs.");
      setLoading(false);
      return;
    }

    console.log("send-otp response", res.status, payload);

    if (!res.ok) {
      setError(payload?.error || `Server error (${res.status})`);
      setLoading(false);
      return;
    }

    if (!payload?.ok) {
      setError(payload?.error || "Could not send verification code. Try again.");
      setLoading(false);
      return;
    }

    // success
    setInfo("Verification code sent. Check your SMS for the code.");
    setStep("verify");
  } catch (err) {
    console.error("send-otp fetch error", err);
    setError("Network error. Check your internet connection.");
  } finally {
    setLoading(false);
  }
};


  // resend code
  const resendOtp = async () => {
  setError("");
  setInfo("");
  if (!phoneIsValid()) {
    setError("Invalid phone.");
    return;
  }
  const e164Phone = toE164(phoneRaw);
  setResendLoading(true);

  try {
    const res = await fetch("/api/send-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: e164Phone, resend: true }),
    });

    // Read raw text to avoid res.json() throwing on invalid JSON
    const text = await res.text();

    let payload = null;
    try {
      payload = text ? JSON.parse(text) : null;
    } catch (parseErr) {
      console.error("Failed to parse /api/send-otp response as JSON. Raw response:", text);
      // If parsing fails, show a helpful error to the user and bail out
      setError("Server returned an unexpected response. Check server logs.");
      return;
    }

    console.log("resend-otp response", res.status, payload);

    if (!res.ok) {
      setError(payload?.error || `Server error (${res.status})`);
      return;
    }

    if (!payload?.ok) {
      setError(payload?.error || "Could not resend code.");
      return;
    }

    // success
    setInfo("Code resent.");
  } catch (err) {
    console.error("resend-otp error:", err);
    setError("Network error while resending.");
  } finally {
    setResendLoading(false);
  }
};


  // verify OTP
  const verifyOtp = async (enteredCode) => {
  const codeToCheck = enteredCode ?? otp;
  setError("");
  setInfo("");

  if (!phoneIsValid()) {
    setError("Invalid phone.");
    return;
  }
  if (!codeToCheck || codeToCheck.length !== 6) {
    setError("Enter the 6-digit code.");
    return;
  }

  const e164Phone = toE164(phoneRaw);
  setOtpLoading(true);
  try {
    const res = await fetch("/api/verify-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: e164Phone, otp: codeToCheck }),
    });

    // read JSON safely
    const payload = await (async () => {
      const text = await res.text().catch(() => "");
      try {
        return text ? JSON.parse(text) : null;
      } catch {
        return null;
      }
    })();

    console.log("verify-otp response", res.status, payload);

    if (!res.ok) {
      // server returned non-2xx
      setError(payload?.error || `Server error (${res.status})`);
      return;
    }

    if (!payload?.ok) {
      // payload explicitly signals failure
      setError(payload?.error || "Invalid code or expired. Try again.");
      return;
    }
    const store = useStore.getState();
    // success: payload.ok === true
    if (payload.exists) {
      // populate Zustand (use store getters or hook)
      
      if (payload.profile) {
        store.setUser({ name: payload.profile.name ?? null, phone: payload.profile.phoneNumber ?? null });
      }
      if (Array.isArray(payload.cart)) {
        store.setCart(payload.cart);
      }
      // set logged in (ensure store.setLogIn sets boolean true)
      if (typeof store.setLogIn === "function") {
        // call with true if your setter accepts a boolean, or no args if it toggles:
        try { store.setLogIn(true); } catch { store.setLogIn(); }
      } else if (typeof store.setState === "function") {
        store.setState({ isLoggedIn: true });
      }

      // navigate (use router.push on client)
      const nameForQuery = payload.profile?.name ?? "";
      const encoded = encodeURIComponent(nameForQuery);
      // await router.push so you can wait for navigation if needed
      router.push(`/welcome?name=${encoded}`);
      return;
    } else {
      // user doesn't exist -> show registration UI
      setNumber(payload.phoneNumber || e164Phone);
      setInfo("Phone verified. Please enter your full name to finish registration.");
      store.setLogIn()
      setShowName(true)

    }
  } catch (err) {
    console.error("verify-otp error", err);
    setError("Network error while verifying code.");
  } finally {
    setOtpLoading(false);
  }
};

  // register new user by phone after OTP verified
  

  // UI: header / card
  return (
    <div>

      {showNameInput ? (
          <ProfileDetails phone={refinedPhone} />
      ) 
      : 
      (
        <div className="min-h-screen w-full bg-cover bg-center relative flex items-center justify-center">
      <Image src={backgroundImage} alt="background" fill className="hidden sm:block object-cover" priority={false} />
      <Image src={mobileImage} alt="background mobile" fill className="block sm:hidden object-cover" priority={false} />
      <div className="absolute inset-0 bg-black/45" aria-hidden />

      <div className="relative z-10 w-full max-w-md mx-4">
        <div className="bg-white/10 backdrop-blur-md border border-white/10 rounded-2xl p-8 shadow-2xl">
          <header className="text-center mb-6">
            <h1 className="text-2xl md:text-3xl font-semibold text-white">
              {step === "phone" && "Sign in or Sign up"}
              {step === "verify" && "Enter verification code"}
              {step === "register" && "Create your account"}
            </h1>
            <p className="text-sm text-white/80 mt-1">
              {step === "phone" && "Enter your phone number to continue (we'll send a code via SMS)."}
              {step === "verify" && "Enter the 6-digit code you received on SMS."}
              {step === "register" && "Almost done — give us your full name."}
            </p>
          </header>

          {/* global error/info */}
          {error && (
            <div className="mb-4 rounded-md bg-rose-700/90 text-white px-4 py-3">
              <div className="flex items-start justify-between gap-4">
                <div className="text-sm">{error}</div>
                <button aria-label="Dismiss error" className="text-sm underline opacity-90" onClick={() => setError("")}>
                  Dismiss
                </button>
              </div>
            </div>
          )}
          {info && (
            <div className="mb-4 rounded-md bg-emerald-700/90 text-white px-4 py-3">
              <div className="text-sm">{info}</div>
            </div>
          )}

          {/* STEP: phone input */}
          {step === "phone" && (
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                sendOtp();
              }}
            >
              <div>
                <label htmlFor="phone" className="block text-sm text-white/80 mb-2">
                  Phone Number
                </label>

                <input
                  id="phone"
                  inputMode="tel"
                  // Use the formatted view for the user, but still store digits in phoneRaw
                  value={formattedPhone}
                  onChange={onPhoneChange}
                  placeholder="Phone Number"
                  className="w-full px-4 py-3 rounded-lg bg-white/70 placeholder-gray-600 border border-white/20 focus:outline-none focus:ring-2 focus:ring-yellow-400 transition text-gray-900"
                  aria-label="Phone number"
                />

                <div className="mt-2 text-xs text-white/70">Format: 10 digits (e.g. 067 - 156 - 3046)</div>
              </div>

              <div className="flex flex-col items-center justify-center gap-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-full bg-black text-white py-3 font-semibold shadow hover:bg-yellow-500 transition disabled:opacity-60"
                >
                  {loading ? "Sending code…" : "Send verification code"}
                </button>
              </div>
            </form>
          )}

          {/* STEP: verify OTP */}
          {step === "verify" && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-white/80 mb-2">6-digit code</label>

                <InputOTP
                  maxLength={6}
                  pattern={/^[0-9]*$/}
                  inputMode="numeric"
                  onChange={(v) => {
                    // InputOTP is expected to call onChange with the full value
                    const onlyDigits = (v ?? "").toString().replace(/\D/g, "").slice(0, 6);
                    setOtp(onlyDigits);
                    if (onlyDigits.length === 6) {
                      verifyOtp(onlyDigits);
                    }
                  }}
                >
                  <InputOTPGroup>
                    <div className="grid grid-cols-6 gap-2">
                      <InputOTPSlot index={0} inputMode="numeric" className="bg-white text-xl font-bold" />
                      <InputOTPSlot index={1} inputMode="numeric" className="bg-white text-xl font-bold"/>
                      <InputOTPSlot index={2} inputMode="numeric" className="bg-white text-xl font-bold"/>
                      <InputOTPSlot index={3} inputMode="numeric" className="bg-white text-xl font-bold"/>
                      <InputOTPSlot index={4} inputMode="numeric" className="bg-white text-xl font-bold"/>
                      <InputOTPSlot index={5} inputMode="numeric" className="bg-white text-xl font-bold"/>
                    </div>
                  </InputOTPGroup>
                </InputOTP>
              </div>

              <div className="flex flex-col items-center gap-3">
                <button
                  type="button"
                  onClick={() => verifyOtp(otp)}
                  disabled={otpLoading || otp.length !== 6}
                  className="w-full rounded-full bg-black text-white py-3 font-semibold shadow hover:bg-yellow-500 transition disabled:opacity-60"
                >
                  {otpLoading ? "Verifying…" : "Verify code"}
                </button>

                <div className="w-full flex items-center justify-between text-sm text-white/80 mt-1">
                  <button onClick={resendOtp} disabled={resendLoading} className="underline text-white/90 disabled:opacity-60">
                    {resendLoading ? "Resending…" : "Resend code"}
                  </button>

                  <button
                    onClick={() => {
                      // go back to phone step to change number
                      setStep("phone");
                      setOtp("");
                      setInfo("");
                    }}
                    className="text-white/80"
                  >
                    Change phone number
                  </button>
                </div>
              </div>
            </div>
          )}          

          <p className="text-center text-xs text-white/60 mt-6">
            By continuing you agree to our <a href="#" className="underline">Terms of service</a>.
          </p>
        </div>
      </div>
    </div>
    )}
    </div>

      )

    

}
