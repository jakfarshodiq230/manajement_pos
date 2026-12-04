"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { FileText, LogIn, LogOut, User, UserPlus } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const AUTH_ROUTES = ["/login", "/register"];

export default function Navbar() {
  const pathname = usePathname();
  const { user, loading, logout } = useAuth();
  const [signingOut, setSigningOut] = useState(false);

  if (AUTH_ROUTES.includes(pathname)) {
    return null;
  }

  const handleLogout = async () => {
    setSigningOut(true);
    try {
      await logout();
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <div className="navbar bg-base-100 border-b border-base-300 px-4">
      <div className="mx-auto flex w-full max-w-4xl items-center justify-between">
        <Link
          href={user ? "/posts" : "/login"}
          className="flex items-center gap-2 text-lg font-semibold tracking-tight"
        >
          <FileText className="h-5 w-5 text-primary" />
          <span>Manajemen Post</span>
        </Link>

        <div className="flex items-center gap-3">
          {loading ? (
            <span className="loading loading-spinner loading-xs" />
          ) : user ? (
            <>
              <span className="hidden sm:inline-flex items-center gap-1.5 text-sm text-base-content/70">
                <User className="h-4 w-4" />
                <span>{user.name}</span>
              </span>
              <button
                type="button"
                onClick={handleLogout}
                disabled={signingOut}
                className="btn btn-sm btn-outline gap-1.5"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>{signingOut ? "Keluar..." : "Sign Out"}</span>
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login" className="btn btn-ghost btn-sm gap-1.5">
                <LogIn className="h-3.5 w-3.5" />
                <span>Sign In</span>
              </Link>
              <Link href="/register" className="btn btn-primary btn-sm gap-1.5">
                <UserPlus className="h-3.5 w-3.5" />
                <span>Sign Up</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
