const pathOf = (userId) => `users/${userId}`;

const createProfileRepository = ({ documents, files, collections }) => ({
  find: (userId) => documents.get(pathOf(userId)),
  save: (userId, { name, umkm }) => documents.set(pathOf(userId), { name, umkm }),
  update: (userId, changes) => documents.transform(pathOf(userId), (profile) => ({ ...profile, ...changes })),
  removeStore: async (userId) => {
    await Promise.all(collections.map((name) => documents.removeAll(`${pathOf(userId)}/${name}`)));
    await documents.remove(pathOf(userId));
  },
  uploadPhoto: (userId, file) => files.upload(`${pathOf(userId)}/profile`, file),
});

export default createProfileRepository;
