const MAX_SIDE = 480;
const QUALITY = 0.8;

/**
 * Mengecilkan foto menjadi teks data URL (biasanya puluhan KB), sehingga muat di
 * dokumen Firestore yang dibatasi 1 MB. Dipakai karena Cloud Storage memerlukan paket Blaze.
 */
const photoToDataUrl = async (file) => {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));

  const context = canvas.getContext('2d');
  // JPEG tidak mengenal transparansi; tanpa alas putih, latar PNG transparan menjadi hitam.
  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  return canvas.toDataURL('image/jpeg', QUALITY);
};

export default photoToDataUrl;
