"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Eye,
  FileText,
  Inbox,
  ListFilter,
  Pencil,
  Plus,
  Trash2,
  User,
} from "lucide-react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";
import { useDialog } from "@/context/DialogContext";
import { ApiError, apiFetch } from "@/lib/api";
import { PaginatedResponse, PaginationMeta, Post } from "@/types";

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function PostsListContent() {
  const { user, logout } = useAuth();
  const dialog = useDialog();
  const router = useRouter();
  const searchParams = useSearchParams();

  const rawPage = Number(searchParams.get("page") || "1");
  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;
  const rawPerPage = Number(searchParams.get("per_page") || "10");
  const perPage = rawPerPage === 5 ? 5 : 10;

  const [posts, setPosts] = useState<Post[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const currentKey = `${page}-${perPage}-${refreshTick}`;
  const loading = loadedKey !== currentKey;

  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    const loadPosts = async () => {
      try {
        const response = await apiFetch<PaginatedResponse<Post>>(
          `/posts?page=${page}&per_page=${perPage}`
        );
        if (!cancelled) {
          setPosts(response.data);
          setMeta(response.meta);
          setLoadedKey(currentKey);
        }
      } catch (err) {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 401) {
          await logout();
          return;
        }
        setLoadedKey(currentKey);
        void dialog.showApiError(err, "Gagal memuat daftar post.");
      }
    };

    void loadPosts();

    return () => {
      cancelled = true;
    };
  }, [user, page, perPage, currentKey, logout, dialog]);

  const updateQuery = (nextPage: number, nextPerPage: number) => {
    const params = new URLSearchParams();
    params.set("page", String(nextPage));
    params.set("per_page", String(nextPerPage));
    router.push(`/posts?${params.toString()}`);
  };

  const handleDelete = async (post: Post) => {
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

      if (!confirmed) return;

      await dialog.showSuccess("Post berhasil dihapus.");
      if (posts.length === 1 && page > 1) {
        updateQuery(page - 1, perPage);
      } else {
        setRefreshTick((t) => t + 1);
      }
    } catch (err) {
      await dialog.showApiError(err, "Gagal menghapus post.");
    }
  };

  const pageNumbers = meta
    ? Array.from({ length: meta.last_page }, (_, idx) => idx + 1)
    : [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="flex items-center gap-2 text-xl font-semibold">
          <FileText className="h-5 w-5 text-primary" />
          <span>Daftar Post</span>
        </h1>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5">
            <ListFilter className="h-4 w-4 text-base-content/50" />
            <select
              aria-label="Jumlah data per halaman"
              value={perPage}
              onChange={(e) => updateQuery(1, Number(e.target.value))}
              className="select select-bordered select-sm w-auto"
            >
              <option value={5}>5 / halaman</option>
              <option value={10}>10 / halaman</option>
            </select>
          </div>
          <Link href="/posts/create" className="btn btn-neutral btn-sm gap-1">
            <Plus className="h-4 w-4" />
            <span>Tambah Post</span>
          </Link>
        </div>
      </div>

      <div className="overflow-x-auto rounded-box border border-base-300 bg-base-100 shadow-xs">
        {loading ? (
          <div className="flex justify-center py-14">
            <span className="loading loading-spinner loading-md" />
          </div>
        ) : posts.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 py-12 text-center text-sm text-base-content/60">
            <Inbox className="h-8 w-8 text-base-content/40" />
            <span>Belum ada data post.</span>
          </div>
        ) : (
          <table className="table">
            <thead className="bg-base-200/70">
              <tr>
                <th className="w-12">#</th>
                <th>Judul</th>
                <th className="w-44">Penulis</th>
                <th className="w-36">Tanggal</th>
                <th className="w-48 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post, idx) => {
                const isOwner = user?.id === post.user_id;
                const rowNumber = (meta?.from ?? 1) + idx;
                return (
                  <tr key={post.id} className="hover:bg-base-200/40">
                    <td className="text-base-content/60">{rowNumber}</td>
                    <td>
                      <Link
                        href={`/posts/${post.id}`}
                        className="font-medium hover:link"
                      >
                        {post.title}
                      </Link>
                      <p className="text-xs text-base-content/60 line-clamp-1 mt-0.5">
                        {post.content}
                      </p>
                    </td>
                    <td className="text-sm whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5">
                        <User className="h-3.5 w-3.5 text-base-content/50" />
                        <span>{post.author?.name ?? "-"}</span>
                        {isOwner && (
                          <span className="text-xs text-base-content/50">
                            (Anda)
                          </span>
                        )}
                      </span>
                    </td>
                    <td className="text-sm text-base-content/70 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-base-content/50" />
                        <span>{formatDate(post.created_at)}</span>
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          href={`/posts/${post.id}`}
                          className="btn btn-ghost btn-xs gap-1"
                          title="Lihat detail"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>Detail</span>
                        </Link>
                        {isOwner && (
                          <>
                            <Link
                              href={`/posts/${post.id}/edit`}
                              className="btn btn-outline btn-xs gap-1"
                              title="Edit post"
                            >
                              <Pencil className="h-3 w-3" />
                              <span>Edit</span>
                            </Link>
                            <button
                              type="button"
                              onClick={() => handleDelete(post)}
                              className="btn btn-outline btn-error btn-xs gap-1"
                              title="Hapus post"
                            >
                              <Trash2 className="h-3 w-3" />
                              <span>Hapus</span>
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {!loading && meta && meta.total > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-sm">
          <span className="text-base-content/60">
            Menampilkan {meta.from ?? 0}&ndash;{meta.to ?? 0} dari {meta.total}{" "}
            data
          </span>

          {meta.last_page > 1 && (
            <div className="join">
              <button
                type="button"
                className="join-item btn btn-sm gap-1"
                disabled={meta.current_page <= 1}
                onClick={() => updateQuery(meta.current_page - 1, perPage)}
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>Prev</span>
              </button>

              {pageNumbers.map((num) => (
                <button
                  key={num}
                  type="button"
                  className={`join-item btn btn-sm ${
                    num === meta.current_page ? "btn-active" : ""
                  }`}
                  onClick={() => updateQuery(num, perPage)}
                >
                  {num}
                </button>
              ))}

              <button
                type="button"
                className="join-item btn btn-sm gap-1"
                disabled={meta.current_page >= meta.last_page}
                onClick={() => updateQuery(meta.current_page + 1, perPage)}
              >
                <span>Next</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function PostsPage() {
  return (
    <ProtectedRoute>
      <Suspense
        fallback={
          <div className="flex justify-center py-14">
            <span className="loading loading-spinner loading-md" />
          </div>
        }
      >
        <PostsListContent />
      </Suspense>
    </ProtectedRoute>
  );
}
