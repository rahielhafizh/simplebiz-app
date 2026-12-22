import { isValidPhone, MAX_ADDRESS, normalizePhone } from '../domain/profile.js';
import { isUnknownAccount, PHOTO_FAILED } from './authErrors.js';

const createAuthService = ({ auth, profiles }) => {
  const loadStore = async (user) => {
    try {
      const profile = await profiles.find(user.uid);

      return {
        storeName: profile?.umkm || user.email,
        photoSrc: profile?.photoSrc ?? '',
        phone: profile?.phone ?? '',
        address: profile?.address ?? '',
      };
    } catch (error) {
      console.error('Profil gagal dimuat:', error);

      return {
        storeName: user.email, photoSrc: '', phone: '', address: '',
      };
    }
  };

  const savePhoto = async (userId, file) => {
    try {
      return await profiles.uploadPhoto(userId, file);
    } catch (cause) {
      throw Object.assign(new Error('Foto gagal disimpan', { cause }), { code: PHOTO_FAILED });
    }
  };

  let session = null;

  return {
    login: (email, password) => auth.signIn(email, password),
    register: async ({
      name, umkm, email, password,
    }) => {
      const user = await auth.signUp(email, password);

      await profiles.save(user.uid, { name, umkm });
    },
    logout: async () => {
      await auth.signOut();
      session = null;
    },
    getSession: async () => {
      const user = await auth.getUser();

      if (!user) return null;

      if (session?.userId !== user.uid) {
        session = { userId: user.uid, email: user.email, ...await loadStore(user) };
      }

      return session;
    },

    getProfile: async (userId) => {
      const profile = await profiles.find(userId);

      return {
        name: profile?.name ?? '',
        umkm: profile?.umkm ?? '',
        phone: profile?.phone ?? '',
        address: profile?.address ?? '',
        photoSrc: profile?.photoSrc ?? '',
      };
    },

    updateProfile: async (userId, {
      name, umkm, phone, address, photoFile, removePhoto,
    }) => {
      const changes = { name: name.trim(), umkm: umkm.trim() };

      if (phone !== undefined) changes.phone = normalizePhone(phone);
      if (address !== undefined) changes.address = address.trim().slice(0, MAX_ADDRESS);
      if (!changes.name || !changes.umkm) throw new Error('Nama dan nama toko wajib diisi.');
      if (!isValidPhone(changes.phone ?? '')) throw new Error('Nomor HP tidak valid.');

      if (photoFile) changes.photoSrc = await savePhoto(userId, photoFile);
      else if (removePhoto) changes.photoSrc = '';

      await profiles.update(userId, changes);
      session = null;
    },

    changePassword: (currentPassword, newPassword) => auth.changePassword(currentPassword, newPassword),

    requestEmailChange: (password, newEmail) => auth.requestEmailChange(password, newEmail),

    deleteAccount: async (userId, password) => {
      await auth.confirmPassword(password);
      await profiles.removeStore(userId);
      await auth.deleteAccount();
      session = null;
    },

    requestPasswordReset: async (email) => {
      try {
        await auth.sendPasswordReset(email);
      } catch (error) {
        if (!isUnknownAccount(error)) throw error;
      }
    },
  };
};

export default createAuthService;
