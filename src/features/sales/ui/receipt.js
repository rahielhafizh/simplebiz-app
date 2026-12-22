import { html } from "../../../shared/ui/html.js";
import icon from "../../../shared/ui/icon.js";
import logo from "../../../shared/ui/logo.js";
import shareText from "../../../shared/ui/shareText.js";
import { receiptText } from "../domain/receipt.js";

const PAPER_WIDTH = 80;
const MIN_PAPER_HEIGHT = 90;
const MM_PER_PIXEL = 25.4 / 96;

const line = (left, right, className = "") =>
  html`<div class="receipt__line ${className}">${left}${right}</div>`;

export const receiptView = (
  { storeName, details, when: [date, time], items, total, payment },
  className = "",
) =>
  html`<div class="receipt ${className}">
    <div class="receipt__head">
      <strong class="receipt__store">${storeName}</strong>${details.map(
        (detail) => html`<div class="receipt__detail">${detail}</div>`,
      )}
    </div>
    ${line(
      html`<strong>${date}</strong>`,
      html`<span class="receipt__detail">${time}</span>`,
      "receipt__when",
    )}
    <div class="receipt__items">
      ${items.map(
        (item) =>
          html`<div>
            ${line(
              html`<strong>${item.name}</strong>`,
              html`<strong>${item.total}</strong>`,
            )}
            <div class="receipt__detail">${item.detail}</div>
          </div>`,
      )}
    </div>
    ${line(
      html`<strong class="receipt__caps">Total</strong>`,
      html`<strong>${total}</strong>`,
      "receipt__total",
    )}
    ${payment.length > 0 &&
    html`<div class="receipt__payment">
      ${payment.map(([label, value]) =>
        line(html`<span>${label}</span>`, html`<span>${value}</span>`),
      )}
    </div>`}
    <strong class="receipt__thanks receipt__caps">Terima kasih</strong>
    <div class="receipt__brand">
      ${logo(20)}<span>Supported by <strong>SimpleBiz</strong></span>
    </div>
  </div>`;

export const shareButton = () =>
  html`<button type="button" class="button button--soft" data-action="share">
    ${icon("share", 18)}Kirim struk
  </button>`;

export const receiptButtons = () =>
  html`${shareButton()}
    <button type="button" class="button button--soft" data-action="print">
      ${icon("print", 18)}Cetak
    </button>`;

const print = (dialog) => {
  const paper = dialog.querySelector(".receipt");

  paper.style.maxWidth = "none";

  const height = Math.max(
    MIN_PAPER_HEIGHT,
    Math.ceil(paper.offsetHeight * MM_PER_PIXEL) + 1,
  );

  paper.style.maxWidth = "";
  dialog.querySelector("style")?.remove();

  const page = document.createElement("style");

  page.textContent = `@page { size: ${PAPER_WIDTH}mm ${height}mm; margin: 0; }`;
  dialog.append(page);
  window.print();
};

export const shareReceipt = (receipt) =>
  shareText(receiptText(receipt), {
    copied: "Struk disalin.",
    failed: "Struk gagal disalin. Coba Cetak.",
  });

export const receiptActions = (receipt, dialog) => ({
  share: () => shareReceipt(receipt),
  print: () => print(dialog),
});
