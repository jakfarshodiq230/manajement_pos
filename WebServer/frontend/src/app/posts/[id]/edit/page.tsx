"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Eye, FileText, Pencil } from "lucide-react";
import ProtectedRoute from "@/components/ProtectedRoute";
import PostForm from "@/components/PostForm";
import { useAuth } from "@/context/AuthContext";
import { useDialog } from "@/context/DialogContext";
import { ApiError, apiFetch } from "@/lib/api";
import { Post, ValidationErrors } from "@/types";

function EditPostContent() {
  const params = useParams<{ id: string }>();
  const postId = params.id;
  const router = useRouter();
  const { user, logout } = useAuth();
  const dialog = useDialog();

  const [post, setPost] = useState<Post | null>(null);
  const [loadedId, setLoadedId] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<ValidationErrors>({});

  const loading = loadedId !== postId;

  useEffect(() => {
    if (!user || !postId) return;
    let cancelled = false;

    const loadPost = async () => {
      try {
        const response = await apiFetch<{ data: Post }>(`/posts/${postId}`);
        if (cancelled) return;
        if (response.data.user_id !== user.id) {
          setPost(null);
          setLoadedId(postId);
          await dialog.showWarning(
            "Anda tidak memiliki izin untuk mengedit post ini.",
            "Akses Ditolak"
          );
          router.replace(`/posts/${postId}`);
          return;
        }
        setPost(response.data);
        setLoadedId(postId);
      } catch (err) {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 401) {
          await logout();
          return;
        }
        setPost(null);
        setLoadedId(postId);
        await dialog.showApiError(err, "Gagal memuat post.");
        router.replace("/posts");
      }
    };

    void loadPost();

    return () => {
      cancelled = true;
    };
  }, [postId, user, logout, dialog, router]);

  const handleUpdate = async (payload: { title: string; content: string }) => {
    setFieldErrors({});
    try {
      await apiFetch(`/posts/${postId}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      });
      await dialog.showSuccess("Perubahan post berhasil disimpan.");
      router.push(`/posts/${postId}`);
    } catch (err) {
      if (err instanceof ApiError && err.status === 422 && err.errors) {
        setFieldErrors(err.errors);
        return;
      }
      await dialog.showApiError(err, "Gagal memperbarui post.");
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="breadcrumbs text-sm">
        <ul>
          <li>
            <Link href="/posts" className="inline-flex items-center gap-1">
              <FileText className="h-3.5 w-3.5" />
              <span>Posts</span>
            </Link>
          </li>
          <li>
            <Link
              href={`/posts/${postId}`}
              className="inline-flex items-center gap-1"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>Detail</span>
            </Link>
          </li>
          <li className="inline-flex items-center gap-1">
            <Pencil className="h-3.5 w-3.5" />
            <span>Edit</span>
          </li>
        </ul>
      </div>

      {loading ? (
        <div className="flex justify-center py-14">
          <span className="loading loading-spinner loading-md" />
        </div>
      ) : post ? (
        <div className="rounded-box border border-base-300 bg-base-100 p-6 sm:p-8 shadow-xs">
          <h1 className="flex items-center gap-2 text-lg font-semibold mb-4">
            <Pencil className="h-5 w-5 text-primary" />
            <span>Edit Post</span>
          </h1>
          <PostForm
            initialTitle={post.title}
            initialContent={post.content}
            submitLabel="Simpan Perubahan"
            cancelHref={`/posts/${post.id}`}
            onSubmit={handleUpdate}
            fieldErrors={fieldErrors}
          />
        </div>
      ) : null}
    </div>
  );
}

export default function EditPostPage() {
  return (
    <ProtectedRoute>
      <Suspense
        fallback={
          <div className="flex justify-center py-14">
            <span className="loading loading-spinner loading-md" />
          </div>
        }
      >
        <EditPostContent />
      </Suspense>
    </ProtectedRoute>
  );
}
