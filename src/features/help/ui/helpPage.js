import accountLink from '../../../shared/ui/accountLink.js';
import onAction from '../../../shared/ui/actions.js';
import { chip } from '../../../shared/ui/components.js';
import { html, render } from '../../../shared/ui/html.js';
import icon from '../../../shared/ui/icon.js';

const TOPICS = [
  {
    iconName: 'receipt',
    title: 'Mencatat penjualan',
    steps: ['Ketuk produk yang dibeli.', 'Tulis uang yang diterima di Keranjang.', 'Ketuk Konfirmasi. Uang kembalian langsung terlihat.'],
    link: ['/dashboard', 'Buka Beranda Kasir'],
  },
  {
    iconName: 'box',
    title: 'Menambah produk',
    steps: ['Buka Produk, lalu pilih Tambah.', 'Tulis nama dan harganya. Foto boleh dilewati.', 'Ketuk Simpan.'],
    link: ['/product', 'Buka Produk'],
  },
  {
    iconName: 'book',
    title: 'Mencatat utang',
    steps: ['Pilih produknya, lalu pilih Hutang di Keranjang.', 'Pilih atau tulis nama orangnya.', 'Saat dibayar, buka Utang, pilih namanya, lalu pilih Bayar.'],
    link: ['/debt', 'Buka Utang'],
  },
  {
    iconName: 'wallet',
    title: 'Mencatat pengeluaran',
    steps: ['Ketuk Catat pengeluaran.', 'Tulis jumlahnya, lalu pilih untuk apa.', 'Ketuk Simpan. Sisa uang di Laporan ikut berubah.'],
    link: ['/expense', 'Buka Pengeluaran'],
  },
  {
    iconName: 'undo',
    title: 'Membatalkan transaksi',
    steps: ['Pilih harinya di Laporan, lalu pilih Transaksi.', 'Ketuk transaksi yang salah.', 'Ketuk Batalkan transaksi. Anda bisa mengembalikannya nanti.'],
    link: ['/transaction', 'Buka Laporan'],
  },
  {
    iconName: 'print',
    title: 'Mengirim struk',
    steps: ['Ketuk Kirim struk setelah transaksi tersimpan.', 'Pilih WhatsApp atau aplikasi lain.', 'Untuk struk lama, buka transaksinya di Laporan.'],
    link: ['/transaction', 'Buka Laporan'],
  },
];

const topic = ({
  iconName, title, steps, link: [href, text],
}) => html`<details class="help card"><summary>${chip(iconName)}<span>${title}</span>${icon('next', 18)}</summary>
  <ol>${steps.map((step) => html`<li>${step}</li>`)}</ol><a class="button button--soft button--compact" href="${href}">${text}</a></details>`;

const createHelpPage = ({ guide }) => ({ root, session, navigate }) => {
  render(root, html`<main class="page"><div class="page__head"><a class="icon-button page__back" href="/account" aria-label="Kembali" title="Kembali">${icon('back')}</a><h1>Bantuan</h1>${accountLink(session)}</div>
    <div class="helps">${TOPICS.map(topic)}<button type="button" class="button button--plain button--compact" data-action="restartGuide">Ulangi panduan awal</button></div></main>`);

  onAction(root, {
    restartGuide: () => {
      guide.restart(session.userId);
      navigate('/dashboard');
    },
  });
};

export default createHelpPage;
