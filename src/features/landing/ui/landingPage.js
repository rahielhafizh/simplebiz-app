import { html, render } from '../../../shared/ui/html.js';

const LOGO = new URL('../../../assets/logo.png', import.meta.url);
const CASHIER = new URL('../../../assets/preview-kasir.png', import.meta.url);
const PHONE = new URL('../../../assets/preview-hp.png', import.meta.url);
const REPORT = new URL('../../../assets/preview-laporan.png', import.meta.url);

const mountLandingPage = ({ root }) => render(root, html`<div class="landing">
  <header class="landing__head"><a class="brand" href="/"><img src="${LOGO}" alt="">SimpleBiz</a><a class="button button--soft button--compact" href="/login">Masuk</a></header>
  <main>
    <section class="hero"><h1>Pencatatan digital untuk UMKM Indonesia</h1>
      <p>Catat transaksi, hitung kembalian, dan pantau penjualan toko Anda.</p>
      <a class="button button--primary" href="/login">Mulai mencatat</a>
      <img src="${CASHIER}" width="1440" height="900" alt="Halaman kasir SimpleBiz dengan daftar barang dan keranjang"></section>
    <section class="showcase">
      <div class="showcase__card"><h2>Bawa kasir di saku</h2><p>Semua fitur bisa dipakai langsung dari browser HP.</p>
        <div class="showcase__phone"><img src="${PHONE}" alt="Kasir SimpleBiz di layar HP"></div></div>
      <div class="showcase__card"><h2>Lihat yang paling laku</h2><p>Laporan per hari, sampai ke rincian setiap produk.</p>
        <div class="showcase__report"><img src="${REPORT}" alt="Laporan penjualan SimpleBiz tujuh hari"></div></div>
    </section>
  </main>
  <footer class="landing__foot">&copy; 2023 Capstone C523-PS036's SimpleBiz Application. All rights reserved.</footer>
</div>`);

export default mountLandingPage;
