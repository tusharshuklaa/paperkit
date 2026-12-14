const LOGO_MAX_BYTES = 1_000_000;

// SVG is refused on purpose: it can carry scripts and react-pdf cannot draw it.
export function checkLogoFile(file: { type: string; size: number }): string | null {
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type))
    return 'Use a PNG, JPEG or WebP image.';
  if (file.size === 0) return 'That image is empty.';
  if (file.size > LOGO_MAX_BYTES) return 'Use an image under 1 MB.';
  return null;
}
