"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";

const mapNextAuthError = (code) => {
  const map = {
    OAuthSignin: "Unable to sign in via Google. Try again or check your connection.",
    OAuthCallback: "Problem completing sign-in. Try again.",
    OAuthCreateAccount: "Could not create an account with the provider.",
    OAuthAccountNotLinked: "An account already exists with a different sign-in method.",
  };
  return map[code] ?? "Sign-in failed. Please try again.";
};

export default function LoginErrorBanner() {
  const params = useSearchParams();
  const router = useRouter();
  const [message, setMessage] = useState("");

  useEffect(() => {
    const err = params?.get("error");
    if (!err) return;
    setMessage(mapNextAuthError(err));
    // remove the error param so refresh doesn't show it again
    router.replace("/login");
  }, [params, router]);

  if (!message) return null;
  return (
    <div className="mb-4 rounded-md bg-rose-700/90 text-white px-4 py-3">
      <div className="flex items-start justify-between">
        <div className="text-sm">{message}</div>
        <button onClick={() => setMessage("")} className="text-sm underline">Dismiss</button>
      </div>
    </div>
  );
}
