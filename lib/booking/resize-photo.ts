import { PHOTO_MAX_BYTES, PHOTO_MAX_SIDE } from "./services";

/** Thrown when a file cannot be read as an image, or stays too large even after shrinking. */
export class PhotoError extends Error {
  constructor(public reason: "unreadable" | "too_large") {
    super(reason);
  }
}

function encode(canvas: HTMLCanvasElement, type: string, quality: number) {
  return new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
}

/**
 * Shrinks a photo in the browser before it is uploaded: at most
 * PHOTO_MAX_SIDE pixels on its longest side, as WebP (or JPEG where the
 * browser cannot write WebP), turned the right way up. A phone photo of
 * several megabytes becomes a few hundred kilobytes, so uploads are quick on
 * mobile data and no paid image service is needed.
 */
export async function resizePhoto(file: File, maxSide = PHOTO_MAX_SIDE): Promise<Blob> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new PhotoError("unreadable");
  }
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d");
  if (!context) throw new PhotoError("unreadable");
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  // Some browsers cannot write WebP and quietly return PNG instead; JPEG is then the smaller choice.
  let blob = await encode(canvas, "image/webp", 0.82);
  if (!blob || blob.type !== "image/webp") blob = await encode(canvas, "image/jpeg", 0.85);
  if (!blob) throw new PhotoError("unreadable");
  if (blob.size > PHOTO_MAX_BYTES) throw new PhotoError("too_large");
  return blob;
}
