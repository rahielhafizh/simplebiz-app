const MAX_LENGTH = 20 * 1024;
const SIDES = [480, 400, 320, 240, 160];
const QUALITIES = [0.85, 0.75, 0.65, 0.55, 0.45];

const draw = (image, maxSide) => {
  const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');

  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));

  const context = canvas.getContext('2d');

  context.imageSmoothingQuality = 'high';
  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);

  return canvas;
};

const encode = (canvas, quality) => {
  const webp = canvas.toDataURL('image/webp', quality);

  return webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', quality);
};

const compress = (image) => {
  for (let side = 0; side < SIDES.length; side += 1) {
    const canvas = draw(image, SIDES[side]);

    for (let step = 0; step < QUALITIES.length; step += 1) {
      const result = encode(canvas, QUALITIES[step]);

      if (result.length <= MAX_LENGTH) return result;
    }
  }

  throw new Error('Foto tidak bisa dikompres');
};

const photoToDataUrl = async (file) => {
  const image = await createImageBitmap(file);

  try {
    return compress(image);
  } finally {
    image.close();
  }
};

export default photoToDataUrl;
