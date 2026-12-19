import { formatRupiah } from '../../../shared/lib/currency.js';
import { formatDate, formatTime } from '../../../shared/lib/date.js';
import { totalOfTransaction } from './transaction.js';

export const buildReceipt = ({ store, date, transaction }) => {
  const total = totalOfTransaction(transaction);
  const { cash, createdAt } = transaction;
  return {
    storeName: store.storeName,
    details: [store.address, store.phone].filter(Boolean),
    when: [formatDate(date), createdAt && formatTime(createdAt)].filter(Boolean).join(', '),
    items: transaction.products.map(({
      productName, price, quantity, totalPrice,
    }) => ({ name: productName, detail: `${quantity} x ${formatRupiah(price)}`, total: formatRupiah(totalPrice) })),
    total: formatRupiah(total),
    payment: cash === undefined ? [] : [
      ['Uang diterima', formatRupiah(cash)], ['Kembalian', formatRupiah(cash - total)],
    ],
  };
};

export const receiptText = (receipt) => [
  receipt.storeName,
  ...receipt.details,
  receipt.when,
  '',
  ...receipt.items.flatMap(({ name, detail, total }) => [name, `${detail} = ${total}`]),
  '',
  `Total: ${receipt.total}`,
  ...receipt.payment.map(([label, value]) => `${label}: ${value}`),
  '',
  'Terima kasih',
].join('\n');
