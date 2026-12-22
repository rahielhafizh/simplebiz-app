import { formatRupiah, formatThousands } from "../../../shared/lib/currency.js";
import {
  formatDateWithDay,
  formatDayLabel,
  formatTime,
} from "../../../shared/lib/date.js";
import { describeRange } from "../../../shared/lib/period.js";
import { segmented } from "../../../shared/ui/components.js";
import { html } from "../../../shared/ui/html.js";
import icon from "../../../shared/ui/icon.js";
import productImage from "../../../shared/ui/productImage.js";
import {
  countOfTransaction,
  isCanceled,
  isDebt,
  totalOfTransaction,
} from "../../sales/index.js";
import { rankProducts } from "../domain/salesReport.js";

const CHART_HEIGHT = 140;

const dailyChart = (days, selectedDate) => {
  const highest = Math.max(1, ...days.map((day) => day.revenue));

  return html`<div class="chart">
    ${days.map(({ date, revenue }) => {
      const label = `${formatDateWithDay(date)}, ${formatRupiah(revenue)}`;
      const height = Math.round((revenue / highest) * CHART_HEIGHT);

      return html`<button
        type="button"
        class="chart__day"
        data-action="day"
        data-date="${date}"
        data-key="day-${date}"
        aria-pressed="${String(date === selectedDate)}"
        aria-label="${label}"
        title="${label}"
      >
        <span class="numeric">${formatThousands(revenue)}</span
        ><span class="chart__bar" style="height: ${height}px"></span
        ><span>${formatDayLabel(date)}</span>
      </button>`;
    })}
  </div>`;
};

const moneyIcon = (name) =>
  html`<span class="chip money__icon">${icon(name)}</span>`;

export const moneySummary = ({ income, spent, left }) =>
  left === null
    ? html`<div class="note note--warning" role="alert">
        ${icon("warn")}<span>Sisa uang gagal dihitung. Coba lagi nanti.</span>
      </div>`
    : html`<section class="money" aria-label="Ringkasan uang">
        <div class="money__left">
          <span>Sisa uang</span><strong>${formatRupiah(left)}</strong>
        </div>
        <div class="money__item">
          ${moneyIcon("down")}<span
            ><span class="muted">Uang masuk</span
            ><strong>${formatRupiah(income)}</strong></span
          >
        </div>
        <a class="money__item" href="/expense"
          >${moneyIcon("up")}<span
            ><span class="muted">Uang keluar</span
            ><strong>${formatRupiah(spent)}</strong></span
          ><span class="muted">${icon("next", 18)}</span></a
        >
      </section>`;

export const salesSummary = (report, range, selectedDate) =>
  html`<section class="card sales">
    <div class="section-head">
      <h2>Penjualan ${formatRupiah(report.revenue)}</h2>
      ${report.debt > 0 &&
      html`<span class="tag tag--gold"
        >Hutang ${formatRupiah(report.debt)}</span
      >`}
    </div>
    <div class="muted numeric">
      ${report.transactions} transaksi, ${report.quantity} produk
    </div>
    <div class="muted">${describeRange(range)}</div>
    ${dailyChart(report.days, selectedDate)}
  </section>`;

const detailRow = (product) =>
  html`<tr>
    <th scope="row">${product.name}</th>
    <td>${product.quantity}</td>
    <td class="wide-only muted">${formatRupiah(product.price)}</td>
    <td><strong>${formatRupiah(product.revenue)}</strong></td>
  </tr>`;

const productTable = (products) =>
  html`<table class="table">
    <thead>
      <tr>
        <th scope="col">Produk</th>
        <th scope="col">Jumlah</th>
        <th scope="col" class="wide-only">Harga</th>
        <th scope="col">Total</th>
      </tr>
    </thead>
    <tbody>
      ${[...products].sort((a, b) => b.revenue - a.revenue).map(detailRow)}
    </tbody>
  </table>`;

const transactionRow = (transaction, index) => {
  const canceled = isCanceled(transaction);

  return html`<button
    type="button"
    class="history-item ${canceled && "is-canceled"}"
    data-action="transaction"
    data-index="${index}"
    data-key="transaction-${index}"
  >
    <span class="history-item__text"
      ><span
        >${transaction.createdAt
          ? `Jam ${formatTime(transaction.createdAt)}`
          : `Transaksi ${index + 1}`}</span
      >
      <span class="muted numeric"
        >${countOfTransaction(transaction)}
        produk${isDebt(transaction) && `, ${transaction.customerName}`}</span
      ></span
    >${!canceled &&
    isDebt(transaction) &&
    html`<span class="tag tag--gold">Hutang</span>`}${canceled &&
    html`<span class="tag tag--danger">Dibatalkan</span>`}
    <strong>${formatRupiah(totalOfTransaction(transaction))}</strong
    ><span class="history-item__arrow">${icon("next", 18)}</span>
  </button>`;
};

export const dayDetail = ({ date, products, history }, view) =>
  html`<section class="card">
    <div class="section-head">
      <h2>${formatDateWithDay(date)}</h2>
      ${segmented("dayView", [
        { text: "Produk", value: "products", active: view === "products" },
        { text: "Transaksi", value: "history", active: view === "history" },
      ])}
    </div>
    ${view === "products" && products.length > 0 && productTable(products)}
    ${view === "products" &&
    products.length === 0 &&
    html`<p class="muted">Semua transaksi dibatalkan.</p>`}
    ${view === "history" && history.map(transactionRow).reverse()}
  </section>`;

export const productRanking = (products, order, imageOf) =>
  html`<section class="card">
    <div class="section-head">
      <h2>Produk</h2>
      ${segmented("order", [
        { text: "Terlaris", value: "highest", active: order === "highest" },
        { text: "Terendah", value: "lowest", active: order === "lowest" },
      ])}
    </div>
    ${rankProducts(products, order).map(
      ({ name, quantity, revenue }) =>
        html`<div class="rank-item">
          ${productImage(
            { name, imageSrc: imageOf(name) },
            "rank-item__photo",
          )}<span class="rank-item__text"
            ><span class="rank-item__name">${name}</span
            ><span class="muted numeric">${formatRupiah(revenue)}</span></span
          ><strong class="numeric">${quantity}</strong>
        </div>`,
    )}
  </section>`;
