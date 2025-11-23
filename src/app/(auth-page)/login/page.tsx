"use client";

import React, { Suspense } from "react";
import Login from "@/app/components/Login"
/** Map NextAuth error codes to friendly messages */

export default function LoginPage() {

  return (
    <Suspense>
      <Login />
    </Suspense>
  );
}
