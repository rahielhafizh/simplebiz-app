import { digitsOnly, formatRupiah } from '../../../shared/lib/currency.js';
import { toIsoDate } from '../../../shared/lib/date.js';
import onAction from '../../../shared/ui/actions.js';
import openDialog from '../../../shared/ui/dialog.js';
import { html } from '../../../shared/ui/html.js';
import icon from '../../../shared/ui/icon.js';
import handleSubmit from '../../../shared/ui/submitForm.js';
import { KINDS, MAX_AMOUNT_DIGITS, MAX_NOTE } from '../domain/expense.js';

const openExpenseForm = ({ expense, onSubmit, onRemove }) => {
  const today = toIsoDate(new Date());
  const title = expense ? 'Ubah pengeluaran' : 'Catat pengeluaran';
  const chosenKind = expense?.kind ?? KINDS[0].id;

  const { element, close } = openDialog({
    label: title,
    variant: 'sheet',
    content: html`<form class="form" novalidate>
      <div class="dialog__head"><h2>${title}</h2><button type="button" class="icon-button" data-action="close" aria-label="Tutup" title="Tutup">${icon('close')}</button></div>
      <label class="field field--amount"><span>Berapa uangnya?</span><input name="amount" inputmode="numeric" autocomplete="off" placeholder="Rp0" autofocus value="${expense && formatRupiah(expense.amount)}"></label>
      <fieldset class="kinds"><legend>Untuk apa?</legend>${KINDS.map(({ id, text, icon: iconName }) => html`
        <label class="kind"><input type="radio" name="kind" value="${id}" ${id === chosenKind && html`checked`}>${icon(iconName)}<span>${text}</span></label>`)}</fieldset>
      <label class="field"><span>Tanggal</span><input type="date" name="date" max="${today}" value="${expense?.date ?? today}"></label>
      <label class="field"><span>Catatan (opsional)</span><input name="note" autocomplete="off" maxlength="${MAX_NOTE}" value="${expense?.note}"></label>
      <p class="form-error" role="alert" hidden></p>
      <button type="submit" class="button button--primary form__submit">Simpan</button>
      ${expense && html`<button type="button" class="button button--plain-danger button--compact" data-action="remove">Hapus</button>`}
    </form>`,
  });

  const form = element.querySelector('form');

  form.querySelector('[name="amount"]').addEventListener('input', ({ target }) => {
    const amount = digitsOnly(target.value).slice(0, MAX_AMOUNT_DIGITS);

    target.value = amount ? formatRupiah(amount) : '';
  });

  onAction(element, {
    close,
    remove: () => {
      close();
      onRemove();
    },
  });

  handleSubmit(form, async (values) => {
    const amount = Number(digitsOnly(values.amount));

    if (!amount) throw new Error('Tulis dulu berapa uangnya.');
    if (!values.date) throw new Error('Pilih tanggalnya.');
    if (values.date > today) throw new Error('Tanggal tidak boleh melewati hari ini.');

    await onSubmit({ ...values, amount });
    close();
  });
};

export default openExpenseForm;
