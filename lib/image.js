// Runs entirely in the browser: shrink, remove the background, crop tight to the garment.
async function bitmap(blob) {
  return createImageBitmap(blob, { imageOrientation: 'from-image' });
}
function toBlob(canvas, type, q) {
  return new Promise((resolve) => canvas.toBlob(resolve, type, q));
}
async function downscale(file, max, type = 'image/jpeg') {
  const bmp = await bitmap(file);
  const s = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * s);
  c.height = Math.round(bmp.height * s);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  return toBlob(c, type, 0.9);
}
async function trimToPng(blob, max) {
  const bmp = await bitmap(blob);
  const c = document.createElement('canvas');
  c.width = bmp.width;
  c.height = bmp.height;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(bmp, 0, 0);
  const { data, width, height } = ctx.getImageData(0, 0, c.width, c.height);
  let x0 = width, y0 = height, x1 = 0, y1 = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] > 24) {
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
  }
  if (x1 <= x0 || y1 <= y0) return blob;
  const pad = Math.round(Math.max(x1 - x0, y1 - y0) * 0.03);
  x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad);
  x1 = Math.min(width - 1, x1 + pad); y1 = Math.min(height - 1, y1 + pad);
  const w = x1 - x0 + 1, h = y1 - y0 + 1;
  const s = Math.min(1, max / Math.max(w, h));
  const out = document.createElement('canvas');
  out.width = Math.round(w * s);
  out.height = Math.round(h * s);
  out.getContext('2d').drawImage(c, x0, y0, w, h, 0, 0, out.width, out.height);
  return toBlob(out, 'image/png');
}

// Returns { blob, cleaned }. If background removal fails the original (resized) photo is used.
export async function cutout(file) {
  try {
    const { removeBackground } = await import('@imgly/background-removal');
    const small = await downscale(file, 1400);
    const out = await removeBackground(small, { output: { format: 'image/png' } });
    return { blob: await trimToPng(out, 900), cleaned: true };
  } catch (e) {
    console.error('Background removal failed', e);
    return { blob: await downscale(file, 900), cleaned: false };
  }
}
