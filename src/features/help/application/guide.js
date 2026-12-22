const KEY = 'simplebiz:guide';

const createGuide = (getStorage = () => window.localStorage) => {
  const keyOf = (userId) => `${KEY}:${userId}`;

  const read = (userId) => {
    try {
      return getStorage().getItem(keyOf(userId));
    } catch (error) {
      console.error('Panduan tidak tersedia:', error);
      return 'done';
    }
  };

  const write = (userId, status) => {
    try {
      getStorage().setItem(keyOf(userId), status);
    } catch (error) {
      console.error('Panduan tidak tersimpan:', error);
    }
  };

  return {
    stepFor: (userId, productCount) => {
      const status = read(userId);

      if (status === 'done') return 0;

      if (!productCount) {
        write(userId, 'active');
        return 1;
      }

      if (status === 'sold') return 3;

      return status === 'active' ? 2 : 0;
    },
    isActive: (userId) => read(userId) === 'active',
    recordSale: (userId) => { if (read(userId) === 'active') write(userId, 'sold'); },
    finish: (userId) => write(userId, 'done'),
    clear: (userId) => {
      try {
        getStorage().removeItem(keyOf(userId));
      } catch (error) {
        console.error('Panduan tidak terhapus:', error);
      }
    },
    restart: (userId) => write(userId, 'active'),
  };
};

export default createGuide;
