import { html, render } from "../../../shared/ui/html.js";
import icon from "../../../shared/ui/icon.js";
import logo from "../../../shared/ui/logo.js";

const HERO = new URL("../../../assets/promo-kasir.webp", import.meta.url);
const HERO_TALL = new URL(
  "../../../assets/promo-kasir-tegak.webp",
  import.meta.url,
);
const PHONES = new URL("../../../assets/promo-hp.webp", import.meta.url);
const REPORT = new URL("../../../assets/promo-laporan.webp", import.meta.url);

const DEBTS = [
  {
    photo: new URL("../../../assets/promo-sepatu-1.webp", import.meta.url),
    name: "Bu Sari",
    amount: "Rp350.000",
    tag: html`<span class="tag tag--gold">Hutang</span>`,
  },
  {
    photo: new URL("../../../assets/promo-sepatu-2.webp", import.meta.url),
    name: "Pak Budi",
    amount: "Rp250.000",
    tag: html`<span class="tag tag--success">${icon("check", 14)}Lunas</span>`,
  },
];

const debtExample = ({ photo, name, amount, tag }) =>
  html`<div class="promo-debt__row">
    <img src="${photo}" width="298" height="298" loading="lazy" alt="" />
    <div>
      <div>Produk Anda</div>
      <div class="muted">${name}</div>
    </div>
    <div class="promo-debt__amount"><strong>${amount}</strong>${tag}</div>
  </div>`;

const mountLandingPage = ({ root }) =>
  render(
    root,
    html`<div class="landing">
      <header class="landing__head">
        <a class="brand" href="/">${logo()}SimpleBiz</a
        ><a class="button button--soft button--compact" href="/login">Masuk</a>
      </header>
      <main>
        <section class="promo promo--hero">
          <div class="promo__text">
            <h1>Pencatatan digital untuk UMKM Indonesia</h1>
            <p>Catat transaksi, hutang, dan pengeluaran toko.</p>
            <a class="button button--primary" href="/login">Mulai mencatat</a>
          </div>
          <picture
            ><source
              media="(width <= 760px)"
              srcset="${HERO_TALL}"
              width="1200"
              height="1440" />
            <img
              src="${HERO}"
              width="2400"
              height="1300"
              fetchpriority="high"
              alt="Beranda Kasir SimpleBiz di tablet dan HP, di samping printer struk"
          /></picture>
        </section>
        <div class="promo-pair">
          <section class="promo promo--phone">
            <div class="promo__text">
              <h2>Bawa kasir di saku</h2>
              <p>Langsung dari browser HP.</p>
            </div>
            <img
              src="${PHONES}"
              width="1440"
              height="1180"
              loading="lazy"
              alt="Halaman Produk dan Beranda Kasir SimpleBiz di dua HP"
            />
          </section>
          <section class="promo promo--report">
            <div class="promo__text">
              <h2>Lihat sisa uangnya</h2>
              <p>Dihitung otomatis setiap hari.</p>
            </div>
            <img
              src="${REPORT}"
              width="1440"
              height="1180"
              loading="lazy"
              alt="Laporan SimpleBiz di laptop dan HP"
            />
          </section>
        </div>
        <section class="promo promo--debt">
          <div class="promo__text">
            <h2>Buku hutang tidak hilang lagi</h2>
            <p>Nama, jumlah, dan tanggalnya tercatat.</p>
          </div>
          <div class="promo-debt" aria-hidden="true">
            ${DEBTS.map(debtExample)}
          </div>
        </section>
      </main>
      <footer class="landing__foot">
        &copy; 2023 SimpleBiz. All rights reserved.
      </footer>
    </div>`,
  );

export default mountLandingPage;
