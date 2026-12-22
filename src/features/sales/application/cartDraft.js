const KEY = 'simplebiz:cart';

const createCartDraft = (getStorage = () => window.sessionStorage) => {
  const attempt = (action) => {
    try {
      return action(getStorage());
    } catch (error) {
      console.error('Keranjang sementara tidak tersedia:', error);
      return null;
    }
  };

  const clear = () => attempt((storage) => storage.removeItem(KEY));

  return {
    clear,
    save: (userId, cart) => {
      if (!cart.length) return clear();

      const items = cart.map(({ product, quantity }) => ({ id: product.id, quantity }));

      return attempt((storage) => storage.setItem(KEY, JSON.stringify({ userId, items })));
    },
    load: (userId, products) => {
      const draft = attempt((storage) => JSON.parse(storage.getItem(KEY)));

      if (draft?.userId !== userId) return { cart: [], hasMissing: false };

      const cart = draft.items
        .map(({ id, quantity }) => ({ product: products.find((product) => product.id === id), quantity }))
        .filter(({ product }) => product);

      return { cart, hasMissing: cart.length < draft.items.length };
    },
  };
};

export default createCartDraft;
