import { formatTime } from '../../../shared/lib/date.js';
import { isCanceled } from '../../sales/index.js';

const HEADER = ['Tanggal', 'Jam', 'Transaksi', 'Barang', 'Harga', 'Jumlah', 'Total'];
const BOM = '\uFEFF';

const cell = (value) => {
  if (typeof value === 'number') return String(value);
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return /[;"\r\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
};

const rowsOf = ({ date, history }) => history.flatMap((transaction, index) => (isCanceled(transaction)
  ? []
  : transaction.products.map((product) => [
    date,
    transaction.createdAt ? formatTime(transaction.createdAt) : '',
    index + 1,
    product.productName,
    Number(product.price) || 0,
    product.quantity || 0,
    product.totalPrice || 0,
  ])));

const toCsv = (report) => {
  const rows = [HEADER, ...report.days.flatMap(rowsOf), ['', '', '', 'Total', '', report.quantity, report.revenue]];
  return BOM + rows.map((row) => row.map(cell).join(';')).join('\r\n');
};

export default toCsv;
