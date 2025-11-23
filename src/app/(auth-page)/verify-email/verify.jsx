// app/(auth-page)/verify/page.jsx
"use client";

import React, { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import { verifyCode } from "../../lib/verifyCode"
import { useRouter, useSearchParams } from "next/navigation";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp"; // your shadcn-style wrapper
// If your OTP library exports a regexp helper, you can import it instead:
// import { REGEXP_ONLY_DIGITS } from "input-otp";

export default function VerifyPage({
  backgroundImage = "/sunflower-field.jpg",
  mobileImage = "/mobile-sunflower.jpg",
  email,
  password,
  username,
  setVerifyPage

}) {
  const router = useRouter();
  const params = useSearchParams();
  // Optional: prefill email from query param (e.g. /verify?email=...)
  const [code, setCode] = useState(""); // 6-digit OTP
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  

  // handler called by InputOTP. The OTP component should call onChange(value)
  const onOtpChange = useCallback((val) => {
    // ensure only digits stored
    const digits = (val ?? "").toString().replace(/\D/g, "").slice(0, 6);
    setCode(digits);
    // auto-submit when full
    if (digits.length === 6) {
      handleVerify(digits);
    }
  }, []);

  // verify code
  const handleVerify = async (overrideCode) => {
    const otp = overrideCode ?? code;
    setError("");
    setInfo("");
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!otp || otp.length !== 6) {
      setError("Enter the 6-digit verification code.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), code: otp }),
      });
      const payload = await res.json();
      if (!res.ok || !payload?.ok) {
        setError(payload?.error || payload?.message || "Verification failed. Please try again.");
        setLoading(false);
        return;
      }

      // success -> redirect (or update UI)
      setInfo("Verified — redirecting…");
      setTimeout(() => router.push("/dashboard"), 700);
    } catch (err) {
      console.error("verify error", err);
      setError("Network error. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  // resend code
  const handleResend = async () => {
    setError("");
    setInfo("");
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      setError("Enter a valid email to receive a code.");
      return;
    }

    setResending(true);
    try {
      const r = await fetch("/api/resend-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const payload = await r.json();
      if (!r.ok || !payload?.ok) {
        setError(payload?.error || "Could not resend code. Try again later.");
        setResending(false);
        return;
      }
      setInfo("Verification code resent. Check your email (and spam).");
    } catch (err) {
      console.error("resend error", err);
      setError("Network error while resending code.");
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-cover bg-center relative flex items-center justify-center">
      {/* Desktop background */}
      <Image src={backgroundImage} alt="background" fill className="hidden sm:block object-cover" priority={false} />
      {/* Mobile background */}
      <Image src={mobileImage} alt="background mobile" fill className="block sm:hidden object-cover" priority={false} />
      {/* overlay */}
      <div className="absolute inset-0 bg-black/45" aria-hidden />

      {/* Card */}
      <div className="relative z-10 w-full max-w-md mx-4">
        <div className="bg-white/10 backdrop-blur-md border border-white/10 rounded-2xl p-8 shadow-2xl">
          <header className="text-center mb-6">
            <h1 className="text-2xl md:text-3xl font-semibold text-white">Enter verification code</h1>
            <p className="text-sm text-white/80 mt-1">
              We sent a 6-digit code to your email. Enter it below to continue.
            </p>
          </header>

          {/* email input */}
          

          {/* error / info */}
          {error && (
            <div className="mb-4 rounded-md bg-rose-700/90 text-white px-4 py-3">
              <div className="text-sm">{error}</div>
            </div>
          )}
          {info && (
            <div className="mb-4 rounded-md bg-emerald-700/90 text-white px-4 py-3">
              <div className="text-sm">{info}</div>
            </div>
          )}

          {/* OTP input */}
          <div className="flex flex-col items-center gap-4 mb-4">
            <div className="w-full">
              {/* InputOTP usage - ensures numeric input via pattern and inputMode */}
              <InputOTP
                maxLength={6}
                pattern={/^[0-9]*$/}
                inputMode="numeric"
                // onChange should be supported by your InputOTP component; adjust name if needed
                onChange={(v) => onOtpChange(v)}
                className="w-full"
              >
                <InputOTPGroup>
                  <div className="grid grid-cols-6 gap-2">
                    <InputOTPSlot index={0} inputMode="numeric" />
                    <InputOTPSlot index={1} inputMode="numeric" />
                    <InputOTPSlot index={2} inputMode="numeric" />
                    <InputOTPSlot index={3} inputMode="numeric" />
                    <InputOTPSlot index={4} inputMode="numeric" />
                    <InputOTPSlot index={5} inputMode="numeric" />
                  </div>
                </InputOTPGroup>
              </InputOTP>

              {/* fallback note: if your InputOTP does not call onChange, consider reading slots or wiring value prop */}
            </div>

            <div className="w-full">
              <button
                type="button"
                onClick={() => verifyCode(code)}
                disabled={loading || code.length !== 6}
                className="w-full rounded-full bg-black text-white py-3 font-semibold shadow hover:bg-yellow-500 transition disabled:opacity-60 disabled:cursor-not-allowed"
                aria-label="Verify code"
              >
                {loading ? "Verifying…" : "Verify"}
              </button>
            </div>

            <div className="w-full flex items-center justify-between text-sm text-white/80 mt-1">
              <button
                type="button"
                // onClick={handleResend}
                disabled={resending}
                className="underline text-white/90 disabled:opacity-60"
                aria-label="Resend code"
              >
                {resending ? "Resending…" : "Resend code"}
              </button>

              <button
                type="button"
                onClick={() => {
                  // go back to login
                  router.push("/login");
                }}
                className="text-white/80"
              >
                Use another sign-in method
              </button>
            </div>
          </div>

          <p className="text-center text-xs text-white/60 mt-2">
            Didn’t receive an email? Check your spam folder, or request a new code.
          </p>
        </div>
      </div>
    </div>
  );
}
