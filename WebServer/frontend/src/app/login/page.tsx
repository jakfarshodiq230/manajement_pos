"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogIn, Mail } from "lucide-react";
import PasswordInput from "@/components/PasswordInput";
import { useAuth } from "@/context/AuthContext";
import { useDialog } from "@/context/DialogContext";
import { ApiError } from "@/lib/api";
import { ValidationErrors } from "@/types";

export default function LoginPage() {
  const { user, loading, login } = useAuth();
  const dialog = useDialog();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<ValidationErrors>({});

  useEffect(() => {
    if (!loading && user) {
      router.replace("/posts");
    }
  }, [loading, user, router]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFieldErrors({});

    try {
      await login({ email, password });
    } catch (err) {
      if (err instanceof ApiError && err.status === 422 && err.errors) {
        setFieldErrors(err.errors);
        return;
      }
      await dialog.showApiError(err, "Tidak dapat terhubung ke server API.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto mt-16 max-w-sm">
      <div className="card bg-base-100 border border-base-300">
        <div className="card-body gap-4">
          <h1 className="flex items-center gap-2 text-xl font-semibold">
            <LogIn className="h-5 w-5 text-primary" />
            <span>Sign In</span>
          </h1>

          <form onSubmit={handleSubmit} noValidate className="space-y-3">
            <div className="form-control">
              <label className="label pb-1" htmlFor="login-email">
                <span className="label-text text-sm">Email</span>
              </label>
              <label
                htmlFor="login-email"
                className={`input input-bordered flex w-full items-center gap-2 ${
                  fieldErrors.email ? "input-error" : ""
                }`}
              >
                <Mail className="h-4 w-4 shrink-0 text-base-content/50" />
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="email@example.com"
                  className="grow bg-transparent outline-none"
                  autoComplete="email"
                />
              </label>
              {fieldErrors.email && (
                <p className="text-error text-xs mt-1">{fieldErrors.email[0]}</p>
              )}
            </div>

            <div className="form-control">
              <label className="label pb-1" htmlFor="login-password">
                <span className="label-text text-sm">Password</span>
              </label>
              <PasswordInput
                id="login-password"
                value={password}
                onChange={setPassword}
                placeholder="Password"
                autoComplete="current-password"
                hasError={Boolean(fieldErrors.password)}
              />
              {fieldErrors.password && (
                <p className="text-error text-xs mt-1">
                  {fieldErrors.password[0]}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary w-full mt-2 gap-1.5"
            >
              {submitting ? (
                <span className="loading loading-spinner loading-xs" />
              ) : (
                <LogIn className="h-4 w-4" />
              )}
              <span>Sign In</span>
            </button>
          </form>

          <p className="text-sm text-base-content/70">
            Belum punya akun?{" "}
            <Link href="/register" className="link link-primary">
              Sign Up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
