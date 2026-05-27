import React, { useState, useRef } from "react";
import { Upload, Image as ImageIcon, Sparkles } from "lucide-react";

interface DropZoneProps {
  onFilesSelected: (files: FileList | File[]) => void;
}

export function DropZone({ onFilesSelected }: DropZoneProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFilesSelected(e.dataTransfer.files);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files.length > 0) {
      onFilesSelected(e.target.files);
    }
  };

  const onButtonClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div
      id="dropzone-container"
      className={`relative w-full max-w-2xl mx-auto rounded-2xl border-2 border-dashed transition-all duration-300 p-12 text-center select-none cursor-pointer flex flex-col items-center justify-center min-h-[400px] bg-zinc-900/60 backdrop-blur-md ${
        isDragActive
          ? "border-violet-500 bg-violet-950/20 shadow-[0_0_30px_rgba(139,92,246,0.15)] scale-[1.01]"
          : "border-zinc-800 hover:border-zinc-600 hover:bg-zinc-800/40"
      }`}
      onDragEnter={handleDrag}
      onDragOver={handleDrag}
      onDragLeave={handleDrag}
      onDrop={handleDrop}
      onClick={onButtonClick}
    >
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*"
        className="hidden"
        onChange={handleChange}
        id="image-file-input"
      />

      {/* Decorative Glow Elements */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full bg-violet-600/10 blur-[100px] pointer-events-none" />

      <div className="relative flex flex-col items-center space-y-6">
        <div className={`p-5 rounded-full bg-zinc-800 border transition-all duration-300 ${
          isDragActive ? "border-violet-500 bg-violet-950/40 text-violet-400" : "border-zinc-700 text-zinc-400"
        }`}>
          {isDragActive ? (
            <Sparkles className="w-10 h-10 animate-pulse" />
          ) : (
            <Upload className="w-10 h-10 text-zinc-400" />
          )}
        </div>

        <div className="space-y-2">
          <h2 className="text-xl font-medium tracking-tight text-zinc-100">
            Drag & drop or click to upload
          </h2>
          <p className="text-sm text-zinc-400 max-w-sm mx-auto">
            Supports single or multiple images. Automatically sets up single editing or collages dynamically.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 items-center justify-center pt-2">
          <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-zinc-800/80 border border-zinc-700/60 text-zinc-400">
            <ImageIcon className="w-3.5 h-3.5 text-zinc-500" /> JPEG / PNG / WEBP
          </span>
          <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-zinc-800/80 border border-zinc-700/60 text-zinc-400">
            ✨ Multi-image Collages
          </span>
        </div>
      </div>
    </div>
  );
}
