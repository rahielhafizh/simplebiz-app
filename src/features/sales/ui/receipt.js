import { html } from '../../../shared/ui/html.js';
import icon from '../../../shared/ui/icon.js';
import showToast from '../../../shared/ui/toast.js';
import { receiptText } from '../domain/receipt.js';

export const receiptView = (receipt, className = '') => html`<div class="receipt ${className}">
  <div class="receipt__head"><strong>${receipt.storeName}</strong>${receipt.details.map((detail) => html`<div>${detail}</div>`)}<div>${receipt.when}</div></div>
  <div class="receipt__items">${receipt.items.map(({ name, detail, total }) => html`<div><div>${name}</div><div class="receipt__line"><span>${detail}</span><span>${total}</span></div></div>`)}</div>
  <div class="receipt__line receipt__total"><strong>Total</strong><strong>${receipt.total}</strong></div>
  ${receipt.payment.map(([label, value]) => html`<div class="receipt__line"><span>${label}</span><span>${value}</span></div>`)}
  <div class="receipt__thanks">Terima kasih</div></div>`;

export const receiptButtons = () => html`
  <button type="button" class="button button--soft" data-action="share">${icon('share', 18)}Kirim struk</button>
  <button type="button" class="button button--soft" data-action="print">${icon('print', 18)}Cetak</button>`;

const copy = async (text) => {
  try {
    await window.navigator.clipboard.writeText(text);
    showToast('Struk disalin. Tempel di WhatsApp.');
  } catch (error) {
    console.error('Struk gagal disalin:', error);
    showToast('Struk gagal disalin. Coba Cetak.');
  }
};

const share = async (text) => {
  if (!window.navigator.share) return copy(text);
  try {
    return await window.navigator.share({ text });
  } catch (error) {
    return error.name === 'AbortError' ? undefined : copy(text);
  }
};

export const receiptActions = (receipt) => ({
  share: () => share(receiptText(receipt)),
  print: () => window.print(),
});
