const MESSAGES = {
  'auth/invalid-credential': 'Email atau password salah.',
  'auth/invalid-login-credentials': 'Email atau password salah.',
  'auth/user-not-found': 'Email atau password salah.',
  'auth/wrong-password': 'Email atau password salah.',
  'auth/invalid-email': 'Format email tidak valid.',
  'auth/email-already-in-use': 'Email ini sudah terdaftar.',
  'auth/weak-password': 'Password minimal 6 karakter.',
  'auth/too-many-requests': 'Terlalu banyak percobaan. Coba lagi beberapa saat lagi.',
  'auth/network-request-failed': 'Tidak ada koneksi internet.',
};

export const PHOTO_FAILED = 'profile/photo-failed';

const WRONG_PASSWORD = ['auth/invalid-credential', 'auth/invalid-login-credentials', 'auth/wrong-password'];

export const isWrongPassword = (error) => WRONG_PASSWORD.includes(error?.code);

export const isUnknownAccount = (error) => error?.code === 'auth/user-not-found';

const describeAuthError = (error, fallback) => MESSAGES[error?.code] ?? fallback;

export default describeAuthError;
