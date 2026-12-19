const createProductRepository = ({ documents, files }) => {
  const pathOf = (userId, productId) => `users/${userId}/products/${productId}`;

  return {
    findAll: async (userId) => (await documents.list(`users/${userId}/products`)).map(({ data }) => data),
    create: (userId, product) => documents.set(pathOf(userId, product.id), product),
    update: (userId, productId, changes) => documents.update(pathOf(userId, productId), changes),
    remove: (userId, productId) => documents.remove(pathOf(userId, productId)),
    uploadImage: (userId, productId, file) => files.upload(pathOf(userId, productId), file),
  };
};

export default createProductRepository;
