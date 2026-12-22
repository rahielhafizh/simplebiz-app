import openDialog from "../../../shared/ui/dialog.js";
import { html } from "../../../shared/ui/html.js";
import icon from "../../../shared/ui/icon.js";
import handleSubmit from "../../../shared/ui/submitForm.js";
import { enablePasswordToggles, passwordField } from "./passwordField.js";

const showSent = (email) => {
  const { element, close } = openDialog({
    label: "Periksa email",
    content: html`<span class="success-mark">${icon("mail", 24)}</span>
      <h2>Periksa email</h2>
      <p class="muted">
        Buka tautan di <strong>${email}</strong>, lalu masuk lagi. Periksa juga
        folder Spam.
      </p>
      <button type="button" class="button button--primary" data-close>
        Mengerti
      </button>`,
  });

  element.querySelector("[data-close]").addEventListener("click", close);
};

const openEmailForm = ({ email, onSubmit }) => {
  const { element, close } = openDialog({
    label: "Ubah email",
    variant: "sheet",
    content: html`<form class="form">
      <div class="dialog__head">
        <h2>Ubah email</h2>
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
      <label class="field"
        ><span>Email baru</span
        ><input type="email" name="newEmail" autocomplete="email" required
      /></label>
      ${passwordField({
        label: "Password",
        name: "currentPassword",
        autocomplete: "current-password",
      })}
      <div class="note">
        ${icon("mail")}<span>Email berubah setelah tautannya dibuka.</span>
      </div>
      <p class="form-error" role="alert" hidden></p>
      <button
        type="submit"
        class="button button--primary form__submit"
        data-busy="Mengirim"
      >
        Kirim tautan
      </button>
    </form>`,
  });
  const form = element.querySelector("form");

  enablePasswordToggles(form);
  form.querySelector("[data-close]").addEventListener("click", close);

  handleSubmit(form, async (values) => {
    const newEmail = values.newEmail.trim();

    if (newEmail.toLowerCase() === email.toLowerCase())
      throw new Error("Email masih sama.");

    await onSubmit({ currentPassword: values.currentPassword, newEmail });
    close();
    showSent(newEmail);
  });
};

export default openEmailForm;
