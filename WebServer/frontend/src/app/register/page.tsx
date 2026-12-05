"use client";

import PasswordInput from "@/components/PasswordInput";
import { useAuth } from "@/context/AuthContext";
import { useDialog } from "@/context/DialogContext";
import { ApiError } from "@/lib/api";
import { ValidationErrors } from "@/types";
import { Mail, User, UserPlus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";

export default function RegisterPage() {
  const { user, loading, register } = useAuth();
  const dialog = useDialog();
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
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
      await register({
        name,
        email,
        password,
        password_confirmation: passwordConfirmation,
      });
      await dialog.showSuccess("Registrasi berhasil. Selamat datang!");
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
            <h1 className="card-title text-xl mb-1">Sign Up</h1>

            <form onSubmit={handleSubmit} noValidate>
              <fieldset className="fieldset">
                <label className="label" htmlFor="reg-name">
                  Nama
                </label>
                <label
                  htmlFor="reg-name"
                  className={`input w-full ${fieldErrors.name ? "input-error" : ""
                    }`}
                >
                  <User className="h-4 w-4 opacity-50" />
                  <input
                    id="reg-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nama lengkap"
                    autoComplete="name"
                  />
                </label>
                {fieldErrors.name && (
                  <p className="text-error text-xs mt-1">
                    {fieldErrors.name[0]}
                  </p>
                )}

                <label className="label mt-2" htmlFor="reg-email">
                  Email
                </label>
                <label
                  htmlFor="reg-email"
                  className={`input w-full ${fieldErrors.email ? "input-error" : ""
                    }`}
                >
                  <Mail className="h-4 w-4 opacity-50" />
                  <input
                    id="reg-email"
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

                <label className="label mt-2" htmlFor="reg-password">
                  Password
                </label>
                <PasswordInput
                  id="reg-password"
                  value={password}
                  onChange={setPassword}
                  placeholder="Minimal 8 karakter"
                  autoComplete="new-password"
                  hasError={Boolean(fieldErrors.password)}
                />
                {fieldErrors.password && (
                  <p className="text-error text-xs mt-1">
                    {fieldErrors.password[0]}
                  </p>
                )}

                <label className="label mt-2" htmlFor="reg-password-confirm">
                  Konfirmasi Password
                </label>
                <PasswordInput
                  id="reg-password-confirm"
                  value={passwordConfirmation}
                  onChange={setPasswordConfirmation}
                  placeholder="Ulangi password"
                  autoComplete="new-password"
                  hasError={Boolean(fieldErrors.password_confirmation)}
                />
                {fieldErrors.password_confirmation && (
                  <p className="text-error text-xs mt-1">
                    {fieldErrors.password_confirmation[0]}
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
                    <UserPlus className="h-4 w-4" />
                  )}
                  Sign Up
                </button>
              </fieldset>
            </form>

            <p className="text-sm text-center mt-2">
              Sudah punya akun?{" "}
              <Link href="/login" className="link link-hover font-medium">
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
