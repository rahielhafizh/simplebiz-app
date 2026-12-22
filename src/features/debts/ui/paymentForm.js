import { digitsOnly, formatRupiah } from "../../../shared/lib/currency.js";
import onAction from "../../../shared/ui/actions.js";
import openDialog from "../../../shared/ui/dialog.js";
import { html, render } from "../../../shared/ui/html.js";
import icon from "../../../shared/ui/icon.js";
import handleSubmit from "../../../shared/ui/submitForm.js";
import { balanceOf, suggestPayments } from "../domain/customer.js";

const MAX_DIGITS = 12;

const openPaymentForm = ({ customer, onSubmit }) => {
  const balance = balanceOf(customer);
  const { element, close } = openDialog({
    label: "Bayar",
    variant: "sheet",
    content: html`<form class="form" novalidate>
      <div class="dialog__head">
        <h2>Bayar</h2>
        <button
          type="button"
          class="icon-button"
          data-action="close"
          aria-label="Tutup"
          title="Tutup"
        >
          ${icon("close")}
        </button>
      </div>
      <div class="amount-row">
        <span>Sisa hutang ${customer.name}</span
        ><strong>${formatRupiah(balance)}</strong>
      </div>
      <label class="field field--amount"
        ><span>Dibayar sekarang</span
        ><input
          name="amount"
          inputmode="numeric"
          autocomplete="off"
          placeholder="Rp0"
          autofocus
      /></label>
      <div class="presets" data-presets></div>
      <div aria-live="polite" data-left></div>
      <p class="form-error" role="alert" hidden></p>
      <button type="submit" class="button button--primary form__submit">
        Simpan
      </button>
    </form>`,
  });
  const form = element.querySelector("form");
  const input = form.querySelector('[name="amount"]');

  const setAmount = (amount) => {
    const isOver = amount > balance;

    input.value = amount ? formatRupiah(amount) : "";
    input.setAttribute("aria-invalid", String(isOver));
    form.querySelector('[type="submit"]').disabled = !amount || isOver;

    render(
      form.querySelector("[data-presets]"),
      suggestPayments(balance).map(
        (preset) =>
          html` <button
            type="button"
            class="preset"
            data-action="amount"
            data-amount="${preset}"
            data-key="amount-${preset}"
            aria-pressed="${String(amount === preset)}"
          >
            ${preset === balance ? "Lunas" : formatRupiah(preset)}
          </button>`,
      ),
    );

    render(
      form.querySelector("[data-left]"),
      isOver
        ? html`<p class="form-error">
            Paling banyak ${formatRupiah(balance)}.
          </p>`
        : html`<div class="payment-left">
            <span>Sisa setelah ini</span
            ><strong>${formatRupiah(balance - amount)}</strong>
          </div>`,
    );
  };

  input.addEventListener("input", () =>
    setAmount(Number(digitsOnly(input.value).slice(0, MAX_DIGITS))),
  );
  onAction(element, {
    close,
    amount: ({ dataset: { amount } }) => setAmount(Number(amount)),
  });

  handleSubmit(form, async () => {
    await onSubmit(Number(digitsOnly(input.value)));
    close();
  });

  setAmount(0);
};

export default openPaymentForm;
