import { checkLogoFile } from './check-logo-file';
import { LOGO_DATA_URL_LIMIT } from './logo-data-url-limit';

const MAX_SIDE_PX = 400;

function drawGrayscale(image: ImageBitmap, maxSide: number): string {
  const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const context = canvas.getContext('2d');
  if (!context) throw new Error('This browser cannot prepare the logo.');
  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < pixels.data.length; i += 4) {
    const gray =
      0.299 * (pixels.data[i] ?? 0) +
      0.587 * (pixels.data[i + 1] ?? 0) +
      0.114 * (pixels.data[i + 2] ?? 0);
    // Ink on transparent paper, so the logo takes the receipt's paper colour.
    pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = 0;
    pixels.data[i + 3] = 255 - gray;
  }
  context.putImageData(pixels, 0, 0);
  return canvas.toDataURL('image/png');
}

// Grayscale ink-on-transparent PNG data URL, at most 400 px on the long side, small enough for browser storage.
export async function processLogo(file: File): Promise<string> {
  const problem = checkLogoFile(file);
  if (problem) throw new Error(problem);
  let image: ImageBitmap;
  try {
    image = await createImageBitmap(file);
  } catch {
    throw new Error('That image could not be opened.');
  }
  for (const side of [MAX_SIDE_PX, 250, 150]) {
    const url = drawGrayscale(image, side);
    if (url.length <= LOGO_DATA_URL_LIMIT) return url;
  }
  throw new Error('That image is too detailed to store. Try a simpler logo.');
}
