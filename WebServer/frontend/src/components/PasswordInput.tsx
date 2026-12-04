"use client";

import { useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";

interface PasswordInputProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoComplete?: string;
  hasError?: boolean;
}

export default function PasswordInput({
  id,
  value,
  onChange,
  placeholder = "Password",
  autoComplete,
  hasError = false,
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <label
      htmlFor={id}
      className={`input input-bordered flex w-full items-center gap-2 ${
        hasError ? "input-error" : ""
      }`}
    >
      <Lock className="h-4 w-4 shrink-0 text-base-content/50" />
      <input
        id={id}
        type={visible ? "text" : "password"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className="grow bg-transparent outline-none"
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        className="text-base-content/50 hover:text-base-content transition-colors cursor-pointer"
        aria-label={visible ? "Sembunyikan password" : "Tampilkan password"}
        tabIndex={-1}
      >
        {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </label>
  );
}
