"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Eye,
  FileText,
  Pencil,
  Trash2,
  User,
} from "lucide-react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";
import { useDialog } from "@/context/DialogContext";
import { ApiError, apiFetch } from "@/lib/api";
import { Post } from "@/types";

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function PostDetailContent() {
  const params = useParams<{ id: string }>();
  const postId = params.id;
  const router = useRouter();
  const { user, logout } = useAuth();
  const dialog = useDialog();

  const [post, setPost] = useState<Post | null>(null);
  const [loadedId, setLoadedId] = useState<string | null>(null);

  const loading = loadedId !== postId;

  useEffect(() => {
    if (!user || !postId) return;
    let cancelled = false;

    const loadPost = async () => {
      try {
        const response = await apiFetch<{ data: Post }>(`/posts/${postId}`);
        if (!cancelled) {
          setPost(response.data);
          setLoadedId(postId);
        }
      } catch (err) {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 401) {
          await logout();
          return;
        }
        setPost(null);
        setLoadedId(postId);
        await dialog.showApiError(err, "Gagal memuat detail post.");
        router.replace("/posts");
      }
    };

    void loadPost();

    return () => {
      cancelled = true;
    };
  }, [user, postId, logout, dialog, router]);

  const handleDelete = async () => {
    if (!post) return;
    try {
      const confirmed = await dialog.confirm({
        title: "Konfirmasi Hapus",
        message: (
          <>
            Hapus post <span className="font-medium">&ldquo;{post.title}&rdquo;</span>?
          </>
        ),
        confirmText: "Hapus",
        cancelText: "Batal",
        variant: "error",
        onConfirm: async () => {
          await apiFetch(`/posts/${post.id}`, { method: "DELETE" });
        },
      });

      if (confirmed) {
        await dialog.showSuccess("Post berhasil dihapus.");
        router.push("/posts");
      }
    } catch (err) {
      await dialog.showApiError(err, "Gagal menghapus post.");
    }
  };

  const isOwner = post && user?.id === post.user_id;

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="breadcrumbs text-sm">
          <ul>
            <li>
              <Link href="/posts" className="inline-flex items-center gap-1">
                <FileText className="h-3.5 w-3.5" />
                <span>Posts</span>
              </Link>
            </li>
            <li className="inline-flex items-center gap-1">
              <Eye className="h-3.5 w-3.5" />
              <span>Detail</span>
            </li>
          </ul>
        </div>

        <Link href="/posts" className="btn btn-ghost btn-xs gap-1">
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Kembali</span>
        </Link>
      </div>

      {loading ? (
        <div className="flex justify-center py-14">
          <span className="loading loading-spinner loading-md" />
        </div>
      ) : post ? (
        <article className="rounded-box border border-base-300 bg-base-100 p-6 sm:p-8 shadow-xs space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-base-200 pb-4">
            <div className="space-y-1.5">
              <h1 className="text-xl font-semibold">{post.title}</h1>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-base-content/60">
                <span className="inline-flex items-center gap-1">
                  <User className="h-3.5 w-3.5" />
                  <span>{post.author?.name ?? "-"}</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>{formatDate(post.created_at)}</span>
                </span>
                {post.updated_at !== post.created_at && (
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    <span>Diubah {formatDate(post.updated_at)}</span>
                  </span>
                )}
              </div>
            </div>

            {isOwner && (
              <div className="flex items-center gap-2">
                <Link
                  href={`/posts/${post.id}/edit`}
                  className="btn btn-outline btn-xs gap-1"
                >
                  <Pencil className="h-3 w-3" />
                  <span>Edit</span>
                </Link>
                <button
                  type="button"
                  onClick={handleDelete}
                  className="btn btn-outline btn-error btn-xs gap-1"
                >
                  <Trash2 className="h-3 w-3" />
                  <span>Hapus</span>
                </button>
              </div>
            )}
          </div>

          <div className="whitespace-pre-line text-sm leading-7 text-base-content/90">
            {post.content}
          </div>
        </article>
      ) : null}
    </div>
  );
}

export default function PostDetailPage() {
  return (
    <ProtectedRoute>
      <Suspense
        fallback={
          <div className="flex justify-center py-14">
            <span className="loading loading-spinner loading-md" />
          </div>
        }
      >
        <PostDetailContent />
      </Suspense>
    </ProtectedRoute>
  );
}
