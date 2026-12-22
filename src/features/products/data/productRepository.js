import { keepSaved } from '../../../shared/lib/saveError.js';
import { isSameProduct } from '../domain/product.js';

const createProductRepository = ({ documents, files }) => {
  const pathOf = (userId, productId) => `users/${userId}/products/${productId}`;

  return {
    watchAll: (userId, onProducts, onError) => documents.watch(
      `users/${userId}/products`,
      (items) => onProducts(items.map(({ data }) => data)),
      onError,
    ),
    create: async (userId, product) => (await documents.transform(
      pathOf(userId, product.id),
      (saved) => (saved ? keepSaved(saved, product, isSameProduct) : product),
    ))[0],
    update: (userId, productId, changes) => documents.update(pathOf(userId, productId), changes),
    remove: (userId, productId) => documents.remove(pathOf(userId, productId)),
    uploadImage: (userId, productId, file) => files.upload(pathOf(userId, productId), file),
  };
};

export default createProductRepository;
