import React, { useState, useRef, useEffect } from "react";
import { 
  Undo, 
  Download, 
  Sliders, 
  LayoutGrid, 
  Sparkles,
  RefreshCw,
  Maximize,
  Grid3X3,
  Columns,
  Layers,
  ChevronRight,
  ChevronLeft,
  X,
  FileImage,
  Layers3
} from "lucide-react";
import { PhotoFile, EditFilters, CollageStyle } from "../types";

interface ActiveWorkspaceProps {
  files: PhotoFile[];
  activeFileId: string | null;
  collageStyle: CollageStyle;
  isProcessing: boolean;
  filters: EditFilters;
  compareMode: boolean;
  onSelectFile: (id: string) => void;
  onRemoveFile: (id: string) => void;
  onResetActive: () => void;
  onChangeFilters: (filters: EditFilters) => void;
  onChangeCollageStyle: (style: CollageStyle) => void;
  onDownload: () => void;
  collageUrl: string | null;
}

export function ActiveWorkspace({
  files,
  activeFileId,
  collageStyle,
  isProcessing,
  filters,
  compareMode,
  onSelectFile,
  onRemoveFile,
  onResetActive,
  onChangeFilters,
  onChangeCollageStyle,
  onDownload,
  collageUrl
}: ActiveWorkspaceProps) {
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isResizing, setIsResizing] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Track currently active editing file
  const activeFile = files.find((f) => f.id === activeFileId) || null;
  const isCollageMode = files.length > 1;

  // Handle slide compare dragging
  const handleMove = (clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPosition(percentage);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches && e.touches[0]) {
      handleMove(e.touches[0].clientX);
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (e.buttons === 1 || isResizing) {
      handleMove(e.clientX);
    }
  };

  const handleFilterChange = (key: keyof EditFilters, value: number | boolean) => {
    const updated = { ...filters, [key]: value };
    onChangeFilters(updated);
  };

  const formatSize = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  };

  return (
    <div id="workspace-container" className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start w-full">
      {/* LEFT COLUMN: Sidebar File Manager & Mode indicator */}
      <div id="sidebar-file-panel" className="lg:col-span-1 space-y-6 flex flex-col">
        {/* Mode Indicator Panel */}
        <div className="bg-zinc-900/40 backdrop-blur-md rounded-xl p-5 border border-zinc-800/80">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-violet-600/10 text-violet-400 rounded-lg">
              {isCollageMode ? (
                <Layers3 className="w-5 h-5" />
              ) : (
                <FileImage className="w-5 h-5" />
              )}
            </div>
            <div>
              <h3 className="text-sm font-semibold text-zinc-100">
                {isCollageMode ? "Collage Mode" : "Single Edit Mode"}
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                {isCollageMode 
                  ? `${files.length} images arranged in layout` 
                  : "Editing single input file"}
              </p>
            </div>
          </div>

          {!isCollageMode && activeFile && (
            <div className="mt-4 pt-3 border-t border-zinc-800/60 text-xs text-zinc-500 space-y-1">
              <p className="truncate"><span className="text-zinc-400 font-medium">Name:</span> {activeFile.name}</p>
              <p><span className="text-zinc-400 font-medium">Resol:</span> {activeFile.width} × {activeFile.height}</p>
              <p><span className="text-zinc-400 font-medium">Size:</span> {formatSize(activeFile.size)}</p>
            </div>
          )}
        </div>

        {/* Uploaded Library Thumbnails List */}
        <div className="bg-zinc-900/40 backdrop-blur-md rounded-xl p-5 border border-zinc-800/80 flex flex-col space-y-4">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Uploaded Photos
          </h4>
          <div className="grid grid-cols-1 gap-2 max-h-[220px] overflow-y-auto pr-1">
            {files.map((file) => {
              const isActive = file.id === activeFileId;
              return (
                <div
                  key={file.id}
                  onClick={() => onSelectFile(file.id)}
                  className={`flex items-center justify-between p-2 rounded-lg cursor-pointer transition-all border group ${
                    isActive 
                      ? "bg-violet-950/20 border-violet-500/50 shadow-sm" 
                      : "bg-zinc-900/60 border-zinc-800 hover:border-zinc-700"
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <img
                      src={file.originalUrl}
                      alt={file.name}
                      crossOrigin="anonymous"
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded object-cover bg-zinc-900 border border-zinc-800/80"
                    />
                    <div className="min-w-0 text-left">
                      <p className="text-xs text-zinc-200 truncate font-medium max-w-[100px] sm:max-w-[140px]">
                        {file.name}
                      </p>
                      <p className="text-[10px] text-zinc-500">{formatSize(file.size)}</p>
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveFile(file.id);
                    }}
                    className="p-1 rounded bg-zinc-800/50 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Collage Layout Customization (Visible only in Collage Mode) */}
        {isCollageMode && (
          <div className="bg-zinc-900/40 backdrop-blur-md rounded-xl p-5 border border-zinc-800/80 space-y-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Collage Layout Styling
            </h4>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => onChangeCollageStyle("grid")}
                className={`flex flex-col items-center justify-center p-3 rounded-lg border text-xs gap-2 transition-all ${
                  collageStyle === "grid"
                    ? "bg-violet-950/20 border-violet-500 text-violet-300"
                    : "bg-zinc-900/60 border-zinc-800 hover:border-zinc-700 text-zinc-400"
                }`}
              >
                <Grid3X3 className="w-4 h-4" />
                <span>Classic Grid</span>
              </button>
              <button
                onClick={() => onChangeCollageStyle("classic-bento")}
                className={`flex flex-col items-center justify-center p-3 rounded-lg border text-xs gap-2 transition-all ${
                  collageStyle === "classic-bento"
                    ? "bg-violet-950/20 border-violet-500 text-violet-300"
                    : "bg-zinc-900/60 border-zinc-800 hover:border-zinc-700 text-zinc-400"
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
                <span>Bento Box</span>
              </button>
              <button
                onClick={() => onChangeCollageStyle("split")}
                className={`flex flex-col items-center justify-center p-3 rounded-lg border text-xs gap-2 transition-all ${
                  collageStyle === "split"
                    ? "bg-violet-950/20 border-violet-500 text-violet-300"
                    : "bg-zinc-900/60 border-zinc-800 hover:border-zinc-700 text-zinc-400"
                }`}
              >
                <Columns className="w-4 h-4" />
                <span>Sleek Splits</span>
              </button>
              <button
                onClick={() => onChangeCollageStyle("stacked")}
                className={`flex flex-col items-center justify-center p-3 rounded-lg border text-xs gap-2 transition-all ${
                  collageStyle === "stacked"
                    ? "bg-violet-950/20 border-violet-500 text-violet-300"
                    : "bg-zinc-900/60 border-zinc-800 hover:border-zinc-700 text-zinc-400"
                }`}
              >
                <Layers className="w-4 h-4" />
                <span>Horizontal Rows</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* MID SECTION: Large Interactive Workspace Canvas (2 Grid Wide / Left-Mid) */}
      <div id="main-editor-canvas" className="lg:col-span-2 space-y-4">
        {/* Workspace Canvas Header Navigation */}
        <div className="flex items-center justify-between pb-2">
          <div className="flex gap-2">
            <button
              onClick={onResetActive}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-zinc-300 rounded-lg border border-zinc-800 bg-zinc-900/80 hover:bg-zinc-800 transition-all font-medium"
            >
              <Undo className="w-3.5 h-3.5" /> Reset Edit
            </button>
          </div>

          <div className="flex items-center gap-2">
            {!isCollageMode && (
              <span className="text-[10px] px-2 py-1 rounded bg-zinc-800 border border-zinc-700 text-zinc-400">
                Compare Drag Active
              </span>
            )}
            <button
              onClick={onDownload}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs text-white rounded-lg bg-violet-600 hover:bg-violet-500 shadow-lg shadow-violet-600/15 font-semibold transition-all"
            >
              <Download className="w-3.5 h-3.5" /> Download Result
            </button>
          </div>
        </div>

        {/* Interactive Visual Base Viewer container */}
        <div id="canvas-viewer-viewport" className="relative w-full aspect-[4/3] bg-zinc-950/90 rounded-2xl border border-zinc-800 overflow-hidden flex items-center justify-center p-4">
          {/* Subtle grid pattern container */}
          <div className="absolute inset-0 bg-[radial-gradient(#27272a_1px,transparent_1px)] [background-size:16px_16px] opacity-40 pointer-events-none" />

          {isProcessing ? (
            <div className="flex flex-col items-center justify-center space-y-4 z-10 text-center animate-fade-in">
              <RefreshCw className="w-8 h-8 text-violet-400 animate-spin" />
              <div>
                <p className="text-zinc-200 font-medium text-sm">Processing with Canvas engine...</p>
                <p className="text-zinc-500 text-xs mt-0.5">Calculating pixel structures</p>
              </div>
            </div>
          ) : isCollageMode ? (
            /* COLLAGE PREVIEW */
            <div className="relative w-full h-full flex items-center justify-center p-2">
              {collageUrl ? (
                <img
                  src={collageUrl}
                  alt="Multi-Image Collage"
                  crossOrigin="anonymous"
                  referrerPolicy="no-referrer"
                  className="max-w-full max-h-full h-auto w-auto rounded-lg shadow-2xl object-contain border border-zinc-800 animate-fade-in"
                />
              ) : (
                <p className="text-zinc-400 text-xs">Generating collage...</p>
              )}
            </div>
          ) : (
            /* SINGLE PHOTO INTERACTIVE SPLIT COMPARISON SLIDER VIEW */
            activeFile && (
              <div 
                ref={containerRef}
                onMouseMove={handleMouseMove}
                onTouchMove={handleTouchMove}
                onMouseDown={() => setIsResizing(true)}
                onMouseUp={() => setIsResizing(false)}
                onMouseLeave={() => setIsResizing(false)}
                className="relative w-full h-full select-none cursor-ew-resize flex items-center justify-center overflow-hidden rounded-xl"
              >
                {/* BEFORE IMAGE (Full original file image underneath) */}
                <div className="absolute inset-0 flex items-center justify-center p-4">
                  <img
                    src={activeFile.originalUrl}
                    alt="Original"
                    crossOrigin="anonymous"
                    referrerPolicy="no-referrer"
                    className="max-w-full max-h-full h-auto w-auto object-contain rounded-lg shadow-xl opacity-40"
                    draggable={false}
                  />
                  <div className="absolute bottom-4 left-4 bg-zinc-950/80 border border-zinc-800/80 px-2.5 py-1 text-[10px] text-zinc-400 font-medium rounded-full pointer-events-none uppercase">
                    Original File
                  </div>
                </div>

                {/* AFTER IMAGE (Clipped active modified overlay) */}
                <div 
                  className="absolute inset-0 overflow-hidden flex items-center justify-center p-4"
                  style={{ width: `${sliderPosition}%` }}
                >
                  <img
                    src={activeFile.currentUrl}
                    alt="Current edited"
                    crossOrigin="anonymous"
                    referrerPolicy="no-referrer"
                    className="max-w-full max-h-full h-auto w-auto object-contain rounded-lg shadow-xl"
                    style={{ width: `${containerRef.current?.offsetWidth || 800}px` }}
                    draggable={false}
                  />
                  <div className="absolute bottom-4 left-4 bg-violet-950/80 border border-violet-500/50 px-2.5 py-1 text-[10px] text-violet-300 font-medium rounded-full pointer-events-none uppercase">
                    Processed Preview
                  </div>
                </div>

                {/* Interlocking slider bar */}
                <div 
                  className="absolute top-0 bottom-0 w-1 bg-violet-500 cursor-ew-resize z-40 group shadow-[0_0_15px_rgba(139,92,246,0.5)]"
                  style={{ left: `${sliderPosition}%` }}
                >
                  {/* Sliding control button */}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-zinc-950 border-2 border-violet-500 flex items-center justify-center shadow-2xl group-hover:scale-110 group-active:scale-95 transition-all text-violet-400">
                    <div className="flex gap-0.5 items-center">
                      <ChevronLeft className="w-3.5 h-3.5 shrink-0" />
                      <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                    </div>
                  </div>
                </div>
              </div>
            )
          )}
        </div>
      </div>

      {/* RIGHT COLUMN: Professional Adjustments Panel (Manual overrides control slider) */}
      <div id="rhs-effects-panel" className="lg:col-span-1">
        <div className="bg-zinc-900/40 backdrop-blur-md rounded-xl p-5 border border-zinc-800/80 space-y-6">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-violet-400" />
            <h3 className="text-sm font-semibold text-zinc-100">Manual Fine-tuning</h3>
          </div>

          <p className="text-xs text-zinc-400 leading-normal">
            Directly adjust base properties below. This non-destructively stacks filters atop your prompt creations.
          </p>

          <div className="space-y-4 pt-2">
            {/* BRIGHTNESS */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-zinc-400 font-medium">
                <span>Brightness</span>
                <span className="text-zinc-200">{filters.brightness}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="200"
                value={filters.brightness}
                onChange={(e) => handleFilterChange("brightness", Number(e.target.value))}
                className="w-full accent-violet-500 bg-zinc-800 h-1.5 rounded-lg cursor-pointer"
              />
            </div>

            {/* CONTRAST */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-zinc-400 font-medium">
                <span>Contrast</span>
                <span className="text-zinc-200">{filters.contrast}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="200"
                value={filters.contrast}
                onChange={(e) => handleFilterChange("contrast", Number(e.target.value))}
                className="w-full accent-violet-500 bg-zinc-800 h-1.5 rounded-lg cursor-pointer"
              />
            </div>

            {/* SATURATION */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-zinc-400 font-medium">
                <span>Saturation</span>
                <span className="text-zinc-200">{filters.saturation}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="200"
                value={filters.saturation}
                onChange={(e) => handleFilterChange("saturation", Number(e.target.value))}
                className="w-full accent-violet-500 bg-zinc-800 h-1.5 rounded-lg cursor-pointer"
              />
            </div>

            {/* BLUR */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-zinc-400 font-medium">
                <span>Gaussian Blur</span>
                <span className="text-zinc-200">{filters.blur}px</span>
              </div>
              <input
                type="range"
                min="0"
                max="20"
                value={filters.blur}
                onChange={(e) => handleFilterChange("blur", Number(e.target.value))}
                className="w-full accent-violet-500 bg-zinc-800 h-1.5 rounded-lg cursor-pointer"
              />
            </div>

            {/* SWITCH TOGGLES */}
            <div className="pt-3 border-t border-zinc-800/80 space-y-3">
              <label className="flex items-center justify-between text-xs text-zinc-400 cursor-pointer py-1.5">
                <span>Grayscale (B&W)</span>
                <input
                  type="checkbox"
                  checked={filters.grayscale}
                  onChange={(e) => handleFilterChange("grayscale", e.target.checked)}
                  className="rounded border-zinc-700 bg-zinc-800 text-violet-500 focus:ring-violet-500/30 w-4 h-4"
                />
              </label>

              <label className="flex items-center justify-between text-xs text-zinc-400 cursor-pointer py-1.5">
                <span>Sepia Retro Tone</span>
                <input
                  type="checkbox"
                  checked={filters.sepia}
                  onChange={(e) => handleFilterChange("sepia", e.target.checked)}
                  className="rounded border-zinc-700 bg-zinc-800 text-violet-500 focus:ring-violet-500/30 w-4 h-4"
                />
              </label>

              <label className="flex items-center justify-between text-xs text-zinc-400 cursor-pointer py-1.5">
                <span>Invert Negative Color</span>
                <input
                  type="checkbox"
                  checked={filters.invert}
                  onChange={(e) => handleFilterChange("invert", e.target.checked)}
                  className="rounded border-zinc-700 bg-zinc-800 text-violet-500 focus:ring-violet-500/30 w-4 h-4"
                />
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
