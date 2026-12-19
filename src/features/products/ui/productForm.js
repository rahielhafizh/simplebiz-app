import { digitsOnly, formatRupiah } from '../../../shared/lib/currency.js';
import openDialog from '../../../shared/ui/dialog.js';
import { html, render } from '../../../shared/ui/html.js';
import icon from '../../../shared/ui/icon.js';
import productImage from '../../../shared/ui/productImage.js';
import { isValidProduct, priceOf } from '../domain/product.js';

/** Panel tambah dan perbarui. onSubmit menerima { name, price, imageFile } dan mengembalikan berhasil atau tidak. */
const openProductForm = ({ product, onSubmit }) => {
  const title = product ? 'Perbarui produk' : 'Produk baru';
  let price = product ? digitsOnly(Math.round(priceOf(product))) : '';
  let imageFile = null;
  let previewUrl = '';
  let saving = false;

  const releasePreview = () => previewUrl && URL.revokeObjectURL(previewUrl);

  const dialog = openDialog({
    label: title,
    variant: 'sheet',
    onClose: releasePreview,
    content: html`<form class="form" novalidate>
      <div class="dialog__head"><h2>${title}</h2><button type="button" class="icon-button" data-close aria-label="Tutup" title="Tutup">${icon('close')}</button></div>
      <div class="photo-field"><label><span data-preview></span><span class="photo-field__button">${icon('image', 18)}<span data-photo-text></span></span><input type="file" name="image" accept="image/*" aria-label="Foto produk"></label>
        <button type="button" class="icon-button photo-field__clear" data-clear-photo aria-label="Batalkan foto" title="Batalkan foto" hidden>${icon('trash', 18)}</button></div>
      <label class="field"><span>Nama produk</span><input name="name" autocomplete="off" value="${product?.name}"></label>
      <label class="field"><span>Harga produk</span><input name="price" inputmode="numeric" autocomplete="off" placeholder="Rp0" value="${price && formatRupiah(price)}"></label>
      <button type="submit" class="button button--primary form__submit">${product ? 'Simpan' : 'Tambah'}</button>
    </form>`,
  });

  const form = dialog.element.querySelector('form');
  const field = (name) => form.querySelector(`[name="${name}"]`);
  const submit = form.querySelector('[type="submit"]');

  const sync = () => {
    const name = field('name').value;
    const imageSrc = previewUrl || product?.imageSrc;
    render(form.querySelector('[data-preview]'), productImage({ name, imageSrc }, 'photo-field__photo'));
    form.querySelector('[data-photo-text]').textContent = imageSrc ? 'Ganti' : 'Pilih foto';
    form.querySelector('[data-clear-photo]').hidden = saving || !imageFile;
    submit.disabled = saving || !isValidProduct({ name, price });
  };

  field('name').addEventListener('input', sync);
  field('price').addEventListener('input', ({ target }) => {
    price = digitsOnly(target.value);
    target.value = price ? formatRupiah(price) : '';
    sync();
  });
  field('image').addEventListener('change', ({ target }) => {
    const [file] = target.files;
    if (!file) return;
    releasePreview();
    imageFile = file;
    previewUrl = URL.createObjectURL(file);
    sync();
  });
  form.querySelector('[data-clear-photo]').addEventListener('click', () => {
    releasePreview();
    imageFile = null;
    previewUrl = '';
    field('image').value = '';
    sync();
    field('image').focus();
  });
  form.querySelector('[data-close]').addEventListener('click', dialog.close);
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (submit.disabled) return;
    saving = true;
    sync();
    const isSaved = await onSubmit({ name: field('name').value, price, imageFile });
    saving = false;
    if (isSaved) dialog.close();
    else sync();
  });
  sync();
};

export default openProductForm;
