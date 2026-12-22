import { formatRupiah } from "../../../shared/lib/currency.js";
import onAction from "../../../shared/ui/actions.js";
import { chip } from "../../../shared/ui/components.js";
import openDialog from "../../../shared/ui/dialog.js";
import { html, render } from "../../../shared/ui/html.js";
import icon from "../../../shared/ui/icon.js";
import handleSubmit from "../../../shared/ui/submitForm.js";
import {
  balanceOf,
  cleanName,
  findByName,
  MAX_NAME,
} from "../domain/customer.js";
import personAvatar from "./personAvatar.js";

const MAX_SHOWN = 20;

const choice = (customer, isChosen) =>
  html`<button
    type="button"
    class="person-choice"
    data-action="choose"
    data-id="${customer.id}"
    data-key="choose-${customer.id}"
    aria-pressed="${String(isChosen)}"
  >
    ${personAvatar(customer)}<span>${customer.name}</span
    ><span class="muted numeric"
      >${balanceOf(customer) > 0 && formatRupiah(balanceOf(customer))}</span
    >${isChosen && icon("check", 18)}
  </button>`;

const openDebtForm = ({ amount, paid, loadCustomers, onSubmit }) => {
  const { element, close } = openDialog({
    label: "Hutang",
    variant: "sheet",
    content: html`<form class="form" novalidate>
      <div class="dialog__head">
        <h2>Hutang</h2>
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
        <span
          >Jumlah
          hutang${paid > 0 &&
          html`<span class="muted amount-row__note"
            >Sudah dibayar ${formatRupiah(paid)}</span
          >`}</span
        ><strong>${formatRupiah(amount)}</strong>
      </div>
      <label class="field"
        ><span>Nama</span
        ><input
          name="name"
          autocomplete="off"
          maxlength="${MAX_NAME}"
          placeholder="Cari atau tulis nama"
      /></label>
      <div class="person-choices" data-choices>
        <p class="muted" role="status">Memuat nama</p>
      </div>
      <p class="form-error" role="alert" hidden></p>
      <button
        type="submit"
        class="button button--primary form__submit"
        disabled
      >
        Hutang
      </button>
    </form>`,
  });
  const form = element.querySelector("form");
  const nameInput = form.querySelector('[name="name"]');
  const submit = form.querySelector('[type="submit"]');
  const choices = form.querySelector("[data-choices]");
  let customers = null;

  const typedName = () => cleanName(nameInput.value);

  const sync = (query = typedName()) => {
    const typed = typedName();
    const chosen = findByName(customers, typed);
    const visible = customers
      .filter(({ name }) => name.toLowerCase().includes(query.toLowerCase()))
      .slice(0, MAX_SHOWN);

    render(
      choices,
      html`${visible.map((customer) => choice(customer, customer === chosen))}
      ${typed &&
      !chosen &&
      html`<div class="person-choice is-new">
        ${chip("plus")}<span>Orang baru: ${typed}</span>${icon("check", 18)}
      </div>`}
      ${!visible.length && !typed && html`<p class="muted">Belum ada nama.</p>`}`,
    );

    submit.textContent = `Hutang ${chosen?.name ?? typed}`.trim();
    submit.disabled = !typed;
  };

  const load = async () => {
    try {
      const people = await loadCustomers();

      customers = [...people].sort(
        (a, b) =>
          balanceOf(b) - balanceOf(a) || a.name.localeCompare(b.name, "id"),
      );
      sync();
    } catch (error) {
      console.error("Daftar nama gagal dimuat:", error);
      render(
        choices,
        html`<p class="form-error">Nama gagal dimuat.</p>
          <button
            type="button"
            class="button button--soft button--compact"
            data-action="retry"
          >
            Coba lagi
          </button>`,
      );
    }
  };

  nameInput.addEventListener("input", () => {
    if (customers) sync();
  });

  onAction(element, {
    close,
    retry: load,
    choose: ({ dataset: { id } }) => {
      nameInput.value = customers.find((customer) => customer.id === id).name;
      sync("");
    },
  });

  handleSubmit(form, async () => {
    const name = typedName();

    if (!customers || !name) throw new Error("Nama wajib diisi.");

    await onSubmit(findByName(customers, name) ?? { name });
    close();
  });

  load();
};

export default openDebtForm;
