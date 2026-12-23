"use client";

import { useRef, useState } from "react";

export default function SlipUploader({
  onFileSelected,
  disabled,
}: {
  onFileSelected: (file: File) => void;
  disabled?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPreviewUrl(URL.createObjectURL(file));
    onFileSelected(file);
  }

  return (
    <div className="flex flex-col gap-5">
      {previewUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- local blob preview, next/image can't load it
        <img
          src={previewUrl}
          alt="Bet slip preview"
          className="max-h-80 w-full object-contain"
        />
      ) : (
        <p className="text-sm text-muted-foreground">
          Pick a screenshot or photo of your slip and it gets read and saved for you.
        </p>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleChange}
        disabled={disabled}
        className="hidden"
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={disabled}
        className="w-full cursor-pointer rounded-lg bg-brand px-4 py-3 text-sm font-medium text-brand-foreground transition hover:bg-brand-strong disabled:opacity-50"
      >
        {previewUrl ? "Choose a different photo" : "Upload a screenshot or photo"}
      </button>
    </div>
  );
}
