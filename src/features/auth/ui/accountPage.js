import onAction from '../../../shared/ui/actions.js';
import avatar from '../../../shared/ui/avatar.js';
import {
  chip, loadError, segmented, skeleton,
} from '../../../shared/ui/components.js';
import { html, render } from '../../../shared/ui/html.js';
import icon from '../../../shared/ui/icon.js';
import { getTextSize, setTextSize } from '../../../shared/ui/textSize.js';
import showToast from '../../../shared/ui/toast.js';
import { downloadReport } from '../../reports/index.js';
import describeAuthError, { isWrongPassword, PHOTO_FAILED } from '../application/authErrors.js';
import openDeleteForm from './deleteForm.js';
import openEmailForm from './emailForm.js';
import openPasswordForm from './passwordForm.js';
import openProfileForm from './profileForm.js';

const row = (iconName, title, description, control) => html`<div class="account__row">
  ${chip(iconName)}<div><h2>${title}</h2><p class="muted">${description}</p></div>${control}</div>`;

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
  <section class="account__profile card">${avatar({ name: umkm || email, photoSrc }, 'avatar--large')}
    <div class="account__identity"><strong>${umkm || 'Nama toko belum diisi'}</strong><span>${name}</span><span class="muted">${email}</span>
      ${phone && html`<span class="muted">${phone}</span>`}${address && html`<span class="muted">${address}</span>`}</div>
    <button type="button" class="button button--primary button--compact" data-action="editProfile">${icon('edit', 18)}Perbarui profil</button></section>
  <section class="account__rows card">
  ${row('mail', 'Email', email, html`<button type="button" class="button button--soft button--compact" data-action="changeEmail">Ganti</button>`)}
  ${row('lock', 'Password', 'Ubah password Anda', html`<button type="button" class="button button--soft button--compact" data-action="changePassword">Ganti</button>`)}
  ${row('textSize', 'Ukuran tulisan', 'Sesuaikan ukuran teks.', html`<div data-text-size>${textSizes()}</div>`)}
  ${row('help', 'Bantuan', 'Cara memakai SimpleBiz.', html`<a class="button button--soft button--compact" href="/help">Buka</a>`)}
  ${row('logout', 'Keluar', 'Catatan toko Anda tetap tersimpan.', html`<button type="button" class="button button--soft button--compact" data-action="logout">Keluar</button>`)}</section>
  <button type="button" class="button button--plain-danger button--compact account__delete" data-action="deleteAccount">Hapus akun</button>`;

const createAccountPage = ({
  authService, reportService, cartDraft, guide,
}) => ({
  root, session, navigate, logout,
}) => {
  const { userId, email } = session;

  render(root, html`<main class="page"><div class="page__head"><h1>Akun saya</h1></div><div class="account" data-account></div></main>`);

  const content = root.querySelector('[data-account]');
  let profile = null;

  const load = async () => {
    render(content, skeleton('Memuat akun', 3));

    try {
      profile = await authService.getProfile(userId);
      render(content, accountView(profile, email));
    } catch (error) {
      console.error('Akun gagal dimuat:', error);
      render(content, loadError('Akun gagal dimuat'));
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

  const sendEmailLink = async ({ currentPassword, newEmail }) => {
    try {
      await authService.requestEmailChange(currentPassword, newEmail);
    } catch (error) {
      console.error('Tautan ganti email gagal dikirim:', error);
      throw new Error(isWrongPassword(error) ? 'Password salah.' : describeAuthError(error, 'Tautan gagal dikirim. Coba lagi.'));
    }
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

  const downloadAll = async () => {
    try {
      await downloadReport({ store: session, ...await reportService.getFullReport(userId) });
    } catch (error) {
      console.error('Data gagal diunduh:', error);
      throw new Error('Data gagal diunduh. Coba lagi.');
    }
  };

  const deleteAccount = async (password) => {
    try {
      await authService.deleteAccount(userId, password);
    } catch (error) {
      console.error('Akun gagal dihapus:', error);

      throw new Error(isWrongPassword(error)
        ? 'Password salah.'
        : describeAuthError(error, 'Akun belum selesai dihapus. Coba lagi.'));
    }

    cartDraft.clear();
    guide.clear(userId);
    await navigate('/', { replace: true });
    showToast('Akun sudah dihapus.');
  };

  onAction(root, {
    deleteAccount: () => openDeleteForm({ email, onDownload: downloadAll, onSubmit: deleteAccount }),
    retry: load,
    editProfile: () => openProfileForm({ profile, onSubmit: saveProfile }),
    changeEmail: () => openEmailForm({ email, onSubmit: sendEmailLink }),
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
