"use client";

import { useRef, useState } from "react";
import Image from "next/image";

interface MealUploadCardProps {
  onImageReady: (file: File, previewUrl: string) => void;
  isLoading?: boolean;
}

export function MealUploadCard({ onImageReady, isLoading }: MealUploadCardProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  function handleFile(file: File) {
    if (!file.type.startsWith("image/")) return;
    const url = URL.createObjectURL(file);
    setPreview(url);
    onImageReady(file, url);
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border-2 border-dashed transition ${
        dragOver
          ? "border-emerald-400 bg-emerald-500/10"
          : "border-zinc-700 bg-zinc-900/50"
      }`}
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={onDrop}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
        }}
      />

      {preview ? (
        <div className="relative aspect-[4/3] w-full">
          <Image
            src={preview}
            alt="Meal preview"
            fill
            className="object-cover"
            unoptimized
          />
          <button
            type="button"
            onClick={() => {
              setPreview(null);
              if (inputRef.current) inputRef.current.value = "";
            }}
            className="absolute right-3 top-3 rounded-full bg-black/60 px-3 py-1 text-xs text-white backdrop-blur"
          >
            Retake
          </button>
        </div>
      ) : (
        <button
          type="button"
          disabled={isLoading}
          onClick={() => inputRef.current?.click()}
          className="flex w-full flex-col items-center gap-3 px-6 py-12 text-center"
        >
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20 text-3xl">
            📸
          </span>
          <span className="text-lg font-semibold text-zinc-100">
            Snap your meal
          </span>
          <span className="text-sm text-zinc-400">
            Tap to capture or upload a photo
          </span>
        </button>
      )}

      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-2">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-emerald-400 border-t-transparent" />
            <p className="text-sm font-medium text-emerald-300">Analyzing…</p>
          </div>
        </div>
      )}
    </div>
  );
}
