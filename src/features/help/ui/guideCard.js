import { html } from "../../../shared/ui/html.js";
import icon from "../../../shared/ui/icon.js";

const STEPS = [
  {
    title: "Tambah produk pertama",
    text: "Cukup nama dan harga.",
    action: html`<a class="button button--primary" href="/product"
      >${icon("plus")}Tambah produk</a
    >`,
  },
  {
    title: "Catat penjualan pertama",
    text: "Ketuk produk, lalu isi uang yang diterima.",
  },
  {
    title: "Penjualan pertama tercatat",
    text: "Lihat hasilnya di Laporan.",
    action: html`<a
      class="button button--primary"
      href="/transaction"
      data-action="finishGuide"
      >${icon("chart")}Lihat laporan</a
    >`,
  },
];

const guideCard = (step) => {
  if (!step) return "";

  const { title, text, action } = STEPS[step - 1];
  const progress = STEPS.map((item, index) => {
    const position = index + 1;

    if (position === step) return html`<span class="is-current"></span>`;

    return position < step
      ? html`<span class="is-done"></span>`
      : html`<span></span>`;
  });

  return html`<section class="guide card" aria-label="Panduan">
    <div class="guide__head">
      <span class="guide__number">${step}</span
      ><span class="muted">Langkah ${step} dari ${STEPS.length}</span>
      <button
        type="button"
        class="icon-button"
        data-action="finishGuide"
        aria-label="Tutup panduan"
        title="Tutup panduan"
      >
        ${icon("close")}
      </button>
    </div>
    <div class="guide__progress" aria-hidden="true">${progress}</div>
    <div>
      <h2>${title}</h2>
      <p class="muted">${text}</p>
    </div>
    ${action}
  </section>`;
};

export default guideCard;
