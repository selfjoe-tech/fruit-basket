"use client";

import React, { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/**
 * NumericOTP
 * Props:
 *  - length: number of digits (default 6)
 *  - value: string (e.g. "123456")
 *  - onValueChange: (value: string) => void
 *  - className / inputClassName
 *  - autoFocus: boolean (focus first empty on mount)
 */
type Props = {
  length?: number;
  value?: string;
  onValueChange?: (value: string) => void;
  className?: string;
  inputClassName?: string;
  autoFocus?: boolean;
};

export default function NumericOTP({
  length = 6,
  value = "",
  onValueChange,
  className,
  inputClassName,
  autoFocus = false,
}: Props) {
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);
  // helper to produce an array of exact `length`
  const getChars = (val = value) =>
    Array.from({ length }, (_, i) => (val?.[i] ?? ""));

  // autofocus: focus the first empty slot (or last if all filled)
  useEffect(() => {
    if (!autoFocus) return;
    const chars = getChars();
    const firstEmpty = chars.findIndex((c) => !c);
    const idx = firstEmpty === -1 ? Math.max(0, Math.min(length - 1, value.length - 1)) : firstEmpty;
    // tiny delay to ensure DOM refs are populated
    setTimeout(() => inputsRef.current[idx]?.focus(), 20);
    // run only on initial mount if you want; keep deps minimal
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoFocus]);

  function commitAndFocus(arr: string[], focusIndex: number | null) {
    const next = arr.join("").trimEnd();
    onValueChange?.(next);
    if (focusIndex !== null) {
      setTimeout(() => {
        const idx = Math.max(0, Math.min(length - 1, focusIndex));
        inputsRef.current[idx]?.focus();
        inputsRef.current[idx]?.select?.();
      }, 0);
    }
  }

  function updateAt(index: number, nextChar: string) {
    const filtered = (nextChar || "").replace(/\D/g, "");
    const arr = getChars();
    arr[index] = filtered ? filtered[0] : "";
    // find next empty after this index
    const nextEmpty = arr.findIndex((c, i) => i > index && !c);
    const focusIdx = filtered ? (nextEmpty !== -1 ? nextEmpty : Math.min(length - 1, index + 1)) : index;
    commitAndFocus(arr, focusIdx);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>, idx: number) {
    const key = e.key;

    if (key === "Backspace") {
      e.preventDefault();
      const arr = getChars();
      if (arr[idx]) {
        // clear this slot and focus it
        arr[idx] = "";
        commitAndFocus(arr, idx);
      } else {
        // if empty, go to previous and clear it
        const prev = idx - 1;
        if (prev >= 0) {
          arr[prev] = "";
          commitAndFocus(arr, prev);
        }
      }
      return;
    }

    if (key === "ArrowLeft") {
      e.preventDefault();
      const prev = idx - 1;
      if (prev >= 0) inputsRef.current[prev]?.focus();
      return;
    }

    if (key === "ArrowRight") {
      e.preventDefault();
      const next = idx + 1;
      if (next < length) inputsRef.current[next]?.focus();
      return;
    }

    if (key === "Enter") {
      // parent decides when to submit/verify
      return;
    }

    // Block non-digit single-key presses (avoids flicker)
    if (!/^[0-9]$/.test(key) && key.length === 1) {
      e.preventDefault();
    }
  }

  function handlePaste(e: React.ClipboardEvent<HTMLInputElement> | { clipboardData: { getData: () => string } }, idx: number) {
    // Accept both real paste events and synthetic calls with { clipboardData: { getData } }
    e.preventDefault();
    const paste = e.clipboardData.getData("Text") || "";
    const digits = paste.replace(/\D/g, "");
    if (!digits) return;
    const arr = getChars();
    let writeIndex = idx;
    for (let i = 0; i < digits.length && writeIndex < length; i++, writeIndex++) {
      arr[writeIndex] = digits[i];
    }
    // focus the first empty or the last filled
    const firstEmpty = arr.findIndex((c) => !c);
    const focusIdx = firstEmpty === -1 ? Math.min(length - 1, writeIndex - 1) : firstEmpty;
    commitAndFocus(arr, focusIdx);
  }

  return (
    <div data-slot="numeric-otp" className={cn("flex items-center gap-3", className)}>
      {getChars().map((char, i) => {
        return (
          <input
            key={i}
            ref={(el) => {
              // assign ref (no return) — fixes TypeScript warning
              inputsRef.current[i] = el ?? null;
            }}
            inputMode="numeric"
            pattern="\d*"
            type="text"
            maxLength={1}
            value={char}
            onChange={(e) => {
              // only digits allowed
              const v = (e.target.value || "").replace(/\D/g, "");
              if (v.length > 1) {
                // handle paste-like multi-char input
                handlePaste({ clipboardData: { getData: () => v } } as any, i);
                return;
              }
              updateAt(i, v);
            }}
            onKeyDown={(e) => handleKeyDown(e, i)}
            onPaste={(e) => handlePaste(e, i)}
            aria-label={`Digit ${i + 1}`}
            className={cn(
              "h-11 w-11 flex items-center justify-center rounded-md border text-center text-lg font-medium outline-none transition-shadow",
              "focus:ring-2 focus:ring-offset-0 focus:ring-black/20 focus:border-black",
              "bg-white",
              inputClassName
            )}
          />
        );
      })}
    </div>
  );
}
