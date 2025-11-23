"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import InputValidated from "../ui/input-validation";
import { SubmitButton } from "../ui/buttons";
import { ForgotPasswordDialog } from "./forgot-password-dialog"

type FormValues = {
  email: string;
  password?: string;
  confirmPassword?: string;
};

export default function LoginForm() {
  const router = useRouter();
  const [stage, setStage] = useState<"email" | "enter-password" | "set-password">("email");
  const [serverError, setServerError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: { email: "", password: "", confirmPassword: "" },
  });

  // Step 1: check email existence
  async function checkEmail(values: FormValues) {
    setServerError(null);
    setIsPending(true);
    try {
      const res = await fetch("/api/auth/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: values.email }),
      });
      const body = await res.json();
      if (!res.ok) {
        setServerError(body?.error || "Server error");
        setIsPending(false);
        return;
      }

      if (!body.exists) {
        setServerError("Unauthorized");
        setIsPending(false);
        return;
      }

      if (body.hasPassword) {
        setStage("enter-password");
        // keep the email filled, clear passwords
        reset({ email: values.email, password: "", confirmPassword: "" });
      } else {
        setStage("set-password");
        reset({ email: values.email, password: "", confirmPassword: "" });
      }
    } catch (err: any) {
      setServerError(err?.message || "Network error");
    } finally {
      setIsPending(false);
    }
  }

  // Step 2: set password (create)
  async function setPassword(values: FormValues) {
    setServerError(null);
    setIsPending(true);
    try {
      if (!values.password) {
        setError("password", { message: "Password required" });
        setIsPending(false);
        return;
      }
      if (values.password !== values.confirmPassword) {
        setError("confirmPassword", { message: "Passwords do not match" });
        setIsPending(false);
        return;
      }

      const res = await fetch("/api/auth/set-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: values.email, password: values.password }),
      });
      
      const body = await res.json();
      if (!res.ok) {
        setServerError(body?.error || "Failed to set password");
        setIsPending(false);
        return;
      }

      // After successful set, we can verify and then redirect.
      const verifyRes = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: values.email, password: values.password }),
      });
      const verifyBody = await verifyRes.json();
      if (!verifyRes.ok) {
        setServerError(verifyBody?.error || "Verification failed after set-password");
        setIsPending(false);
        return;
      }

      // SUCCESS — redirect (note: no session created here; add session management next)
      router.push(`/welcome?name=${verifyBody.user.name}&origin=admin&redirect=${verifyBody.user.path}`);
    } catch (err: any) {
      setServerError(err?.message || "Network error");
    } 
  }

  // Step 3: verify existing password (login)
  async function verifyPassword(values: FormValues) {
    setServerError(null);
    setIsPending(true);
    try {
      const res = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: values.email, password: values.password }),
      });
      const body = await res.json();
      if (!res.ok) {
        setServerError(body?.error || "Invalid credentials");
        setIsPending(false);
        return;
      }

      console.log(body)
      
      // SUCCESS — redirect (again: add session creation later)
      router.push(`/welcome?name=${body.user.name}&origin=admin&redirect=${body.user.path}`);
    } catch (err: any) {
      setServerError(err?.message || "Network error");
    } 
  }

  // Single onSubmit that routes to the right handler depending on stage
  const onSubmit = handleSubmit(async (values) => {
    if (stage === "email") return checkEmail(values);
    if (stage === "set-password") return setPassword(values);
    if (stage === "enter-password") return verifyPassword(values);
  });

  // Back button to go to email stage if needed
  function backToEmail() {
    setStage("email");
    setServerError(null);
    reset({ email: "", password: "", confirmPassword: "" });
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="flex flex-col items-center w-full max-w-sm mx-auto space-y-4"
    >
      <div className="w-full">
        {/* Email is shown in all stages, but you can disable it when password stage if you prefer */}
        <InputValidated
          name="email"
          type="email"
          label="Email"
          placeholder="admin@example.com"
          register={register}
          errors={errors}
          isPending={isPending}
        />

        {stage === "enter-password" && (
          <InputValidated
            name="password"
            type="password"
            label="Password"
            placeholder="Enter your password"
            register={register}
            errors={errors}
            isPending={isPending}
          />
        )}

        {stage === "enter-password" && (
          <div className="mt-2 text-right">
            <button
              type="button"
              onClick={() => setForgotOpen(true)}
              className="text-sm text-blue-600 hover:underline"
            >
              Forgot password?
            </button>
          </div>
          )
        }

        <ForgotPasswordDialog open={forgotOpen} onOpenChange={setForgotOpen} initialEmail={/* the email in the form */ ''} />


        {stage === "set-password" && (
          <>
            <InputValidated
              name="password"
              type="password"
              label="Create password"
              placeholder="Create a password"
              register={register}
              errors={errors}
              isPending={isPending}
            />
            <InputValidated
              name="confirmPassword"
              type="password"
              label="Confirm password"
              placeholder="Confirm password"
              register={register}
              errors={errors}
              isPending={isPending}
            />
          </>
        )}
      </div>

      {serverError && <p className="text-red-500 text-sm">{serverError}</p>}

      <div className="flex gap-2">
        {stage !== "email" && (
          <button type="button" onClick={backToEmail} className="px-3 py-2 border rounded">
            Back
          </button>
        )}
        <SubmitButton
          name={stage === "email" ? "Next" : stage === "enter-password" ? "Sign in" : "Set password"}
          isPending={isPending}
        />
      </div>
    </form>
  );
}
