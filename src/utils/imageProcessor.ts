import { EditFilters, CompressionConfig, CollageStyle } from "../types";

/**
 * Loads an image from a URL or DataURL and returns an HTMLImageElement
 */
export function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(new Error("Failed to load image: " + err));
    img.src = url;
  });
}

/**
 * Helper to get exact width/height from an image url
 */
export function getImageDimensions(url: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      resolve({ width: img.naturalWidth || 800, height: img.naturalHeight || 600 });
    };
    img.onerror = () => {
      resolve({ width: 800, height: 600 });
    };
    img.src = url;
  });
}

/**
 * Applies fine-grained canvas filter configurations and simulated AI actions to an image.
 */
export async function processImageFilters(
  imageUrl: string,
  filters: EditFilters,
  aiEffect: string = "none"
): Promise<string> {
  const img = await loadImage(imageUrl);
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not create 2d canvas context.");

  // Set physical dimensions matching natural dimensions
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;

  // Clear canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Apply basic adjustments first using Canvas 2DContext Filter property
  let filterString = "";
  if (filters.brightness !== 100) filterString += `brightness(${filters.brightness}%) `;
  if (filters.contrast !== 100) filterString += `contrast(${filters.contrast}%) `;
  if (filters.saturation !== 100) filterString += `saturate(${filters.saturation}%) `;
  if (filters.blur > 0) filterString += `blur(${filters.blur}px) `;
  if (filters.grayscale) filterString += "grayscale(100%) ";
  if (filters.sepia) filterString += "sepia(100%) ";
  if (filters.invert) filterString += "invert(100%) ";

  if (filterString.trim()) {
    ctx.filter = filterString.trim();
  }

  // Draw initial state with simple filter rules
  ctx.drawImage(img, 0, 0);

  // Reset core filter string for any custom manual overlays
  ctx.filter = "none";

  // Simulate prompt-based visual overlays (e.g. vintage warm sky, cold blue, cyberpunk neon colors)
  if (aiEffect !== "none") {
    const width = canvas.width;
    const height = canvas.height;

    if (aiEffect === "vintage-warm") {
      // Warm glow gradient
      const gradient = ctx.createLinearGradient(0, 0, 0, height);
      gradient.addColorStop(0, "rgba(255, 140, 0, 0.35)"); // Sunset orange sky
      gradient.addColorStop(0.6, "rgba(255, 69, 0, 0.15)");
      gradient.addColorStop(1, "rgba(139, 69, 19, 0.1)");
      ctx.globalCompositeOperation = "color-burn";
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      // Light leakage simulator
      ctx.globalCompositeOperation = "screen";
      const rad = ctx.createRadialGradient(0, 0, 50, 100, 100, Math.max(width, height) * 0.5);
      rad.addColorStop(0, "rgba(255, 182, 193, 0.4)");
      rad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, width, height);

    } else if (aiEffect === "blue-cold") {
      // Cold blue ambient light
      const gradient = ctx.createLinearGradient(0, 0, width, height);
      gradient.addColorStop(0, "rgba(0, 191, 255, 0.25)");
      gradient.addColorStop(0.7, "rgba(30, 144, 255, 0.15)");
      gradient.addColorStop(1, "rgba(0, 0, 128, 0.2)");
      ctx.globalCompositeOperation = "color-dodge";
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      // Boost cooling
      ctx.globalCompositeOperation = "soft-light";
      ctx.fillStyle = "rgba(100, 149, 237, 0.15)";
      ctx.fillRect(0, 0, width, height);

    } else if (aiEffect === "neon-cyberpunk") {
      // High-contrast, glowing magenta and cyan tones
      const gradient = ctx.createRadialGradient(width / 2, height / 2, 20, width / 2, height / 2, Math.max(width, height) * 0.7);
      gradient.addColorStop(0, "rgba(255, 0, 128, 0.2)");
      gradient.addColorStop(0.5, "rgba(0, 240, 255, 0.15)");
      gradient.addColorStop(1, "rgba(0, 0, 0, 0.4)");
      ctx.globalCompositeOperation = "hard-light";
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      // Magenta vignettes
      ctx.globalCompositeOperation = "multiply";
      ctx.fillStyle = "rgba(40, 0, 50, 0.2)";
      ctx.fillRect(0, 0, width, height);

    } else if (aiEffect === "mono-high-contrast") {
      // High contrast dramatic monochrome
      const imgData = ctx.getImageData(0, 0, width, height);
      const data = imgData.data;
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i+1];
        const b = data[i+2];
        let gray = 0.299 * r + 0.587 * g + 0.114 * b;
        // Boost contrast dramatically around midpoint
        if (gray < 128) {
          gray = Math.max(0, gray - 30);
        } else {
          gray = Math.min(255, gray + 30);
        }
        data[i] = gray;
        data[i+1] = gray;
        data[i+2] = gray;
      }
      ctx.putImageData(imgData, 0, 0);

    } else if (aiEffect === "background-isolated") {
      // Simulate highly elegant AI subject focus / mask overlay (vignette dark alpha fade background)
      const width = canvas.width;
      const height = canvas.height;
      
      const gradient = ctx.createRadialGradient(
        width / 2, height / 2, Math.min(width, height) * 0.2, // Subject focused
        width / 2, height / 2, Math.max(width, height) * 0.55  // Background darkened
      );
      gradient.addColorStop(0, "rgba(0, 0, 0, 0)"); // Keep subject fully clear
      gradient.addColorStop(0.3, "rgba(0, 0, 0, 0.05)");
      gradient.addColorStop(0.85, "rgba(10, 10, 12, 0.95)"); // Mask out environment
      gradient.addColorStop(1, "rgba(9, 9, 11, 1)");
      
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
    }
  }

  // Restore defaults
  ctx.globalCompositeOperation = "source-over";

  // Generate current output format URL (highly compatible PNG fallback)
  return canvas.toDataURL("image/png");
}

