"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { AlignLeft, Save, Type, X } from "lucide-react";
import { ValidationErrors } from "@/types";

interface PostFormProps {
  initialTitle?: string;
  initialContent?: string;
  submitLabel: string;
  cancelHref: string;
  onSubmit: (payload: { title: string; content: string }) => Promise<void>;
  fieldErrors?: ValidationErrors;
}

export default function PostForm({
  initialTitle = "",
  initialContent = "",
  submitLabel,
  cancelHref,
  onSubmit,
  fieldErrors,
}: PostFormProps) {
  const [title, setTitle] = useState(initialTitle);
  const [content, setContent] = useState(initialContent);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onSubmit({ title, content });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="form-control">
        <label className="label pb-1" htmlFor="post-title">
          <span className="label-text inline-flex items-center gap-1.5 text-sm font-medium">
            <Type className="h-3.5 w-3.5 text-base-content/60" />
            <span>Judul</span>
          </span>
        </label>
        <input
          id="post-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Judul post"
          className={`input input-bordered w-full ${
            fieldErrors?.title ? "input-error" : ""
          }`}
          maxLength={255}
        />
        {fieldErrors?.title && (
          <p className="text-error text-xs mt-1">{fieldErrors.title[0]}</p>
        )}
      </div>

      <div className="form-control">
        <label className="label pb-1" htmlFor="post-content">
          <span className="label-text inline-flex items-center gap-1.5 text-sm font-medium">
            <AlignLeft className="h-3.5 w-3.5 text-base-content/60" />
            <span>Konten</span>
          </span>
        </label>
        <textarea
          id="post-content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Tulis konten post..."
          rows={7}
          className={`textarea textarea-bordered w-full ${
            fieldErrors?.content ? "textarea-error" : ""
          }`}
        />
        {fieldErrors?.content && (
          <p className="text-error text-xs mt-1">{fieldErrors.content[0]}</p>
        )}
      </div>

      <div className="flex items-center justify-end gap-2 pt-2">
        <Link href={cancelHref} className="btn btn-ghost btn-sm gap-1.5">
          <X className="h-3.5 w-3.5" />
          <span>Batal</span>
        </Link>
        <button
          type="submit"
          disabled={submitting}
          className="btn btn-primary btn-sm gap-1.5"
        >
          {submitting ? (
            <span className="loading loading-spinner loading-xs" />
          ) : (
            <Save className="h-3.5 w-3.5" />
          )}
          <span>{submitLabel}</span>
        </button>
      </div>
    </form>
  );
}
