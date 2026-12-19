import { formatRupiah, formatThousands } from '../../../shared/lib/currency.js';
import { formatDate, formatDateWithDay, formatDayLabel } from '../../../shared/lib/date.js';
import { segmented } from '../../../shared/ui/components.js';
import { html } from '../../../shared/ui/html.js';
import productImage from '../../../shared/ui/productImage.js';
import { rankProducts } from '../domain/salesReport.js';

const CHART_HEIGHT = 180;

export const describeRange = ({ from, to }) => (from === to
  ? formatDate(from)
  : `${formatDate(from)} sampai ${formatDate(to)}`);

export const summary = (report, range) => html`<div class="report-total">
  <div class="muted">${describeRange(range)}</div><strong>${formatRupiah(report.revenue)}</strong>
  <div class="muted numeric">${report.transactions} transaksi, ${report.quantity} barang terjual</div></div>`;

export const dailyChart = (days, selectedDate) => {
  const highest = Math.max(1, ...days.map((day) => day.revenue));
  return html`<div class="chart">${days.map(({ date, revenue }) => {
    const label = `${formatDateWithDay(date)}, ${formatRupiah(revenue)}`;
    const height = Math.round((revenue / highest) * CHART_HEIGHT);
    return html`<button type="button" class="chart__day" data-action="day" data-date="${date}" data-key="day-${date}" aria-pressed="${String(date === selectedDate)}" aria-label="${label}" title="${label}">
      <span class="numeric">${formatThousands(revenue)}</span><span class="chart__bar" style="height: ${height}px"></span><span>${formatDayLabel(date)}</span></button>`;
  })}</div>`;
};

const detailRow = (product) => html`<tr><th scope="row">${product.name}</th>
  <td>${product.quantity}</td><td class="wide-only muted">${formatRupiah(product.price)}</td><td><strong>${formatRupiah(product.revenue)}</strong></td></tr>`;

export const dayDetail = ({ date, products }) => html`<section><h2>${formatDateWithDay(date)}</h2>
  <table class="table"><thead><tr><th scope="col">Produk</th><th scope="col">Jumlah</th><th scope="col" class="wide-only">Harga</th><th scope="col">Total</th></tr></thead>
  <tbody>${[...products].sort((a, b) => b.revenue - a.revenue).map(detailRow)}</tbody></table></section>`;

export const productRanking = (products, order, imageOf) => html`<section>
  <div class="section-head"><h2>Produk</h2>${segmented('order', [
    { text: 'Terlaris', value: 'highest', active: order === 'highest' },
    { text: 'Terendah', value: 'lowest', active: order === 'lowest' },
  ])}</div>
  ${rankProducts(products, order).map(({ name, quantity, revenue }) => html`<div class="rank-item">
    ${productImage({ name, imageSrc: imageOf(name) }, 'rank-item__photo')}<span class="rank-item__text"><span class="rank-item__name">${name}</span><span class="muted numeric">${formatRupiah(revenue)}</span></span><strong class="numeric">${quantity}</strong></div>`)}</section>`;
