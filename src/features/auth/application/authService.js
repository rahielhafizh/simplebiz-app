const createAuthService = ({ auth, profiles }) => {
  const loadStoreName = async (user) => {
    try {
      return (await profiles.find(user.uid))?.umkm || user.email;
    } catch (error) {
      console.error('Profil gagal dimuat:', error);
      return user.email;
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
    /** Mengembalikan null bila belum masuk. */
    getSession: async () => {
      const user = await auth.getUser();
      if (!user) return null;
      if (session?.userId !== user.uid) {
        session = { userId: user.uid, email: user.email, storeName: await loadStoreName(user) };
      }
      return session;
    },
  };
};

export default createAuthService;
