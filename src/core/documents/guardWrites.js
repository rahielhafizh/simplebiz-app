import { OFFLINE, saveError, TIMEOUT } from '../../shared/lib/saveError.js';

const LIMITED = ['set', 'update', 'remove', 'transform', 'transformAll'];
const WRITES = [...LIMITED, 'removeAll'];

const isConnected = () => globalThis.window?.navigator?.onLine !== false;

const withLimit = (promise, limitMs) => {
  let timer;

  const expired = new Promise((_, reject) => {
    timer = setTimeout(() => reject(saveError(TIMEOUT, 'Penyimpanan terlalu lama.')), limitMs);
  });

  return Promise.race([promise, expired]).finally(() => clearTimeout(timer));
};

const guardWrites = (documents, { limitMs = 10000 } = {}) => {
  const guard = (name) => async (...args) => {
    if (!WRITES.includes(name)) return documents[name](...args);
    if (!isConnected()) throw saveError(OFFLINE, 'Tidak ada internet.');

    const writing = documents[name](...args);

    return LIMITED.includes(name) ? withLimit(writing, limitMs) : writing;
  };

  return {
    ...Object.fromEntries(Object.keys(documents).map((name) => [name, guard(name)])),
    watch: (...args) => documents.watch(...args),
  };
};

export default guardWrites;
