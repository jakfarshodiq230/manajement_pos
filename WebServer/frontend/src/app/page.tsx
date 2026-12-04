"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function HomePage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      router.replace(user ? "/posts" : "/login");
    }
  }, [loading, user, router]);

  return (
    <div className="flex justify-center items-center py-20">
      <span className="loading loading-spinner loading-lg text-primary" />
    </div>
  );
}
