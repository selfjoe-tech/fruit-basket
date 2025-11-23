// app/(auth-page)/sign-up/page.jsx
"use client";

import React, { useState } from "react";
import Image from "next/image";
import { createUser } from "@/app/lib/auth"
import { useStore } from "@/app/lib/ZustandManager";
import { redirect } from "next/navigation";
import { useRouter } from "next/navigation";

export function ProfileDetails({
  backgroundImage = "/sunflower-field.jpg",
  mobileImage = "/mobile-sunflower.jpg",
  phone,
  
}) {

  // form state
  const [name, setName] = useState("");
  // we keep password fields in UI for now but they are NOT used by NextAuth magic-link flow

  // UI state

  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState(""); // success / info
  const [error, setError] = useState("");
  const setUser = useStore((s) => s.setUser);
  const router = useRouter();


  // basic client-side validation (username + email)
  const validate = () => {
    setError("");
    if (!name.trim()) {
      setError("Please enter your name"); 
      return false;
    }
    return true;
  };

  // --- Email magic-link sign up / sign in ---
  const postDetails = (e) => {
    e.preventDefault();
    if (validate()) {
      setLoading(true)
      try {
        
        const userObject = createUser(name, phone)


    setUser(userObject)
    // createSession(phone)
    router.push(`/welcome?name=${name}`)
      }
      catch (error) {
        console.error(error)
      }
    } else {
      setError("Please enter your name.")
    }
    
    
  }

  // Small note: this button triggers Google OAuth via NextAuth (see component)
  // After Google flow completes NextAuth will redirect to callbackUrl set in provider config or default.

  return (
    <div className="min-h-screen w-full bg-cover bg-center relative flex items-center justify-center">
      <Image src={backgroundImage} alt="Sunflower desktop" fill className="hidden sm:block object-cover" priority={false} />
      <Image src={mobileImage} alt="Sunflower mobile" fill className="block sm:hidden object-cover" priority={false} />
      <div className="absolute inset-0 bg-black/45" aria-hidden />

      <div className="relative z-10 w-full max-w-md mx-4">
        <div className="bg-white/10 backdrop-blur-md border border-white/10 rounded-2xl p-8 shadow-2xl">
          <header className="text-center mb-6">
            <h1 className="text-2xl md:text-3xl font-semibold text-white">Sign Up</h1>
            <p className="text-sm text-white/80 mt-1">Create an account to get started</p>
          </header>

          {/* Notices & errors */}
          {notice && <div className="mb-4 rounded-md bg-emerald-700/90 text-white px-4 py-3"><div className="text-sm">{notice}</div></div>}
          {error && (
            <div className="mb-4 rounded-md bg-rose-700/90 text-white px-4 py-3">
              <div className="flex items-start justify-between gap-4">
                <div className="text-sm">{error}</div>
                <button aria-label="Dismiss error" className="text-sm underline opacity-90" onClick={() => setError("")}>Dismiss</button>
              </div>
            </div>
          )}

          <form className="space-y-4" onSubmit={postDetails}>
            <div>
              <label htmlFor="name" className="block text-sm text-white/80 mb-2">Name</label>
              <input id="name" name="name" value={name} onChange={(e) => setName(e.target.value)} type="text" required placeholder="Name" className="w-full px-4 py-3 rounded-lg bg-white/70 placeholder-gray-600 border border-white/20 focus:outline-none focus:ring-2 focus:ring-yellow-400 transition" />
            </div>

            {/* Password fields remain for UX but note: they are NOT used by the magic link flow */}
            

            <div className="flex flex-col items-center justify-center text-center gap-4">
              <button type="submit" className="w-full rounded-full bg-black text-white py-3 font-semibold shadow hover:bg-yellow-500 transition disabled:opacity-60" disabled={loading}>
                {loading ? "Loading..." : "Submit"}
              </button>
            </div>
          </form>

          {/* helpful actions */}
          

         
          

          <p className="text-center text-xs text-white/60 mt-6">By continuing you agree to our <a href="#" className="underline">Terms of service</a>.</p>
        </div>
      </div>
    </div>
  );
}
