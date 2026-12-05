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
    <div className="hero min-h-[calc(100vh-4rem)]">
      <div className="hero-content w-full max-w-sm p-0">
        <div className="card bg-base-100 w-full shrink-0 shadow-2xl">
          <div className="card-body">
            <h1 className="card-title text-xl mb-1">Sign In</h1>

            <form onSubmit={handleSubmit} noValidate>
              <fieldset className="fieldset">
                <label className="label" htmlFor="login-email">
                  Email
                </label>
                <label
                  htmlFor="login-email"
                  className={`input w-full ${
                    fieldErrors.email ? "input-error" : ""
                  }`}
                >
                  <Mail className="h-4 w-4 opacity-50" />
                  <input
                    id="login-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email"
                    autoComplete="email"
                  />
                </label>
                {fieldErrors.email && (
                  <p className="text-error text-xs mt-1">
                    {fieldErrors.email[0]}
                  </p>
                )}

                <label className="label mt-2" htmlFor="login-password">
                  Password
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

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn btn-neutral mt-4"
                >
                  {submitting ? (
                    <span className="loading loading-spinner loading-xs" />
                  ) : (
                    <LogIn className="h-4 w-4" />
                  )}
                  Sign In
                </button>
              </fieldset>
            </form>

            <p className="text-sm text-center mt-2">
              Belum punya akun?{" "}
              <Link href="/register" className="link link-hover font-medium">
                Sign Up
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
