import { generateProductId, isValidProduct, sortByName } from '../domain/product.js';

// createdAt menyimpan jam dinding Jakarta, apa pun zona waktu perangkat.
const jakartaNow = () => new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Jakarta' }));

const assertValid = (input) => {
  if (!isValidProduct(input)) throw new Error('Nama dan harga produk wajib diisi.');
};

export const PHOTO_FAILED = 'product/photo-failed';

const createProductService = ({ products, generateId = generateProductId, now = jakartaNow }) => {
  const savePhoto = async (userId, productId, file) => {
    try {
      return await products.uploadImage(userId, productId, file);
    } catch (cause) {
      throw Object.assign(new Error('Foto gagal disimpan', { cause }), { code: PHOTO_FAILED });
    }
  };

  return {
    list: async (userId) => sortByName(await products.findAll(userId)),

    /** Foto opsional: tanpa berkas, imageSrc disimpan sebagai teks kosong. */
    create: async (userId, { name, price, imageFile }) => {
      assertValid({ name, price });
      const id = generateId();
      const imageSrc = imageFile ? await savePhoto(userId, id, imageFile) : '';
      await products.create(userId, {
        id, name, price: String(price), imageSrc, createdAt: now(),
      });
    },

    /** Tanpa berkas baru, foto yang tersimpan tidak disentuh. */
    update: async (userId, productId, { name, price, imageFile }) => {
      assertValid({ name, price });
      const changes = { name, price: String(price) };
      if (imageFile) changes.imageSrc = await savePhoto(userId, productId, imageFile);
      await products.update(userId, productId, changes);
    },

    remove: (userId, productId) => products.remove(userId, productId),
  };
};

export default createProductService;
