import avatar from '../../../shared/ui/avatar.js';
import openDialog from '../../../shared/ui/dialog.js';
import { html, render } from '../../../shared/ui/html.js';
import icon from '../../../shared/ui/icon.js';
import {
  isValidPhone, MAX_ADDRESS, MAX_NAME, normalizePhone,
} from '../domain/profile.js';
import handleSubmit from './submitForm.js';

const openProfileForm = ({ profile, onSubmit }) => {
  let photoFile = null;
  let { photoSrc } = profile;
  let previewUrl = '';

  const releasePreview = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = '';
  };

  const { element, close } = openDialog({
    label: 'Ubah profil',
    variant: 'sheet',
    onClose: releasePreview,
    content: html`<form class="form">
      <div class="dialog__head"><h2>Ubah profil</h2><button type="button" class="icon-button" data-close aria-label="Tutup" title="Tutup">${icon('close')}</button></div>
      <div class="avatar-field"><span data-preview></span>
        <label class="button button--soft button--compact">${icon('image', 18)}<span data-photo-text></span><input type="file" name="photo" accept="image/*" aria-label="Foto profil"></label>
        <button type="button" class="button button--soft button--compact" data-remove-photo>${icon('trash', 18)}Hapus foto</button></div>
      <label class="field"><span>Nama Anda</span><input name="name" autocomplete="name" maxlength="${MAX_NAME}" value="${profile.name}" required></label>
      <label class="field"><span>Nama toko</span><input name="umkm" autocomplete="organization" maxlength="${MAX_NAME}" value="${profile.umkm}" required></label>
      <label class="field"><span>Nomor HP toko (boleh kosong)</span><input name="phone" type="tel" autocomplete="tel" maxlength="20" value="${profile.phone}"></label>
      <label class="field"><span>Alamat toko (boleh kosong)</span><input name="address" autocomplete="street-address" maxlength="${MAX_ADDRESS}" value="${profile.address}"></label>
      <p class="muted">Nomor HP dan alamat ditulis di struk.</p>
      <p class="form-error" role="alert" hidden></p>
      <button type="submit" class="button button--primary form__submit">Simpan</button>
    </form>`,
  });
  const form = element.querySelector('form');
  const photoInput = form.querySelector('[name="photo"]');
  const removeButton = form.querySelector('[data-remove-photo]');

  const sync = () => {
    render(form.querySelector('[data-preview]'), avatar({ name: form.querySelector('[name="umkm"]').value, photoSrc }, 'avatar--large'));
    form.querySelector('[data-photo-text]').textContent = photoSrc ? 'Ganti foto' : 'Pilih foto';
    removeButton.hidden = !photoSrc;
  };

  const choosePhoto = (file) => {
    releasePreview();
    photoFile = file;
    previewUrl = file ? URL.createObjectURL(file) : '';
    photoSrc = previewUrl;
    sync();
  };

  photoInput.addEventListener('change', () => {
    if (photoInput.files[0]) choosePhoto(photoInput.files[0]);
  });
  removeButton.addEventListener('click', () => {
    photoInput.value = '';
    choosePhoto(null);
    photoInput.focus();
  });
  form.querySelector('[name="umkm"]').addEventListener('input', sync);
  form.querySelector('[data-close]').addEventListener('click', close);
  handleSubmit(form, async ({
    name, umkm, phone, address,
  }) => {
    if (!isValidPhone(normalizePhone(phone))) throw new Error('Nomor HP harus 9 sampai 14 angka.');
    await onSubmit({
      name, umkm, phone, address, photoFile, removePhoto: !photoSrc,
    });
    close();
  });
  sync();
};

export default openProfileForm;
