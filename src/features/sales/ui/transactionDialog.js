import { formatRupiah } from '../../../shared/lib/currency.js';
import onAction from '../../../shared/ui/actions.js';
import openConfirm from '../../../shared/ui/confirmDialog.js';
import openDialog from '../../../shared/ui/dialog.js';
import { html } from '../../../shared/ui/html.js';
import icon from '../../../shared/ui/icon.js';
import { buildReceipt } from '../domain/receipt.js';
import { isCanceled, isDebt } from '../domain/transaction.js';
import { receiptActions, receiptButtons, receiptView } from './receipt.js';

const openTransaction = ({
  store, date, transaction, onCancel, onRestore,
}) => {
  const receipt = buildReceipt({ store, date, transaction });
  const canceled = isCanceled(transaction);
  const { element, close } = openDialog({
    label: 'Rincian transaksi',
    variant: 'sheet',
    content: html`<div class="dialog__head"><h2>Rincian transaksi</h2><button type="button" class="icon-button" data-action="close" aria-label="Tutup" title="Tutup">${icon('close')}</button></div>
      ${canceled && html`<p class="note note--danger">Transaksi ini sudah dibatalkan dan tidak dihitung di laporan.</p>`}
      ${!canceled && isDebt(transaction) && html`<div class="section-head"><span class="tag tag--gold">${icon('book', 14)}Utang ${formatRupiah(transaction.debt)}</span><a class="button button--plain button--compact" href="/debt?id=${transaction.customerId}">Lihat utang</a></div>`}
      ${receiptView(receipt)}
      ${canceled
    ? html`<button type="button" class="button button--primary" data-action="restore">${icon('undo', 18)}Kembalikan transaksi</button>`
    : html`<div class="dialog__actions">${receiptButtons()}</div>
        <button type="button" class="button button--plain-danger button--compact" data-action="cancel">Batalkan transaksi</button>`}`,
  });

  onAction(element, {
    ...receiptActions(receipt, element),
    close,
    restore: () => {
      close();
      onRestore();
    },
    cancel: () => {
      close();

      openConfirm({
        title: 'Batalkan transaksi ini?',
        text: isDebt(transaction)
          ? `Utang ${transaction.customerName} ikut berkurang ${formatRupiah(transaction.debt)}. Anda bisa mengembalikannya nanti.`
          : `${receipt.total} tidak lagi dihitung di laporan. Anda bisa mengembalikannya nanti.`,
        confirmText: 'Ya, batalkan',
        cancelText: 'Tidak',
        onConfirm: onCancel,
      });
    },
  });
};

export default openTransaction;
