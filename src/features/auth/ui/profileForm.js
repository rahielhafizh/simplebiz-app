import avatar from "../../../shared/ui/avatar.js";
import openDialog from "../../../shared/ui/dialog.js";
import { html, render } from "../../../shared/ui/html.js";
import icon from "../../../shared/ui/icon.js";
import handleSubmit from "../../../shared/ui/submitForm.js";
import {
  isValidPhone,
  MAX_ADDRESS,
  MAX_NAME,
  normalizePhone,
} from "../domain/profile.js";

const openProfileForm = ({ profile, onSubmit }) => {
  const initial = {
    name: profile.name ?? "",
    umkm: profile.umkm ?? "",
    phone: profile.phone ?? "",
    address: profile.address ?? "",
  };
  const hadPhoto = Boolean(profile.photoSrc);

  let photoFile = null;
  let photoSrc = profile.photoSrc ?? "";
  let previewUrl = "";

  const releasePreview = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);

    previewUrl = "";
  };

  const { element, close } = openDialog({
    label: "Perbarui Profil",
    variant: "sheet",
    onClose: releasePreview,
    content: html`<form class="form">
      <div class="dialog__head">
        <h2>Perbarui Profil</h2>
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
      <div class="avatar-field">
        <span data-preview></span>
        <label class="button button--soft button--compact"
          >${icon("image", 18)}<span data-photo-text></span
          ><input
            type="file"
            name="photo"
            accept="image/*"
            aria-label="Foto profil"
        /></label>
        <button
          type="button"
          class="button button--soft button--compact"
          data-remove-photo
        >
          ${icon("trash", 18)}Hapus foto
        </button>
      </div>
      <label class="field"
        ><span>Nama Anda</span
        ><input
          name="name"
          autocomplete="name"
          maxlength="${MAX_NAME}"
          value="${initial.name}"
          required
      /></label>
      <label class="field"
        ><span>Nama toko</span
        ><input
          name="umkm"
          autocomplete="organization"
          maxlength="${MAX_NAME}"
          value="${initial.umkm}"
          required
      /></label>
      <label class="field"
        ><span>Nomor HP toko (opsional)</span
        ><input
          name="phone"
          type="tel"
          autocomplete="tel"
          maxlength="20"
          value="${initial.phone}"
      /></label>
      <label class="field"
        ><span>Alamat toko (opsional)</span
        ><input
          name="address"
          autocomplete="street-address"
          maxlength="${MAX_ADDRESS}"
          value="${initial.address}"
      /></label>
      <p class="muted">Nomor HP dan alamat ditulis di struk.</p>
      <p class="form-error" role="alert" hidden></p>
      <button type="submit" class="button button--primary form__submit">
        Simpan
      </button>
    </form>`,
  });

  const form = element.querySelector("form");
  const photoInput = form.querySelector('[name="photo"]');
  const umkmInput = form.querySelector('[name="umkm"]');
  const removeButton = form.querySelector("[data-remove-photo]");
  const previewSlot = form.querySelector("[data-preview]");
  const photoText = form.querySelector("[data-photo-text]");

  const sync = () => {
    render(
      previewSlot,
      avatar({ name: umkmInput.value, photoSrc }, "avatar--large"),
    );

    photoText.textContent = photoSrc ? "Ganti foto" : "Pilih foto";
    removeButton.hidden = !photoSrc;
  };

  const choosePhoto = (file) => {
    releasePreview();
    photoFile = file;
    previewUrl = file ? URL.createObjectURL(file) : "";
    photoSrc = previewUrl;
    sync();
  };

  photoInput.addEventListener("change", () => {
    const [file] = photoInput.files;

    if (file) choosePhoto(file);
  });

  removeButton.addEventListener("click", () => {
    photoInput.value = "";
    choosePhoto(null);
    photoInput.focus();
  });

  umkmInput.addEventListener("input", sync);
  form.querySelector("[data-close]").addEventListener("click", close);

  handleSubmit(form, async (values) => {
    const cleanPhone = (values.phone ?? "").trim();

    if (cleanPhone && !isValidPhone(normalizePhone(cleanPhone))) {
      throw new Error("Nomor HP harus 9 sampai 14 angka.");
    }

    await onSubmit({
      name: values.name,
      umkm: values.umkm,
      phone: cleanPhone,
      address: values.address,
      photoFile,
      removePhoto: hadPhoto && !photoSrc,
    });

    close();
  });

  sync();
};

export default openProfileForm;
