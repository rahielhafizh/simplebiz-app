import onAction from '../../../shared/ui/actions.js';
import avatar from '../../../shared/ui/avatar.js';
import { emptyMessage, loadError, segmented } from '../../../shared/ui/components.js';
import { html, render } from '../../../shared/ui/html.js';
import icon from '../../../shared/ui/icon.js';
import { getTextSize, setTextSize } from '../../../shared/ui/textSize.js';
import showToast from '../../../shared/ui/toast.js';
import describeAuthError, { isWrongPassword, PHOTO_FAILED } from '../application/authErrors.js';
import openPasswordForm from './passwordForm.js';
import openProfileForm from './profileForm.js';

const row = (iconName, title, description, control) => html`<div class="account__row">
  <span class="account__icon">${icon(iconName, 22)}</span><div><h2>${title}</h2><p class="muted">${description}</p></div>${control}</div>`;

const textSizes = () => {
  const size = getTextSize();
  return segmented('textSize', [
    { text: 'Biasa', value: 'normal', active: size === 'normal' },
    { text: 'Besar', value: 'large', active: size === 'large' },
  ]);
};

const accountView = ({
  name, umkm, phone, address, photoSrc,
}, email) => html`
  <div class="account__profile">${avatar({ name: umkm || email, photoSrc }, 'avatar--large')}
    <div class="account__identity"><strong>${umkm || 'Nama toko belum diisi'}</strong><span>${name}</span><span class="muted">${email}</span>
      ${phone && html`<span class="muted">${phone}</span>`}${address && html`<span class="muted">${address}</span>`}</div>
    <button type="button" class="button button--primary button--compact" data-action="editProfile">${icon('edit', 18)}Ubah profil</button></div>
  ${row('lock', 'Password', 'Ganti bila ada orang lain yang tahu.', html`<button type="button" class="button button--soft button--compact" data-action="changePassword">Ganti</button>`)}
  ${row('textSize', 'Ukuran tulisan', 'Berlaku di HP atau komputer ini saja.', html`<div data-text-size>${textSizes()}</div>`)}
  ${row('logout', 'Keluar', 'Catatan toko Anda tetap tersimpan.', html`<button type="button" class="button button--soft button--compact" data-action="logout">Keluar</button>`)}`;

const createAccountPage = ({ authService }) => ({
  root, session: { userId, email }, navigate, logout,
}) => {
  render(root, html`<main class="page"><div class="account"><div class="page__head"><h1>Akun saya</h1></div><div data-account></div></div></main>`);
  const content = root.querySelector('[data-account]');
  let profile = null;

  const load = async () => {
    render(content, emptyMessage('Memuat akun'));
    try {
      profile = await authService.getProfile(userId);
      render(content, accountView(profile, email));
    } catch (error) {
      console.error('Akun gagal dimuat:', error);
      render(content, loadError('Akun gagal dimuat.'));
    }
  };

  const saveProfile = async (input) => {
    try {
      await authService.updateProfile(userId, input);
    } catch (error) {
      console.error('Profil gagal disimpan:', error);
      throw new Error(error.code === PHOTO_FAILED
        ? 'Foto tidak bisa dibuka. Pilih foto lain.'
        : 'Profil gagal disimpan. Coba lagi.');
    }
    if (root.isConnected) await navigate('/account', { replace: true });
    showToast('Profil tersimpan.');
  };

  const savePassword = async ({ currentPassword, newPassword }) => {
    try {
      await authService.changePassword(currentPassword, newPassword);
    } catch (error) {
      console.error('Password gagal diganti:', error);
      throw new Error(isWrongPassword(error)
        ? 'Password lama salah.'
        : describeAuthError(error, 'Password gagal diganti. Coba lagi.'));
    }
  };

  onAction(root, {
    retry: load,
    editProfile: () => openProfileForm({ profile, onSubmit: saveProfile }),
    changePassword: () => openPasswordForm({
      email,
      onSubmit: async (input) => {
        await savePassword(input);
        showToast('Password sudah diganti.', document.body);
      },
    }),
    textSize: ({ dataset: { value } }) => {
      setTextSize(value);
      render(content.querySelector('[data-text-size]'), textSizes());
    },
    logout,
  });

  return load();
};

export default createAccountPage;
