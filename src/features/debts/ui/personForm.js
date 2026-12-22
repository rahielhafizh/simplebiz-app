import onAction from "../../../shared/ui/actions.js";
import openDialog from "../../../shared/ui/dialog.js";
import { html } from "../../../shared/ui/html.js";
import icon from "../../../shared/ui/icon.js";
import handleSubmit from "../../../shared/ui/submitForm.js";
import { MAX_NAME } from "../domain/customer.js";

const openPersonForm = ({ customer, onSubmit }) => {
  const { element, close } = openDialog({
    label: "Ubah data",
    variant: "sheet",
    content: html`<form class="form" novalidate>
      <div class="dialog__head">
        <h2>Ubah data</h2>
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
      <label class="field"
        ><span>Nama</span
        ><input
          name="name"
          autocomplete="off"
          maxlength="${MAX_NAME}"
          value="${customer.name}"
      /></label>
      <label class="field"
        ><span>Nomor HP (opsional)</span
        ><input
          type="tel"
          name="phone"
          autocomplete="off"
          maxlength="20"
          value="${customer.phone}"
      /></label>
      <p class="form-error" role="alert" hidden></p>
      <button type="submit" class="button button--primary form__submit">
        Simpan
      </button>
    </form>`,
  });

  onAction(element, { close });

  handleSubmit(element.querySelector("form"), async ({ name, phone }) => {
    await onSubmit({ name, phone: phone.replace(/[^\d+\- ]/g, "").trim() });
    close();
  });
};

export default openPersonForm;
