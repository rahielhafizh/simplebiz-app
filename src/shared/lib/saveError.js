export const ALREADY_SAVED = 'save/already-saved';
export const OFFLINE = 'save/offline';
export const TIMEOUT = 'save/timeout';

export const saveError = (code, message, details) => Object.assign(new Error(message), { code, ...details });

export const keepSaved = (saved, record, isSame) => {
  if (!isSame(saved, record)) throw saveError(ALREADY_SAVED, 'Catatan sebelumnya sudah tersimpan.', { saved });

  return saved;
};

export const describeFailure = (error, fallback) => (error.code === OFFLINE
  ? 'Tidak ada internet. Belum tersimpan.'
  : fallback);

export const describeUnsure = (error, action = 'Simpan') => describeFailure(
  error,
  `Belum pasti tersimpan. Ketuk ${action} lagi.`,
);