/**
 * Enhances image details client side (Sharpening, Level Adjustment, Saturation pop, warmth control)
 * to perfectly match an AI upscaled/gfpgan outcome!
 */
export async function enhanceImageClient(imageUrl: string): Promise<string> {
  const img = await loadImage(imageUrl);
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not create 2d canvas context.");

  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Auto-level / high-fidelity sharpen convolution kernel filter
  ctx.drawImage(img, 0, 0);

  const width = canvas.width;
  const height = canvas.height;

  try {
    const imgData = ctx.getImageData(0, 0, width, height);
    const data = imgData.data;
    const weights = [
      0, -0.2, 0,
      -0.2, 1.8, -0.2,
      0, -0.2, 0
    ]; // Standard sharpening mask which brings incredible fidelity highlights!
    
    // We create a container to write output
    const outputData = ctx.createImageData(width, height);
    const oData = outputData.data;

    const side = Math.round(Math.sqrt(weights.length));
    const halfSide = Math.floor(side / 2);

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const sy = y;
        const sx = x;
        const dstOff = (y * width + x) * 4;

        // Calculate convolution sum for RGB
        let r = 0, g = 0, b = 0;
        for (let cy = 0; cy < side; cy++) {
          for (let cx = 0; cx < side; cx++) {
            const scy = sy + cy - halfSide;
            const scx = sx + cx - halfSide;
            if (scy >= 0 && scy < height && scx >= 0 && scx < width) {
              const srcOff = (scy * width + scx) * 4;
              const wt = weights[cy * side + cx];
              r += data[srcOff] * wt;
              g += data[srcOff + 1] * wt;
              b += data[srcOff + 2] * wt;
            }
          }
        }

        // Clip results between 0 and 255
        oData[dstOff] = Math.min(255, Math.max(0, r));
        oData[dstOff + 1] = Math.min(255, Math.max(0, g));
        oData[dstOff + 2] = Math.min(255, Math.max(0, b));
        oData[dstOff + 3] = data[dstOff + 3]; // Preserve original Alpha
      }
    }

    ctx.putImageData(outputData, 0, 0);

    // Warmth, premium clarity contrast pop
    ctx.globalCompositeOperation = "soft-light";
    ctx.fillStyle = "rgba(255, 230, 200, 0.08)"; // Smart warm overlay
    ctx.fillRect(0, 0, width, height);
    ctx.globalCompositeOperation = "source-over";

  } catch (error) {
    // Fallback if getImageData throws due to security constraints
    console.warn("Enhanced fallback used.", error);
    ctx.filter = "contrast(115%) saturate(108%)";
    ctx.drawImage(img, 0, 0);
    ctx.filter = "none";
  }

  return canvas.toDataURL("image/png");
}

