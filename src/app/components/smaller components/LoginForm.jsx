"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/app/lib/supabaseClient"; // <-- adjust path if needed
import { refreshAndCacheProfile } from "@/app/lib/cacheClient"; // <-- optional, adjust path
import { FiEye } from "react-icons/fi";
import { FiEyeOff } from "react-icons/fi";

export const LogInForm = ({ setErrorMessage }) => {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // UI state for contextual CTAs
  const [showNoAccountCTA, setShowNoAccountCTA] = useState(false); // show "Sign up" CTA
  const [showResetPasswordCTA, setShowResetPasswordCTA] = useState(false); // show "Reset password" CTA
  const [resetSent, setResetSent] = useState(false);

  const [passwordVisible, setPasswordVisible] = useState(false)

  const [counter, setCounter] = useState(0)

  const handleEmailLogin = async (e) => {
    setCounter(prev => prev + 1)
    e.preventDefault();
    setErrorMessage("");
    setShowNoAccountCTA(false);
    setShowResetPasswordCTA(false);
    setResetSent(false);

    if (!email || !password) {
      setErrorMessage("Please enter both email and password.");
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      // If an error returned
      if (error) {
        console.warn("Supabase login error", error);

        // classify error message
        const msg = (error?.message || "").toString();
        const isUserNotFound = /user|not found|no account|not registered/i.test(msg);
        const isInvalidCredentials = /invalid|credentials|incorrect password|Invalid login credentials/i.test(msg);

        if (isUserNotFound) {
          setErrorMessage("No account found for that email.");
          setShowNoAccountCTA(true);
        } else if (isInvalidCredentials) {
          setErrorMessage("Incorrect password or Email. Try again or reset your password.");
          setShowResetPasswordCTA(true);
        } else {
          // fallback generic message
          setErrorMessage(error.message || "Sign-in failed. Please try again.");
        }
        setLoading(false);
        return;
      }

      // Success - data.session should exist
      const token = data.session?.access_token;
      if (token) {
        try {
          await refreshAndCacheProfile(token); // optional caching on server
        } catch (cacheErr) {
          console.warn("Cache refresh failed", cacheErr);
        }
      }

      // redirect to dashboard / home
      router.push("/");
    } catch (err) {
      console.error("Unexpected login error", err);
      setErrorMessage("Unexpected error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Send reset email
  const handleResetPassword = async () => {
    if (!email) {
      setErrorMessage("Please enter your email address to receive a password reset.");
      return;
    }

    setLoading(true);
    setErrorMessage("");
    try {
      const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password` // optional redirect after reset
      });

      if (error) {
        console.warn("Reset password error", error);
        setErrorMessage(error.message || "Could not send reset email. Try again later.");
      } else {
        setResetSent(true);
        setErrorMessage("");
        setShowResetPasswordCTA(false);
      }
    } catch (err) {
      console.error("Reset password unexpected", err);
      setErrorMessage("Could not send reset email. Try again later.");
    } finally {
      setLoading(false);
    }
  };

  // Shortcut: go to sign-up page with email prefilled
  const goToSignUp = () => {
    const url = email ? `/sign-up?email=${encodeURIComponent(email)}` : "/sign-up";
    router.push(url);
  };

  return (
    <form className="space-y-4" onSubmit={handleEmailLogin}>
      {/* Email */}
      <div>
        <label htmlFor="email" className="block text-sm text-white/80 mb-2">
          Email
        </label>
        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          id="email"
          name="email"
          type="email"
          placeholder="you@example.com"
          className="w-full px-4 py-3 rounded-lg bg-white/70 placeholder-gray-600 border border-white/20 focus:outline-none focus:ring-2 focus:ring-yellow-400 transition"
        />
      </div>

      {/* Password */}
      <div>
        <label htmlFor="password" className="block text-sm text-white/80 mb-2">
          Password
        </label>
        <div className="relative">

          
        <input
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          id="password"
          name="password"
          type={passwordVisible ? "text" : "password"}
          placeholder="Password"
          required
                  className="w-full px-4 py-3 rounded-lg bg-white/70 placeholder-gray-600 border border-white/20 focus:outline-none focus:ring-2 focus:ring-yellow-400 transition pr-12"
          aria-label="Password"
          aria-describedby="password-toggle"
        />
        
          <button
            id="password-toggle"
            type="button"
            onClick={() => setPasswordVisible((v) => !v)}
            aria-pressed={passwordVisible}
            aria-label={passwordVisible ? "Hide password" : "Show password"}
            className="absolute inset-y-0 right-3 flex items-center justify-center p-1 rounded text-white/90"
          >
            {passwordVisible ? (
              <FiEye className="w-5 h-5 text-gray-900" />
            ) : (
              <FiEyeOff className="w-5 h-5 text-gray-900" />
            )}
          </button>
        </div>
        
      </div>

      {/* contextual messages / CTAs */}
      <div className="space-y-2">
        {showNoAccountCTA && (
          <div className="rounded-md bg-yellow-50/60 text-amber-800 px-3 py-2 text-sm flex items-center justify-between">
            <div>No account found. Want to create one?</div>
            <button type="button" onClick={goToSignUp} className="underline text-amber-900 ml-4">
              Sign up
            </button>
          </div>
        )}

        {counter === 3 ? (
          <div onClick={handleResetPassword} className="rounded-md bg-yellow-50/60 text-amber-800 px-3 py-2 text-sm flex items-center justify-between">
            <div>Forgot your password?</div>
            <div className="flex gap-2">
              <button
                type="button"
                
                disabled={loading}
                className="text-sm underline"
              >
                Send reset email
              </button>
            </div>
          </div>
        )
        :
        (
          <div className="flex items-center justify-between text-sm text-white/80">
            <p onClick={handleResetPassword} className="underline">
              Forgot password? Click me!
            </p>
          </div>
        )
      
      }

        {resetSent && (
          <div className="rounded-md bg-emerald-50/80 text-emerald-800 px-3 py-2 text-sm">
            Reset password email sent — check your email.
          </div>
        )}
      </div>

      {/* Submit */}
      <div className="flex flex-col items-center justify-center gap-4">
        <button
          type="submit"
          className="disabled:opacity-60 w-full rounded-full bg-black text-white py-3 font-semibold shadow hover:bg-yellow-500 transition flex items-center justify-center gap-3"
          disabled={!!loading}
          aria-label="Login with Email"
        >
          {loading && (
            <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden>
              <circle cx="12" cy="12" r="10" stroke="rgba(0,0,0,0.15)" strokeWidth="3" />
              <path d="M22 12a10 10 0 00-10-10" stroke="rgba(0,0,0,0.6)" strokeWidth="3" strokeLinecap="round" />
            </svg>
          )}
          <span>{loading ? "Signing in…" : "Login"}</span>
        </button>

        
      </div>
    </form>
  );
};

