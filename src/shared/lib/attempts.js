import { ALREADY_SAVED } from './saveError.js';

const createAttempts = (createId) => {
  const ids = new Map();

  return {
    run: async (key, save) => {
      if (!ids.has(key)) ids.set(key, createId());

      const id = ids.get(key);
      const finish = () => { if (ids.get(key) === id) ids.delete(key); };

      try {
        const result = await save(id);

        finish();
        return result;
      } catch (error) {
        if (error.code === ALREADY_SAVED) finish();
        throw error;
      }
    },
  };
};

export default createAttempts;