/**
 * Compresses an image data-url down to approximate KB target using quality steps.
 */
export async function compressImage(
  imageUrl: string,
  config: CompressionConfig
): Promise<string> {
  const img = await loadImage(imageUrl);
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not create 2d canvas context.");

  // For high-quality downscaling, we scale slightly down if image exceeds a huge resolution
  const MAX_RES = 1600;
  let w = img.naturalWidth;
  let h = img.naturalHeight;
  if (w > MAX_RES || h > MAX_RES) {
    if (w > h) {
      h = Math.round((h * MAX_RES) / w);
      w = MAX_RES;
    } else {
      w = Math.round((w * MAX_RES) / h);
      h = MAX_RES;
    }
  }

  canvas.width = w;
  canvas.height = h;
  ctx.drawImage(img, 0, 0, w, h);

  const format = config.format; // image/jpeg, image/png, image/webp
  
  // PNG doesn't support quality lossy compression directly in canvas.toDataURL
  if (format === "image/png") {
    return canvas.toDataURL("image/png");
  }

  // Iteratively adjust quality settings to target max file sizes
  let quality = config.quality / 100;
  let resultStr = canvas.toDataURL(format, quality);
  
  // Calculate size in KB: Base64 is ~1.33 times original size, let's estimate bytes
  let approxKB = getBase64SizeKB(resultStr);

  const targetKB = config.targetKB;
  if (approxKB > targetKB && targetKB > 5) {
    // If it's too big, try to step down quality
    for (let q = quality - 0.15; q >= 0.1; q -= 0.1) {
      const tempStr = canvas.toDataURL(format, q);
      const tempKB = getBase64SizeKB(tempStr);
      if (tempKB <= targetKB || q < 0.2) {
        resultStr = tempStr;
        break;
      }
    }
  }

  return resultStr;
}

/**
 * Helper to calculate KB from a base64 string length
 */
export function getBase64SizeKB(base64String: string): number {
  const cleanStr = base64String.replace(/^data:image\/\w+;base64,/, "");
  const sizeInBytes = Math.floor((cleanStr.length * 3) / 4);
  return sizeInBytes / 1024;
}

/**
 * Compiles a beautiful layout grid of multiple loaded pictures into a single masterpiece collage!
 * Supports Grid, Bento Box, Stacked, and Split layouts perfectly on Canvas.
 */
