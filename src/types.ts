/**
 * Shared Type Definitions for Photo Editor & Manipulation Tool
 */

export interface PhotoFile {
  id: string;
  name: string;
  size: number;
  type: string;
  originalUrl: string; // Object URL or Base64 string of original
  currentUrl: string;  // Object URL or Base64 string of edited version
  width: number;
  height: number;
  history: string[];   // History of base64/data URLs for non-destructive undo/reset
}

export interface CompressionConfig {
  targetKB: number;
  quality: number;
  format: "image/jpeg" | "image/png" | "image/webp";
}

export type CollageStyle = "grid" | "classic-bento" | "stacked" | "split";

export interface EditFilters {
  brightness: number;  // 0 - 200 (100 = default)
  contrast: number;    // 0 - 200 (100 = default)
  saturation: number;  // 0 - 200 (100 = default)
  exposure: number;    // 0 - 200 (100 = default)
  blur: number;        // 0 - 20px (0 = default)
  grayscale: boolean;
  sepia: boolean;
  invert: boolean;
  vintage: boolean;
}

export const DEFAULT_FILTERS: EditFilters = {
  brightness: 100,
  contrast: 100,
  saturation: 100,
  exposure: 100,
  blur: 0,
  grayscale: false,
  sepia: false,
  invert: false,
  vintage: false,
};
