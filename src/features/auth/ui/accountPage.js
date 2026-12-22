import { describeFailure } from "../../../shared/lib/saveError.js";
import onAction from "../../../shared/ui/actions.js";
import avatar from "../../../shared/ui/avatar.js";
import setBusy from "../../../shared/ui/busy.js";
import {
  chip,
  loadError,
  segmented,
  skeleton,
} from "../../../shared/ui/components.js";
import { html, render } from "../../../shared/ui/html.js";
import icon from "../../../shared/ui/icon.js";
import { getTextSize, setTextSize } from "../../../shared/ui/textSize.js";
import showToast, { showFailure } from "../../../shared/ui/toast.js";
import { downloadReport } from "../../reports/index.js";
import describeAuthError, {
  isWrongPassword,
  PHOTO_FAILED,
} from "../application/authErrors.js";
import openDeleteForm from "./deleteForm.js";
import openEmailForm from "./emailForm.js";
import openLostPhone from "./lostPhoneDialog.js";
import openPasswordForm from "./passwordForm.js";
import openProfileForm from "./profileForm.js";

const row = (iconName, title, description, control) =>
  html`<div class="account__row">
    ${chip(iconName)}
    <div>
      <h2>${title}</h2>
      <p class="muted">${description}</p>
    </div>
    ${control}
  </div>`;

const textSizes = () => {
  const size = getTextSize();

  return segmented("textSize", [
    { text: "Kecil", value: "small", active: size === "small" },
    { text: "Sedang", value: "normal", active: size === "normal" },
    { text: "Besar", value: "large", active: size === "large" },
  ]);
};

const emailStatus = (email, isVerified) =>
  html`${email}${isVerified &&
  html` <span class="tag tag--success">Terverifikasi</span>`}${isVerified ===
    false &&
  html` <span class="tag tag--gold">Belum terverifikasi</span>
    <span class="account__hint">Buka tautan pada email.</span>
    <button
      type="button"
      class="button button--plain button--compact account__resend"
      data-action="sendVerification"
      data-busy="Mengirim"
    >
      Kirim ulang
    </button>`}`;

const accountView = (
  { name, umkm, phone, address, photoSrc },
  email,
  isVerified,
) =>
  html` <section class="account__profile card">
      ${avatar({ name: umkm || email, photoSrc }, "avatar--large")}
      <div class="account__identity">
        <strong>${umkm || "Nama toko belum diisi"}</strong><span>${name}</span
        ><span class="muted">${email}</span> ${phone &&
        html`<span class="muted">${phone}</span>`}${address &&
        html`<span class="muted">${address}</span>`}
      </div>
      <button
        type="button"
        class="button button--primary button--compact"
        data-action="editProfile"
      >
        ${icon("edit", 18)}Perbarui profil
      </button>
    </section>
    <section class="account__rows card">
      ${row(
        "mail",
        "Email",
        emailStatus(email, isVerified),
        html`<button
          type="button"
          class="button button--soft button--compact"
          data-action="changeEmail"
        >
          Ubah
        </button>`,
      )}
      ${row(
        "lock",
        "Password",
        "Ubah password",
        html`<button
          type="button"
          class="button button--soft button--compact"
          data-action="changePassword"
        >
          Ubah
        </button>`,
      )}
      ${row(
        "phone",
        "HP hilang?",
        "Amankan akun",
        html`<button
          type="button"
          class="button button--soft button--compact"
          data-action="lostPhone"
        >
          Lihat
        </button>`,
      )}
      ${row(
        "textSize",
        "Ukuran tulisan",
        "Atur ukuran teks",
        html`<div data-text-size>${textSizes()}</div>`,
      )}
      ${row(
        "help",
        "Bantuan",
        "Cara memakai SimpleBiz",
        html`<a class="button button--soft button--compact" href="/help"
          >Buka</a
        >`,
      )}
      ${row(
        "logout",
        "Keluar",
        "Keluar dari SimpleBiz",
        html`<button
          type="button"
          class="button button--soft button--compact"
          data-action="logout"
        >
          Keluar
        </button>`,
      )}
    </section>
    <button
      type="button"
      class="button button--plain-danger button--compact account__delete"
      data-action="deleteAccount"
    >
      Hapus akun
    </button>`;

