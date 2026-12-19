const pathOf = (userId) => `users/${userId}`;

const createProfileRepository = ({ documents, files }) => ({
  find: (userId) => documents.get(pathOf(userId)),
  save: (userId, { name, umkm }) => documents.set(pathOf(userId), { name, umkm }),
  update: (userId, changes) => documents.transform(pathOf(userId), (profile) => ({ ...profile, ...changes })),
  uploadPhoto: (userId, file) => files.upload(`${pathOf(userId)}/profile`, file),
});

export default createProfileRepository;
