// Lecture des photos du téléphone (orientation respectée) vers un canvas de taille raisonnable.
export async function loadPhoto(file, maxSide = 2800) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const k = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    c.getContext('2d', { willReadFrequently: true }).drawImage(img, 0, 0, c.width, c.height);
    return c;
  } finally { URL.revokeObjectURL(url); }
}
export const shrinkPhoto = async (file, side) => (await loadPhoto(file, side)).toDataURL('image/jpeg', 0.8);
export const pixels = c => c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, c.width, c.height);
export function toCanvas({ data, width, height }) {
  const c = document.createElement('canvas');
  c.width = width; c.height = height;
  c.getContext('2d').putImageData(new ImageData(data, width, height), 0, 0);
  return c;
}
export function resized(src, maxSide) {
  const k = Math.min(1, maxSide / Math.max(src.width, src.height)), c = document.createElement('canvas');
  c.width = Math.round(src.width * k); c.height = Math.round(src.height * k);
  c.getContext('2d', { willReadFrequently: true }).drawImage(src, 0, 0, c.width, c.height);
  return c;
}
export const toJpeg = (c, q = 0.82) => new Promise((ok, ko) => c.toBlob(async b => b ? ok(new Uint8Array(await b.arrayBuffer())) : ko(new Error('Image impossible à enregistrer')), 'image/jpeg', q));
