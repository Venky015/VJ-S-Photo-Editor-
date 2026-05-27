import React, { useState } from "react";
import { Sparkles, Sliders, Scissors, Layout, Info, HelpCircle } from "lucide-react";
import { CompressionConfig } from "../types";

interface PromptBarProps {
  onPromptSubmit: (prompt: string) => void;
  onEnhanceAI: () => void;
  onCompressSubmit: (config: CompressionConfig) => void;
  onRemoveBackground: () => void;
  onSmartLayout: () => void;
  showSmartLayout: boolean;
  isProcessing: boolean;
}

export function PromptBar({
  onPromptSubmit,
  onEnhanceAI,
  onCompressSubmit,
  onRemoveBackground,
  onSmartLayout,
  showSmartLayout,
  isProcessing
}: PromptBarProps) {
  const [promptValue, setPromptValue] = useState("");
  const [showCompressMenu, setShowCompressMenu] = useState(false);
  
  // Compression config sub-state
  const [targetKB, setTargetKB] = useState(300);
  const [format, setFormat] = useState<"image/jpeg" | "image/png" | "image/webp">("image/jpeg");
  const [quality, setQuality] = useState(85);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promptValue.trim() || isProcessing) return;
    onPromptSubmit(promptValue.trim());
    setPromptValue("");
  };

  const handleApplyCompression = () => {
    onCompressSubmit({
      targetKB,
      format,
      quality
    });
    setShowCompressMenu(false);
  };

  // Quick preset prompt suggestion trigger
  const handleQuickPrompt = (text: string) => {
    setPromptValue(text);
  };

  return (
    <div id="prompt-bar-root-container" className="relative w-full max-w-3xl mx-auto space-y-4">
      {/* Compression Slider / Configuration Modal Overlay */}
      {showCompressMenu && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 w-80 bg-zinc-900 border border-zinc-700/80 rounded-2xl p-5 shadow-2xl z-50 animate-fade-in backdrop-blur-xl">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-indigo-400" /> Compression Settings
            </h4>
            <button
              onClick={() => setShowCompressMenu(false)}
              className="text-xs text-zinc-500 hover:text-zinc-300"
            >
              Close
            </button>
          </div>

          <div className="space-y-4 pt-3">
            {/* Format Selection */}
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                Target Format
              </span>
              <div className="grid grid-cols-3 gap-1 pt-1">
                {(["image/jpeg", "image/png", "image/webp"] as const).map((fmt) => {
                  const label = fmt.split("/")[1].toUpperCase();
                  const isSelected = format === fmt;
                  return (
                    <button
                      key={fmt}
                      onClick={() => setFormat(fmt)}
                      className={`py-1 text-xs rounded-md border font-medium ${
                        isSelected
                          ? "bg-indigo-950/40 border-indigo-500 text-indigo-300"
                          : "bg-zinc-950/80 border-zinc-800 text-zinc-400 hover:border-zinc-700"
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Target File Size KB */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                  Target Max Size
                </span>
                <span className="text-zinc-200 font-semibold">{targetKB} KB</span>
              </div>
              <input
                type="range"
                min="50"
                max="2000"
                step="50"
                value={targetKB}
                onChange={(e) => setTargetKB(Number(e.target.value))}
                className="w-full accent-indigo-500 bg-zinc-800 h-1 rounded cursor-pointer"
              />
            </div>

            {/* Quality control (Only active on JPEG / WEBP) */}
            {format !== "image/png" && (
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                    Quality Level
                  </span>
                  <span className="text-zinc-200 font-semibold">{quality}%</span>
                </div>
                <input
                  type="range"
                  min="20"
                  max="100"
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="w-full accent-indigo-500 bg-zinc-800 h-1 rounded cursor-pointer"
                />
              </div>
            )}

            <button
              onClick={handleApplyCompression}
              className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs rounded-xl transition-all shadow-lg shadow-indigo-600/10"
            >
              Apply Compression Limit
            </button>
          </div>
        </div>
      )}

      {/* Main Form Smart Text input bar */}
      <form onSubmit={handleSubmit} className="relative">
        <div className="bg-zinc-900/90 border border-zinc-700/80 rounded-2xl p-1.5 flex items-center shadow-2xl backdrop-blur-md">
          <input
            type="text"
            value={promptValue}
            onChange={(e) => setPromptValue(e.target.value)}
            placeholder="Type what you want to do... (e.g., 'Make the sky a sunset', 'Enhance quality', 'Create a vintage grid collage')"
            className="flex-1 bg-transparent border-0 px-4 py-3 text-sm text-zinc-100 placeholder-zinc-400 focus:outline-none focus:ring-0 min-w-0"
            disabled={isProcessing}
          />
          <button
            type="submit"
            disabled={isProcessing || !promptValue.trim()}
            className={`px-5 py-2.5 rounded-xl font-semibold text-xs whitespace-nowrap transition-all flex items-center gap-1.5 ${
              isProcessing || !promptValue.trim()
                ? "bg-zinc-800 text-zinc-500 cursor-not-allowed"
                : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/20"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            {isProcessing ? "Processing..." : "Magic Edit"}
          </button>
        </div>
      </form>

      {/* Action pills block */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {/* ENHANCE */}
        <button
          onClick={onEnhanceAI}
          disabled={isProcessing}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-zinc-800 bg-zinc-900/60 hover:border-indigo-500 hover:text-zinc-100 text-xs text-zinc-400 cursor-pointer transition-all"
        >
          <span className="text-xs">✨</span> Enhance AI
        </button>

        {/* COMPRESS PRESENCE ACTION */}
        <button
          onClick={() => setShowCompressMenu(!showCompressMenu)}
          disabled={isProcessing}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs cursor-pointer transition-all ${
            showCompressMenu 
              ? "border-indigo-500 bg-indigo-950/20 text-indigo-300" 
              : "border-zinc-800 bg-zinc-900/60 hover:border-indigo-500 hover:text-zinc-100 text-zinc-400"
          }`}
        >
          <span className="text-xs">📉</span> Compress
        </button>

        {/* REMOVE BACKGROUND */}
        <button
          onClick={onRemoveBackground}
          disabled={isProcessing}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-zinc-800 bg-zinc-900/60 hover:border-indigo-500 hover:text-zinc-100 text-xs text-zinc-400 cursor-pointer transition-all"
        >
          <span className="text-xs">🖼️</span> Remove Background
        </button>

        {/* SMART LAYOUT (COLLAGE MODE TARGET) */}
        {showSmartLayout && (
          <button
            onClick={onSmartLayout}
            disabled={isProcessing}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-zinc-800 bg-zinc-900/60 hover:border-indigo-500 hover:text-zinc-100 text-xs text-zinc-400 cursor-pointer transition-all animate-bounce"
          >
            <span className="text-xs">🎨</span> Smart Layout Shuffle
          </button>
        )}
      </div>

      {/* Interactive suggested prompt prompts */}
      <div className="flex justify-center items-center gap-1.5 pt-0.5 max-w-xl mx-auto overflow-x-auto pb-1 text-[11px] text-zinc-500">
        <HelpCircle className="w-3.5 h-3.5 text-zinc-600 shrink-0" />
        <span className="font-semibold shrink-0">Try commands:</span>
        <button
          type="button"
          onClick={() => handleQuickPrompt("Make the sky as sunset sunset")}
          className="underline hover:text-zinc-300 transition-colors shrink-0"
        >
          "sunset vibe"
        </button>
        <span>&bull;</span>
        <button
          type="button"
          onClick={() => handleQuickPrompt("Invert negative black and white colors")}
          className="underline hover:text-zinc-300 transition-colors shrink-0"
        >
          "invert mono"
        </button>
        <span>&bull;</span>
        <button
          type="button"
          onClick={() => handleQuickPrompt("Neon cyberpunk blue and magenta glowing sky")}
          className="underline hover:text-zinc-300 transition-colors shrink-0"
        >
          "cyberpunk"
        </button>
      </div>
    </div>
  );
}
