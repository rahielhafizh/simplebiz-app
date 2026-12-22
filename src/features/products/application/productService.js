import { generateProductId, isValidProduct, sortByName } from '../domain/product.js';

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

  let live = null;

  const watch = (userId) => {
    live?.stop?.();

    const current = { userId };

    live = current;

    current.ready = new Promise((resolve, reject) => {
      current.stop = products.watchAll(userId, (items) => {
        resolve();
        current.items = items;
      }, (error) => {
        reject(error);
        if (live === current) live = null;
      });
    });

    return current;
  };

  return {
    list: async (userId) => {
      const current = live?.userId === userId ? live : watch(userId);

      await current.ready;
      return sortByName(current.items);
    },

    create: async (userId, { name, price, imageFile }) => {
      assertValid({ name, price });

      const id = generateId();
      const imageSrc = imageFile ? await savePhoto(userId, id, imageFile) : '';

      await products.create(userId, {
        id, name, price: String(price), imageSrc, createdAt: now(),
      });
    },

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
