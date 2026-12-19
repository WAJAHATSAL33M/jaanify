/**
 * Client-side image compression helper.
 * Compresses selected image files into compact JPEG data URLs so profile photos,
 * cover banners, chat image attachments, and KYC verification snapshots save
 * reliably to Firestore without requiring external Firebase Storage CORS setup.
 */

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.decoding = "async";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Unsupported or corrupted image file."));
    image.src = src;
  });
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Could not read image file."));
    };
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.readAsDataURL(file);
  });
}

function renderToJpegDataUrl(
  source: CanvasImageSource,
  width: number,
  height: number,
  quality: number
): string {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Could not process image on this browser.");
  }
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", quality);
}

export async function compressImageFileToDataUrl(
  file: File,
  options: { maxWidth: number; maxHeight: number; quality?: number; maxChars?: number }
): Promise<string> {
  const hasImageMime = file.type.startsWith("image/");
  const hasImageExt = /\.(jpe?g|png|webp|gif|bmp|avif|heic|heif)$/i.test(file.name);
  if (!hasImageMime && !hasImageExt) {
    throw new Error("Please select an image file (JPG, PNG, or WebP).");
  }
  if (file.size > 30 * 1024 * 1024) {
    throw new Error("Image is too large (maximum 30 MB before compression).");
  }

  let objectUrl: string | null = null;
  let img: HTMLImageElement;
  try {
    if (typeof URL !== "undefined" && typeof URL.createObjectURL === "function") {
      try {
        objectUrl = URL.createObjectURL(file);
        img = await loadImageElement(objectUrl);
      } catch {
        if (objectUrl) {
          URL.revokeObjectURL(objectUrl);
          objectUrl = null;
        }
        const dataUrl = await readFileAsDataUrl(file);
        img = await loadImageElement(dataUrl);
      }
    } else {
      const dataUrl = await readFileAsDataUrl(file);
      img = await loadImageElement(dataUrl);
    }

    const naturalWidth = img.naturalWidth || img.width;
    const naturalHeight = img.naturalHeight || img.height;
    if (!naturalWidth || !naturalHeight) {
      throw new Error("Could not determine image dimensions. Try another photo.");
    }

    const baseRatio = Math.min(1, options.maxWidth / naturalWidth, options.maxHeight / naturalHeight);
    const maxChars = options.maxChars ?? 240_000;
    const initialQuality = Math.min(0.92, Math.max(0.4, options.quality ?? 0.8));

    const scaleSteps = [1, 0.78, 0.62, 0.48, 0.36, 0.26];
    let lastOutput = "";

    for (const scale of scaleSteps) {
      const width = Math.max(1, Math.round(naturalWidth * baseRatio * scale));
      const height = Math.max(1, Math.round(naturalHeight * baseRatio * scale));
      let quality = initialQuality;

      while (quality >= 0.32) {
        const candidate = renderToJpegDataUrl(img, width, height, quality);
        lastOutput = candidate;
        if (candidate.length <= maxChars) {
          return candidate;
        }
        quality = Number((quality - 0.14).toFixed(2));
      }
    }

    if (lastOutput && lastOutput.length <= maxChars) {
      return lastOutput;
    }
    throw new Error("Image is still too large after compression. Try a smaller photo.");
  } finally {
    if (objectUrl && typeof URL !== "undefined" && typeof URL.revokeObjectURL === "function") {
      URL.revokeObjectURL(objectUrl);
    }
  }
}
