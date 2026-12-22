import { formatRupiah } from "../../../shared/lib/currency.js";
import { formatDate, formatTime } from "../../../shared/lib/date.js";
import { emptyState, segmented } from "../../../shared/ui/components.js";
import { html } from "../../../shared/ui/html.js";
import icon from "../../../shared/ui/icon.js";
import {
  balanceOf,
  daysBetween,
  historyOf,
  lastPaymentDate,
  oldestUnpaidDate,
  totalOwed,
} from "../domain/customer.js";
import personAvatar from "./personAvatar.js";

const LONG_DAYS = 14;

const statusOf = (customer, today) => {
  if (balanceOf(customer) === 0) {
    const date = lastPaymentDate(customer);

    return html`<span class="muted"
      >${date && `Bayar terakhir ${formatDate(date)}`}</span
    >`;
  }

  const days = daysBetween(oldestUnpaidDate(customer), today);

  return html`<span class="${days > LONG_DAYS ? "person__late" : "muted"}"
    >${days ? `Sudah ${days} hari` : "Hari ini"}</span
  >`;
};

const personRow = (customer, isSelected, today) =>
  html`<button
    type="button"
    class="person ${isSelected && "is-selected"}"
    data-action="open"
    data-id="${customer.id}"
    data-key="person-${customer.id}"
  >
    ${personAvatar(customer)}<span class="person__text"
      ><strong>${customer.name}</strong>${statusOf(customer, today)}</span
    >
    ${balanceOf(customer) > 0
      ? html`<strong class="numeric"
          >${formatRupiah(balanceOf(customer))}</strong
        >`
      : html`<span class="tag tag--success">${icon("check", 14)}Lunas</span>`}
    <span class="muted">${icon("next", 18)}</span>
  </button>`;

export const debtList = ({ owing, settled, tab, selected, today }) => {
  const isOwing = tab === "owing";
  const shown = isOwing ? owing : settled;

  return html`<section class="owed" aria-label="Hutang yang belum dibayar">
      <span class="owed__icon">${icon("book", 26)}</span>
      <div>
        <div>Belum dibayar</div>
        <strong class="owed__total numeric"
          >${formatRupiah(totalOwed(owing))}</strong
        >
      </div>
      <div class="owed__count">dari<strong>${owing.length} orang</strong></div>
    </section>
    ${segmented("tab", [
      {
        text: `Belum lunas (${owing.length})`,
        value: "owing",
        active: isOwing,
      },
      { text: "Lunas", value: "settled", active: !isOwing },
    ])}
    ${shown.length > 0 &&
    html`<div class="people">
      ${shown.map((customer) =>
        personRow(customer, customer === selected, today),
      )}
    </div>`}
    ${isOwing &&
    shown.length > 1 &&
    html`<p class="muted people__hint">Terlama di atas</p>`}
    ${shown.length === 0 &&
    html`<p class="muted people__hint">
      ${isOwing ? "Semua lunas." : "Belum ada yang lunas."}
    </p>`}`;
};

export const noDebts = () =>
  emptyState({
    iconName: "book",
    title: "Belum ada hutang",
    text: "Catat lewat tombol Hutang di Keranjang.",
    action: html`<a class="button button--line" href="/dashboard"
      >Buka Beranda Kasir</a
    >`,
  });

const historyRow = ({ id, type, amount, count, date, createdAt }) => {
  const isPayment = type === "payment";
  const content = html`<span
      class="chip ${isPayment ? "chip--success" : "chip--gold"}"
      >${icon(isPayment ? "check" : "basket")}</span
    >
    <span class="entry__text"
      ><span>${isPayment ? "Bayar" : `Belanja ${count} produk`}</span
      ><span class="muted numeric"
        >${formatDate(date)}, jam ${formatTime(createdAt)}</span
      ></span
    >
    <strong class="numeric ${isPayment && "entry__paid"}"
      >${isPayment ? "−" : "+"} ${formatRupiah(amount)}</strong
    >`;

  return isPayment
    ? html`<button
        type="button"
        class="entry"
        data-action="payment"
        data-id="${id}"
        data-key="payment-${id}"
      >
        ${content}<span class="muted">${icon("next", 18)}</span>
      </button>`
    : html`<div class="entry">${content}</div>`;
};

export const debtDetail = (customer) => {
  const balance = balanceOf(customer);

  return html`<section
    class="debt-detail card"
    aria-label="Hutang ${customer.name}"
  >
    <div class="debt-detail__head">
      <a
        class="icon-button page__back"
        href="/debt"
        aria-label="Kembali"
        title="Kembali"
        >${icon("back")}</a
      >
      <h2>Hutang ${customer.name}</h2>
      <button
        type="button"
        class="icon-button"
        data-action="edit"
        aria-label="Ubah data"
        title="Ubah data"
      >
        ${icon("edit")}
      </button>
    </div>
    <div class="debt-detail__who">
      ${personAvatar(
        customer,
        "avatar--large",
      )}<strong>${customer.name}</strong>${customer.phone &&
      html`<span class="muted">${customer.phone}</span>`}
      <span class="muted debt-detail__label">Sisa hutang</span
      ><span class="debt-detail__balance">${formatRupiah(balance)}</span>
    </div>
    ${balance > 0 &&
    html`<div class="dialog__actions">
      <button type="button" class="button button--primary" data-action="pay">
        Bayar</button
      ><button type="button" class="button button--line" data-action="remind">
        ${icon("share", 18)}Ingatkan
      </button>
    </div>`}
    <div>
      <h3>Catatan</h3>
      ${historyOf(customer).map(historyRow)}
    </div>
  </section>`;
};
