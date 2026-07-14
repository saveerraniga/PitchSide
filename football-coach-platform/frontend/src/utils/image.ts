/**
 * Reads an image file, scales it down so neither dimension exceeds
 * `maxDimension`, and returns it as a compressed JPEG data URL.
 *
 * This runs entirely in the browser (via a hidden <canvas>) — nothing is
 * uploaded until the resulting data URL is saved with the rest of the
 * profile form. Keeping images small client-side matters here since
 * they're stored as text directly in the database rather than a separate
 * file host — see docs/ROADMAP.md for the plan to move to real object
 * storage (S3/R2/Supabase) once that's worth the added setup.
 */
export function resizeImageToDataUrl(
  file: File,
  maxDimension = 500,
  quality = 0.82
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("Please choose an image file."));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Couldn't read that file."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("That doesn't look like a valid image."));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          if (width >= height) {
            height = Math.round((height / width) * maxDimension);
            width = maxDimension;
          } else {
            width = Math.round((width / height) * maxDimension);
            height = maxDimension;
          }
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Couldn't process that image in this browser."));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}
