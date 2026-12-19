import { html, render } from '../../../shared/ui/html.js';

const LOGO = new URL('../../../assets/logo.png', import.meta.url);
const HERO = new URL('../../../assets/promo-kasir.webp', import.meta.url);
const HERO_TALL = new URL('../../../assets/promo-kasir-tegak.webp', import.meta.url);
const PHONES = new URL('../../../assets/promo-hp.webp', import.meta.url);
const REPORT = new URL('../../../assets/promo-laporan.webp', import.meta.url);

const mountLandingPage = ({ root }) => render(root, html`<div class="landing">
  <header class="landing__head"><a class="brand" href="/"><img src="${LOGO}" alt="">SimpleBiz</a><a class="button button--soft button--compact" href="/login">Masuk</a></header>
  <main>
    <section class="promo promo--hero">
      <div class="promo__text"><h1>Pencatatan digital untuk UMKM Indonesia</h1>
        <p>Catat transaksi, hitung kembalian, dan pantau penjualan toko Anda.</p>
        <a class="button button--primary" href="/login">Mulai mencatat</a></div>
      <picture><source media="(width <= 760px)" srcset="${HERO_TALL}" width="1200" height="1440">
        <img src="${HERO}" width="2400" height="1300" fetchpriority="high" alt="Kasir SimpleBiz di tablet dan HP, di samping printer struk"></picture></section>
    <div class="promo-pair">
      <section class="promo promo--phone"><div class="promo__text"><h2>Bawa kasir di saku</h2><p>Semua fitur bisa dipakai langsung dari browser HP.</p></div>
        <img src="${PHONES}" width="1440" height="1180" loading="lazy" alt="Halaman Produk dan Kasir SimpleBiz di dua HP"></section>
      <section class="promo promo--report"><div class="promo__text"><h2>Lihat yang paling laku</h2><p>Laporan per hari, sampai ke rincian setiap produk.</p></div>
        <img src="${REPORT}" width="1440" height="1180" loading="lazy" alt="Laporan penjualan SimpleBiz di laptop dan HP"></section>
    </div>
  </main>
  <footer class="landing__foot">&copy; 2023 Capstone C523-PS036's SimpleBiz Application. All rights reserved.</footer>
</div>`);

export default mountLandingPage;
