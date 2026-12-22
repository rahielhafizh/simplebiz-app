import onAction from "../../../shared/ui/actions.js";
import setBusy from "../../../shared/ui/busy.js";
import { chip } from "../../../shared/ui/components.js";
import openDialog from "../../../shared/ui/dialog.js";
import { html } from "../../../shared/ui/html.js";
import icon from "../../../shared/ui/icon.js";
import handleSubmit from "../../../shared/ui/submitForm.js";
import { showFailure } from "../../../shared/ui/toast.js";
import { enablePasswordToggles, passwordField } from "./passwordField.js";

const LOST = [
  ["box", "Produk dan foto"],
  ["receipt", "Transaksi"],
  ["book", "Hutang"],
  ["wallet", "Pengeluaran"],
];

const openDeleteForm = ({ email, onDownload, onSubmit }) => {
  const { element, close } = openDialog({
    label: "Hapus akun",
    variant: "sheet",
    content: html`<form class="form" novalidate>
      <div class="dialog__head">
        <h2>Hapus akun?</h2>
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
      <p>Semua ini hilang dan <strong>tidak bisa dikembalikan</strong>:</p>
      <ul class="delete-list">
        ${LOST.map(
          ([iconName, text]) => html`<li>${chip(iconName)}${text}</li>`,
        )}
      </ul>
      <button
        type="button"
        class="button button--line"
        data-action="download"
        data-busy="Menyiapkan"
      >
        ${icon("download", 18)}Unduh data
      </button>
      <input
        type="email"
        name="username"
        autocomplete="username"
        value="${email}"
        hidden
      />
      ${passwordField({
        label: "Password",
        name: "password",
        autocomplete: "current-password",
      })}
      <p class="form-error" role="alert" hidden></p>
      <button
        type="submit"
        class="button button--danger form__submit"
        data-busy="Menghapus"
        disabled
      >
        Hapus akun
      </button>
    </form>`,
  });
  const form = element.querySelector("form");
  const password = form.querySelector('[name="password"]');

  enablePasswordToggles(form);
  password.addEventListener("input", () => {
    form.querySelector('[type="submit"]').disabled = !password.value;
  });

  onAction(element, {
    close,
    download: async (button) => {
      if (button.hasAttribute("aria-busy")) return;

      setBusy(button, true);

      try {
        await onDownload();
      } catch (error) {
        showFailure(error.message);
      } finally {
        setBusy(button, false);
      }
    },
  });

  handleSubmit(form, async (values) => {
    await onSubmit(values.password);
    close();
  });
};

export default openDeleteForm;
