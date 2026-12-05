export interface CompressedImage {
  blob: Blob
  width: number
  height: number
}

/**
 * Downscale and re-encode a camera photo before storing it. A 12 MP phone photo (~4 MB)
 * becomes ~200–400 KB, which keeps uploads fast on weak networks and stays inside the
 * garage's storage quota (M5).
 */
export async function compressImage(
  file: Blob,
  { maxSize = 1600, quality = 0.8 }: { maxSize?: number; quality?: number } = {},
): Promise<CompressedImage> {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height))
  const width = Math.round(bitmap.width * scale)
  const height = Math.round(bitmap.height * scale)

  const canvas = new OffscreenCanvas(width, height)
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas not supported')
  ctx.drawImage(bitmap, 0, 0, width, height)
  bitmap.close()

  const blob = await canvas.convertToBlob({ type: 'image/webp', quality })
  return { blob, width, height }
}
