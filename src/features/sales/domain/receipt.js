import { formatRupiah } from '../../../shared/lib/currency.js';
import { formatDate, formatTime } from '../../../shared/lib/date.js';
import { isDebt, totalOfTransaction } from './transaction.js';

const paymentOf = (transaction, total) => {
  const { cash, customerName, debt } = transaction;

  if (isDebt(transaction)) {
    return [cash > 0 && ['Uang diterima', formatRupiah(cash)], [`Hutang ${customerName}`, formatRupiah(debt)]].filter(Boolean);
  }

  return cash === undefined ? [] : [['Uang diterima', formatRupiah(cash)], ['Kembalian', formatRupiah(cash - total)]];
};

export const buildReceipt = ({ store, date, transaction }) => {
  const total = totalOfTransaction(transaction);
  const { createdAt } = transaction;

  return {
    storeName: store.storeName,
    details: [store.address, store.phone].filter(Boolean),
    when: [formatDate(date), createdAt && formatTime(createdAt)].filter(Boolean),
    items: transaction.products.map(({
      productName, price, quantity, totalPrice,
    }) => ({ name: productName, detail: `${quantity} × ${formatRupiah(price)}`, total: formatRupiah(totalPrice) })),
    total: formatRupiah(total),
    payment: paymentOf(transaction, total),
  };
};

export const receiptText = (receipt) => [
  receipt.storeName,
  ...receipt.details,
  receipt.when.join(', '),
  '',
  ...receipt.items.flatMap(({ name, detail, total }) => [name, `${detail} = ${total}`]),
  '',
  `Total: ${receipt.total}`,
  ...receipt.payment.map(([label, value]) => `${label}: ${value}`),
  '',
  'Terima kasih',
].join('\n');
