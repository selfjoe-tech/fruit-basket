import React from "react";
import ThreeDMarquee from "@/components/ui/3d-marquee";
import LoginForm from "@/app/components/admin/login/LoginForm";

export default function LoginPage() {
  // 28 tiles covers many viewports nicely; change to taste
  const blockCount = 30;

  return (
    <div className="relative min-h-screen flex items-center justify-center">
      {/* full-screen animated background */}
      <ThreeDMarquee count={blockCount} className="opacity-95" />

      {/* dark translucent overlay to increase contrast */}
      <div className="pointer-events-none absolute inset-0 -z-10 bg-black/50" />

      {/* content wrapper above background */}
      <div className="relative z-20 w-full max-w-sm p-6 border border-black/10 rounded-lg shadow-2xl bg-white/90 backdrop-blur-sm">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold tracking-wide">Admin Login</h1>
          <p className="text-sm text-gray-600">We're glad you're here.</p>
        </div>

        <LoginForm />
      </div>
    </div>
  );
}
