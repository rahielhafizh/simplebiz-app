const KEY = "simplebiz:pending-sale";

const createPendingSale = (getStorage = () => window.sessionStorage) => {
  const attempt = (action) => {
    try {
      return action(getStorage());
    } catch (error) {
      console.error("Penjualan tertunda tidak tersedia:", error);
      return null;
    }
  };

  let latest = null;

  return {
    load: (userId) => {
      latest ??= attempt((storage) => JSON.parse(storage.getItem(KEY)));

      return latest?.userId === userId ? latest.sale : null;
    },
    save: (userId, sale) => {
      latest = { userId, sale };
      attempt((storage) => storage.setItem(KEY, JSON.stringify(latest)));
    },
    clear: () => {
      latest = null;
      attempt((storage) => storage.removeItem(KEY));
    },
  };
};

export default createPendingSale;
