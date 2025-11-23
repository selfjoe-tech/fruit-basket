"use client";

import React, { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import LoginGoogleButton from "@/app/components/smaller components/LoginGoogleButton"; // adjust path if needed
import LoginErrorBanner from "@/app/components/smaller components/LoginErrorBanner"; // optional
import { LogInForm } from "@/app/components/smaller components/LoginForm"; // adjust path if needed
import Link from "next/link";
import SignInWithGoogle from "@/app/components/smaller components/SignInWithGoogle";

/** Map NextAuth error codes to friendly messages */
const nextAuthErrorMessages = (code) => {
  const map = {
    OAuthSignin:
      "Unable to sign in via the provider. Please check your connection and try again.",
    OAuthCallback:
      "Problem completing sign-in. The provider did not return the expected data.",
    OAuthCreateAccount:
      "Could not create an account with the provider. Try a different method or contact support.",
    EmailCreateAccount:
      "Could not create an account with this email address.",
    Callback:
      "Sign-in callback error. Please try again.",
    OAuthAccountNotLinked:
      "An account already exists with a different sign-in method. Try logging in with the previously used method.",
    SessionRequired:
      "You need to be signed in to access that page.",
    Default: "Sign-in failed. Please try again.",
  };
  return map[code] ?? map["Default"];
};

export default function Login({ backgroundImage = "/sunflower-field.jpg", mobileImage = "/mobile-sunflower.jpg" }) {
  const router = useRouter();
  const params = useSearchParams();
  const errorParam = params?.get("error");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!errorParam) return;

    // Convert the NextAuth error code into something friendly
    const friendly = nextAuthErrorMessages(errorParam);
    setErrorMessage(friendly);

    // Remove error query param by replacing url
    router.replace("/login");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [errorParam]);

  return (
    <div className="min-h-screen w-full bg-cover bg-center relative flex items-center justify-center">
      <Image src={backgroundImage} alt="background" fill className="hidden sm:block object-cover" priority={false} />
      <Image src={mobileImage} alt="background mobile" fill className="block sm:hidden object-cover" priority={false} />
      <div className="absolute inset-0 bg-black/45" aria-hidden />

      <div className="relative z-10 w-full max-w-md mx-4">
        <Suspense>
             <LoginErrorBanner />
        </Suspense>
       
        <div className="bg-white/10 backdrop-blur-md border border-white/10 rounded-2xl p-8 shadow-2xl">
          <header className="text-center mb-6">
            <h1 className="text-2xl md:text-3xl font-semibold text-white">Login</h1>
            <p className="text-sm text-white/80 mt-1">Login to get started</p>
          </header>

          {/* Error banner */}
          {errorMessage && (
            <div className="mb-4 rounded-md bg-rose-700/90 text-white px-4 py-3">
              <div className="flex items-start justify-between gap-4">
                <div className="text-sm">{errorMessage}</div>
                <button aria-label="Dismiss error" className="text-sm underline opacity-90" onClick={() => setErrorMessage("")}>
                  Dismiss
                </button>
              </div>
            </div>
          )}

          {/* Login form */}
          <LogInForm setErrorMessage={setErrorMessage} />
      

          

          {/* Divider */}
          <div className="flex items-center gap-4 my-6">
            <div className="flex-1 h-px bg-white/10" />
            <div className="text-xs text-white/60 whitespace-nowrap">Or continue with</div>
            <div className="flex-1 h-px bg-white/10" />
          </div>

          {/* Google button */}
          <div className="flex items-center justify-center my-6 w-full">
            <SignInWithGoogle />
          </div>
              
          <div className="flex flex-col items-center justify-center gap-4 mt-2">

            <Link href="/sign-up" className="text-sm text-white/60">
              Don't have an account? <span className="underline">Sign up</span>
            </Link>
          </div>

          <p className="text-center text-xs text-white/60 mt-6">
            By continuing you agree to our <a href="#" className="underline">Terms of service</a>.
          </p>
        </div>
      </div>
    </div>
  );
}
