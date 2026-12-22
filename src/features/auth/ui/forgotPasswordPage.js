import { html, render } from "../../../shared/ui/html.js";
import icon from "../../../shared/ui/icon.js";
import describeAuthError from "../application/authErrors.js";
import mountAuthForm from "./authForm.js";

const createForgotPasswordPage =
  ({ authService }) =>
  ({ root }) =>
    mountAuthForm(root, {
      title: "Lupa password",
      intro: "Kami kirim tautan untuk membuat password baru.",
      fields: [
        {
          label: "Email",
          name: "email",
          type: "email",
          autocomplete: "email",
        },
      ],
      submitText: "Kirim tautan",
      busyText: "Mengirim",
      footer: html`<a href="/login">Kembali</a>`,
      onSubmit: async ({ email }) => {
        try {
          await authService.requestPasswordReset(email);
        } catch (error) {
          console.error("Email lupa password gagal dikirim:", error);
          throw new Error(
            describeAuthError(error, "Tautan gagal dikirim. Coba lagi."),
          );
        }

        root.querySelector(".auth__intro").remove();

        render(
          root.querySelector("form"),
          html`<div class="auth__sent" role="status">
            <span class="success-mark">${icon("mail", 24)}</span>
            <p>
              Jika <strong>${email}</strong> terdaftar, tautannya sudah dikirim.
            </p>
            <p>Periksa juga folder Spam.</p>
          </div>`,
        );
      },
    });

export default createForgotPasswordPage;
