const createProfileRepository = ({ documents }) => ({
  find: (userId) => documents.get(`users/${userId}`),
  save: (userId, { name, umkm }) => documents.set(`users/${userId}`, { name, umkm }),
});

export default createProfileRepository;
