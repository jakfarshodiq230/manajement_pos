"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FilePlus2, FileText } from "lucide-react";
import ProtectedRoute from "@/components/ProtectedRoute";
import PostForm from "@/components/PostForm";
import { useDialog } from "@/context/DialogContext";
import { ApiError, apiFetch } from "@/lib/api";
import { Post, ValidationErrors } from "@/types";

export default function CreatePostPage() {
  const router = useRouter();
  const dialog = useDialog();
  const [fieldErrors, setFieldErrors] = useState<ValidationErrors>({});

  const handleCreate = async (payload: { title: string; content: string }) => {
    setFieldErrors({});
    try {
      const response = await apiFetch<{ data: Post }>("/posts", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      await dialog.showSuccess("Post baru berhasil disimpan.");
      router.push(`/posts/${response.data.id}`);
    } catch (err) {
      if (err instanceof ApiError && err.status === 422 && err.errors) {
        setFieldErrors(err.errors);
        return;
      }
      await dialog.showApiError(err, "Gagal menyimpan post.");
    }
  };

  return (
    <ProtectedRoute>
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="breadcrumbs text-sm">
          <ul>
            <li>
              <Link href="/posts" className="inline-flex items-center gap-1">
                <FileText className="h-3.5 w-3.5" />
                <span>Posts</span>
              </Link>
            </li>
            <li className="inline-flex items-center gap-1">
              <FilePlus2 className="h-3.5 w-3.5" />
              <span>Tambah Post</span>
            </li>
          </ul>
        </div>

        <div className="rounded-box border border-base-300 bg-base-100 p-6 sm:p-8 shadow-xs">
          <h1 className="flex items-center gap-2 text-lg font-semibold mb-4">
            <FilePlus2 className="h-5 w-5 text-primary" />
            <span>Tambah Post</span>
          </h1>
          <PostForm
            submitLabel="Simpan"
            cancelHref="/posts"
            onSubmit={handleCreate}
            fieldErrors={fieldErrors}
          />
        </div>
      </div>
    </ProtectedRoute>
  );
}
