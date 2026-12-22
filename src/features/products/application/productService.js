import createAttempts from '../../../shared/lib/attempts.js';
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

  const attempts = createAttempts(generateId);
  let live = null;

  const changeLive = (userId, change) => {
    if (live?.userId === userId && live.items) live.items = change(live.items);
  };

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

      const product = await attempts.run(userId, async (id) => {
        const imageSrc = imageFile ? await savePhoto(userId, id, imageFile) : '';

        return products.create(userId, {
          id, name, price: String(price), imageSrc, createdAt: now(),
        });
      });

      changeLive(userId, (items) => [...items.filter(({ id }) => id !== product.id), product]);
    },

    update: async (userId, productId, { name, price, imageFile }) => {
      assertValid({ name, price });

      const changes = { name, price: String(price) };

      if (imageFile) changes.imageSrc = await savePhoto(userId, productId, imageFile);

      await products.update(userId, productId, changes);
      changeLive(userId, (items) => items.map((item) => (item.id === productId ? { ...item, ...changes } : item)));
    },

    remove: async (userId, productId) => {
      await products.remove(userId, productId);
      changeLive(userId, (items) => items.filter(({ id }) => id !== productId));
    },
  };
};

export default createProductService;
