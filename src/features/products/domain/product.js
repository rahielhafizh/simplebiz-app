/** Harga tersimpan sebagai teks di database, jadi ubah ke angka hanya saat menghitung. */
export const priceOf = (product) => Number(product.price) || 0;

export const sortByName = (products) => [...products].sort((a, b) => a.name.localeCompare(b.name));

export const filterByName = (products, text) => {
  const keyword = text.trim().toLowerCase();
  return products.filter((product) => product.name.toLowerCase().includes(keyword));
};

export const isValidProduct = ({ name, price }) => name.trim() !== '' && Number(price) > 0;

const randomPart = () => Math.random().toString(36).substring(2, 15);
export const generateProductId = () => randomPart() + randomPart();
