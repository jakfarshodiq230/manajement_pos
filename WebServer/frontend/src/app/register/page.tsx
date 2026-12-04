"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, User, UserPlus } from "lucide-react";
import PasswordInput from "@/components/PasswordInput";
import { useAuth } from "@/context/AuthContext";
import { useDialog } from "@/context/DialogContext";
import { ApiError } from "@/lib/api";
import { ValidationErrors } from "@/types";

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
    <div className="mx-auto mt-14 max-w-sm">
      <div className="card bg-base-100 border border-base-300">
        <div className="card-body gap-4">
          <h1 className="flex items-center gap-2 text-xl font-semibold">
            <UserPlus className="h-5 w-5 text-primary" />
            <span>Sign Up</span>
          </h1>

          <form onSubmit={handleSubmit} noValidate className="space-y-3">
            <div className="form-control">
              <label className="label pb-1" htmlFor="reg-name">
                <span className="label-text text-sm">Nama</span>
              </label>
              <label
                htmlFor="reg-name"
                className={`input input-bordered flex w-full items-center gap-2 ${
                  fieldErrors.name ? "input-error" : ""
                }`}
              >
                <User className="h-4 w-4 shrink-0 text-base-content/50" />
                <input
                  id="reg-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nama lengkap"
                  className="grow bg-transparent outline-none"
                  autoComplete="name"
                />
              </label>
              {fieldErrors.name && (
                <p className="text-error text-xs mt-1">{fieldErrors.name[0]}</p>
              )}
            </div>

            <div className="form-control">
              <label className="label pb-1" htmlFor="reg-email">
                <span className="label-text text-sm">Email</span>
              </label>
              <label
                htmlFor="reg-email"
                className={`input input-bordered flex w-full items-center gap-2 ${
                  fieldErrors.email ? "input-error" : ""
                }`}
              >
                <Mail className="h-4 w-4 shrink-0 text-base-content/50" />
                <input
                  id="reg-email"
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
              <label className="label pb-1" htmlFor="reg-password">
                <span className="label-text text-sm">Password</span>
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
            </div>

            <div className="form-control">
              <label className="label pb-1" htmlFor="reg-password-confirm">
                <span className="label-text text-sm">Konfirmasi Password</span>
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
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary w-full mt-2 gap-1.5"
            >
              {submitting ? (
                <span className="loading loading-spinner loading-xs" />
              ) : (
                <UserPlus className="h-4 w-4" />
              )}
              <span>Sign Up</span>
            </button>
          </form>

          <p className="text-sm text-base-content/70">
            Sudah punya akun?{" "}
            <Link href="/login" className="link link-primary">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
