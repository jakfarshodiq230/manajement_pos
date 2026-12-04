import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { DialogProvider } from "@/context/DialogContext";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Manajemen Post",
  description: "Aplikasi Manajemen Post menggunakan Laravel & Next.js",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" data-theme="light">
      <body className="min-h-screen bg-base-200/60 text-base-content">
        <AuthProvider>
          <DialogProvider>
            <Suspense fallback={null}>
              <Navbar />
            </Suspense>
            <main className="mx-auto max-w-4xl px-4 py-6">{children}</main>
          </DialogProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
