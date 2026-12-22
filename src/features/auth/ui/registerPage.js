import { html } from "../../../shared/ui/html.js";
import describeAuthError, {
  PROFILE_FAILED,
} from "../application/authErrors.js";
import mountAuthForm from "./authForm.js";

const createRegisterPage =
  ({ authService }) =>
  ({ root, navigate }) =>
    mountAuthForm(root, {
      title: "Daftar",
      fields: [
        { label: "Nama", name: "name", autocomplete: "name" },
        { label: "Nama toko", name: "umkm", autocomplete: "organization" },
        {
          label: "Email",
          name: "email",
          type: "email",
          autocomplete: "email",
        },
      ],
      passwordAutocomplete: "new-password",
      submitText: "Daftar",
      busyText: "Mendaftarkan",
      footer: html`Sudah punya akun? <a href="/login">Masuk</a>`,
      onSubmit: async (input) => {
        try {
          await authService.register(input);
        } catch (error) {
          console.error("Pendaftaran gagal:", error);

          throw new Error(
            error.code === PROFILE_FAILED
              ? "Nama toko belum tersimpan. Ketuk Daftar lagi."
              : describeAuthError(error, "Pendaftaran gagal. Coba lagi."),
          );
        }

        await navigate("/dashboard");
      },
    });

export default createRegisterPage;
