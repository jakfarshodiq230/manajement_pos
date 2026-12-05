import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { DialogProvider } from "@/context/DialogContext";
import Navbar from "@/components/Navbar";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
});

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
      <body className={`${inter.className} min-h-screen bg-base-200 text-base-content`}>
        <AuthProvider>
          <DialogProvider>
            <Suspense fallback={null}>
              <Navbar />
            </Suspense>
            <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
          </DialogProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
