import { html } from "../../../shared/ui/html.js";
import describeAuthError from "../application/authErrors.js";
import mountAuthForm from "./authForm.js";

const createLoginPage =
  ({ authService }) =>
  ({ root, navigate }) =>
    mountAuthForm(root, {
      title: "Masuk",
      fields: [
        {
          label: "Email",
          name: "email",
          type: "email",
          autocomplete: "email",
        },
      ],
      passwordAutocomplete: "current-password",
      hint: html`<a class="auth__hint" href="/forgot-password"
        >Lupa password?</a
      >`,
      submitText: "Masuk",
      busyText: "Memeriksa",
      footer: html`Belum punya akun? <a href="/register">Daftar</a>`,
      onSubmit: async ({ email, password }) => {
        try {
          await authService.login(email, password);
        } catch (error) {
          console.error("Login gagal:", error);
          throw new Error(describeAuthError(error, "Gagal masuk. Coba lagi."));
        }

        const session = await authService.getSession();

        await navigate(session?.needsStoreName ? "/account" : "/dashboard");
      },
    });

export default createLoginPage;