const createAccountPage =
  ({ authService, reportService, checkoutService, cartDraft, guide }) =>
  ({ root, session, navigate, logout }) => {
    const { userId, email } = session;

    render(
      root,
      html`<main class="page">
        <div class="page__head"><h1>Akun saya</h1></div>
        <div class="account" data-account></div>
      </main>`,
    );

    const content = root.querySelector("[data-account]");
    let profile = null;

    const saveProfile = async (input) => {
      try {
        await authService.updateProfile(userId, input);
      } catch (error) {
        console.error("Profil gagal disimpan:", error);

        throw new Error(
          error.code === PHOTO_FAILED
            ? "Foto tidak terbaca. Pilih foto lain."
            : describeFailure(error, "Profil gagal disimpan. Coba lagi."),
        );
      }

      if (root.isConnected) await navigate("/account", { replace: true });

      showToast("Profil tersimpan.");
    };

    const editProfile = () =>
      openProfileForm({ profile, onSubmit: saveProfile });

    const load = async () => {
      render(content, skeleton("Memuat akun", 3));

      try {
        const [loaded, isVerified] = await Promise.all([
          authService.getProfile(userId),
          authService.isEmailVerified(),
        ]);

        profile = loaded;
        render(content, accountView(profile, email, isVerified));
        if (!profile.umkm && root.isConnected) editProfile();
      } catch (error) {
        console.error("Akun gagal dimuat:", error);
        render(content, loadError("Akun gagal dimuat"));
      }
    };

    const sendEmailLink = async ({ currentPassword, newEmail }) => {
      try {
        await authService.requestEmailChange(currentPassword, newEmail);
      } catch (error) {
        console.error("Tautan ubah email gagal dikirim:", error);
        throw new Error(
          isWrongPassword(error)
            ? "Password salah."
            : describeAuthError(error, "Tautan gagal dikirim. Coba lagi."),
        );
      }
    };

    const savePassword = async ({ currentPassword, newPassword }) => {
      try {
        await authService.changePassword(currentPassword, newPassword);
      } catch (error) {
        console.error("Password gagal diubah:", error);

        throw new Error(
          isWrongPassword(error)
            ? "Password lama salah."
            : describeAuthError(error, "Password gagal diubah. Coba lagi."),
        );
      }
    };

    const changePassword = () =>
      openPasswordForm({
        email,
        onSubmit: async (input) => {
          await savePassword(input);
          showToast("Password diubah.", document.body);
        },
      });

    const resendVerification = async (button) => {
      if (button.disabled) return;

      button.disabled = true;
      setBusy(button, true);

      try {
        const isSent = await authService.sendVerification(userId);

        if (isSent) showToast("Tautan terkirim. Periksa juga folder Spam.");
        else showFailure("Tautan baru saja dikirim. Tunggu 1 menit.");
      } catch (error) {
        console.error("Email verifikasi gagal dikirim:", error);
        showFailure(
          describeAuthError(error, "Tautan gagal dikirim. Coba lagi."),
        );
      } finally {
        button.disabled = false;
        setBusy(button, false);
      }
    };

    const downloadAll = async () => {
      try {
        await downloadReport({
          store: session,
          ...(await reportService.getFullReport(userId)),
        });
      } catch (error) {
        console.error("Data gagal diunduh:", error);
        throw new Error("Data gagal diunduh. Coba lagi.");
      }
    };

    const deleteAccount = async (password) => {
      try {
        await authService.deleteAccount(userId, password);
      } catch (error) {
        console.error("Akun gagal dihapus:", error);

        throw new Error(
          isWrongPassword(error)
            ? "Password salah."
            : describeAuthError(error, "Akun gagal dihapus. Coba lagi."),
        );
      }

      cartDraft.clear();
      checkoutService.forgetPending();
      guide.clear(userId);
      await navigate("/", { replace: true });
      showToast("Akun dihapus.");
    };

    onAction(root, {
      deleteAccount: () =>
        openDeleteForm({
          email,
          onDownload: downloadAll,
          onSubmit: deleteAccount,
        }),
      retry: load,
      editProfile,
      sendVerification: resendVerification,
      lostPhone: () => openLostPhone({ onChangePassword: changePassword }),
      changeEmail: () => openEmailForm({ email, onSubmit: sendEmailLink }),
      changePassword,
      textSize: ({ dataset: { value } }) => {
        setTextSize(value);
        render(content.querySelector("[data-text-size]"), textSizes());
      },
      logout,
    });

    return load();
  };

export default createAccountPage;