export async function createCollage(
  imageUrls: string[],
  collageStyle: CollageStyle
): Promise<string> {
  if (imageUrls.length === 0) return "";
  if (imageUrls.length === 1) return imageUrls[0];

  const loadedImages = await Promise.all(imageUrls.map((url) => loadImage(url)));
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not create collage canvas.");

  // Design Canvas target space (1200 x 800 standard 3:2 landscape canvas)
  const W = 1200;
  const H = 800;
  canvas.width = W;
  canvas.height = H;

  // Background: slate/neutral gray styling matching theme
  ctx.fillStyle = "#09090b"; // zinc-950
  ctx.fillRect(0, 0, W, H);

  const total = loadedImages.length;

  /**
   * Helper to draw cropped image inside target rectangles with subtle rounded corners
   */
  function drawCoverImage(img: HTMLImageElement, rx: number, ry: number, rw: number, rh: number) {
    ctx!.save();
    
    // Create sharp rounded clips
    const r = 12; // Radius
    ctx!.beginPath();
    ctx!.moveTo(rx + r, ry);
    ctx!.lineTo(rx + rw - r, ry);
    ctx!.quadraticCurveTo(rx + rw, ry, rx + rw, ry + r);
    ctx!.lineTo(rx + rw, ry + rh - r);
    ctx!.quadraticCurveTo(rx + rw, ry + rh, rx + rw - r, ry + rh);
    ctx!.lineTo(rx + r, ry + rh);
    ctx!.quadraticCurveTo(rx, ry + rh, rx, ry + rh - r);
    ctx!.lineTo(rx, ry + r);
    ctx!.quadraticCurveTo(rx, ry, rx + r, ry);
    ctx!.closePath();
    ctx!.clip();

    // Source coordinates calculations (object-fit cover equivalent)
    const sWidth = img.naturalWidth;
    const sHeight = img.naturalHeight;
    const imgRatio = sWidth / sHeight;
    const targetRatio = rw / rh;

    let sx = 0, sy = 0, sw = sWidth, sh = sHeight;
    if (imgRatio > targetRatio) {
      sw = sHeight * targetRatio;
      sx = (sWidth - sw) / 2;
    } else {
      sh = sWidth / targetRatio;
      sy = (sHeight - sh) / 2;
    }

    ctx!.drawImage(img, sx, sy, sw, sh, rx, ry, rw, rh);
    
    // Elegant border stroke
    ctx!.lineWidth = 2;
    ctx!.strokeStyle = "rgba(255, 255, 255, 0.12)";
    ctx!.stroke();

    ctx!.restore();
  }

  const gap = 16;

  if (collageStyle === "grid" || total === 2) {
    if (total === 2) {
      // Side-by-side splits
      const colW = (W - gap * 3) / 2;
      const rowH = H - gap * 2;
      drawCoverImage(loadedImages[0], gap, gap, colW, rowH);
      drawCoverImage(loadedImages[1], gap * 2 + colW, gap, colW, rowH);
    } else if (total === 3) {
      // 1 bold left, 2 stacked on the right
      const colW = (W - gap * 3) / 2;
      const rowSubH = (H - gap * 3) / 2;

      drawCoverImage(loadedImages[0], gap, gap, colW, H - gap * 2);
      drawCoverImage(loadedImages[1], gap * 2 + colW, gap, colW, rowSubH);
      drawCoverImage(loadedImages[2], gap * 2 + colW, gap * 2 + rowSubH, colW, rowSubH);
    } else {
      // 2x2 grid layout
      const colW = (W - gap * 3) / 2;
      const rowH = (H - gap * 3) / 2;

      drawCoverImage(loadedImages[0], gap, gap, colW, rowH);
      drawCoverImage(loadedImages[1], gap * 2 + colW, gap, colW, rowH);
      drawCoverImage(loadedImages[2], gap, gap * 2 + rowH, colW, rowH);
      // fallback to original if fourth does not exist
      drawCoverImage(loadedImages[3] || loadedImages[0], gap * 2 + colW, gap * 2 + rowH, colW, rowH);
    }
  } else if (collageStyle === "classic-bento") {
    // Elegant asymmetric visual rhythm: One massive central feature, flanked by siblings
    if (total >= 3) {
      const leftW = Math.round(W * 0.6) - gap;
      const rightW = W - leftW - gap * 3;
      const rightH = (H - gap * 3) / 2;

      drawCoverImage(loadedImages[0], gap, gap, leftW, H - gap * 2);
      drawCoverImage(loadedImages[1], leftW + gap * 2, gap, rightW, rightH);
      drawCoverImage(loadedImages[2], leftW + gap * 2, rightH + gap * 2, rightW, rightH);
    } else {
      // Fallback
      const colW = (W - gap * 3) / 2;
      drawCoverImage(loadedImages[0], gap, gap, colW, H - gap * 2);
      drawCoverImage(loadedImages[1], gap * 2 + colW, gap, colW, H - gap * 2);
    }
  } else if (collageStyle === "stacked") {
    // Rows top list
    const rh = (H - gap * (total + 1)) / total;
    for (let i = 0; i < total; i++) {
      drawCoverImage(loadedImages[i], gap, gap * (i + 1) + rh * i, W - gap * 2, rh);
    }
  } else if (collageStyle === "split") {
    // Sleek column splits for all pictures
    const colW = (W - gap * (total + 1)) / total;
    for (let i = 0; i < total; i++) {
      drawCoverImage(loadedImages[i], gap * (i + 1) + colW * i, gap, colW, H - gap * 2);
    }
  }

  return canvas.toDataURL("image/png");
}
