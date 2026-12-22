import openDialog from "../../../shared/ui/dialog.js";
import { html } from "../../../shared/ui/html.js";
import icon from "../../../shared/ui/icon.js";
import handleSubmit from "../../../shared/ui/submitForm.js";
import { enablePasswordToggles, passwordField } from "./passwordField.js";

const openPasswordForm = ({ email, onSubmit }) => {
  const { element, close } = openDialog({
    label: "Ubah password",
    variant: "sheet",
    content: html`<form class="form">
      <div class="dialog__head">
        <h2>Ubah password</h2>
        <button
          type="button"
          class="icon-button"
          data-close
          aria-label="Tutup"
          title="Tutup"
        >
          ${icon("close")}
        </button>
      </div>
      <input
        type="email"
        name="username"
        autocomplete="username"
        value="${email}"
        hidden
      />
      ${passwordField({
        label: "Password lama",
        name: "currentPassword",
        autocomplete: "current-password",
      })}
      ${passwordField({
        label: "Password baru",
        name: "newPassword",
        autocomplete: "new-password",
      })}
      <p class="muted">Minimal 6 karakter. HP lain harus masuk lagi.</p>
      <p class="form-error" role="alert" hidden></p>
      <button type="submit" class="button button--primary form__submit">
        Simpan
      </button>
    </form>`,
  });
  const form = element.querySelector("form");

  enablePasswordToggles(form);
  form.querySelector("[data-close]").addEventListener("click", close);

  handleSubmit(form, async ({ currentPassword, newPassword }) => {
    if (newPassword === currentPassword)
      throw new Error("Password masih sama.");

    await onSubmit({ currentPassword, newPassword });
    close();
  });
};

export default openPasswordForm;
