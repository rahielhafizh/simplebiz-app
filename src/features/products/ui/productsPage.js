import createStore from '../../../shared/lib/store.js';
import onAction from '../../../shared/ui/actions.js';
import { emptyMessage, loadError, searchField } from '../../../shared/ui/components.js';
import openDialog from '../../../shared/ui/dialog.js';
import { html, render } from '../../../shared/ui/html.js';
import icon from '../../../shared/ui/icon.js';
import productImage from '../../../shared/ui/productImage.js';
import showToast from '../../../shared/ui/toast.js';
import { PHOTO_FAILED } from '../application/productService.js';
import { filterByName } from '../domain/product.js';
import openProductForm from './productForm.js';
import productTile from './productTile.js';

const SAVE_FAILED = 'Produk gagal disimpan. Coba lagi.';
const PHOTO_FAILED_MESSAGE = 'Foto tidak bisa diproses, produk belum disimpan. Pilih foto lain atau hapus fotonya.';
const REMOVE_FAILED = 'Produk gagal dihapus. Coba lagi.';

const productMenu = ({ id, name, imageSrc }) => html`
  <button type="button" class="icon-button tile__more" data-popover-trigger aria-expanded="false" aria-label="Tindakan untuk ${name}">${icon('more')}</button>
  <div class="menu tile__menu" data-popover="menu" hidden>${imageSrc && html`
    <button type="button" data-action="view" data-id="${id}">${icon('eye', 18)}Lihat foto</button>`}
    <button type="button" data-action="edit" data-id="${id}">${icon('edit', 18)}Perbarui</button>
    <button type="button" class="is-danger" data-action="remove" data-id="${id}">${icon('trash', 18)}Hapus</button>
  </div>`;

const showPhoto = (product) => {
  const { element, close } = openDialog({
    label: `Foto ${product.name}`,
    variant: 'photo',
    content: html`<div class="dialog__head"><h2>${product.name}</h2><button type="button" class="icon-button" data-action="close" aria-label="Tutup" title="Tutup">${icon('close')}</button></div>
      ${productImage(product, 'photo-view')}`,
  });
  onAction(element, { close });
};

const confirmRemoval = ({ name }, onConfirm) => {
  const { element, close } = openDialog({
    label: `Hapus ${name}?`,
    content: html`<h2>Hapus ${name}?</h2><p class="muted">Produk tidak bisa dikembalikan.</p>
      <div class="dialog__actions"><button type="button" class="button button--soft" data-action="cancel">Batal</button><button type="button" class="button button--danger" data-action="confirm">Hapus</button></div>`,
  });
  onAction(element, {
    cancel: close,
    confirm: () => {
      close();
      onConfirm();
    },
  });
};

const productList = ({ status, products, query }) => {
  if (status === 'loading') return emptyMessage('Memuat produk');
  if (status === 'error') return loadError('Produk gagal dimuat.');
  if (!products.length) return emptyMessage('Belum ada produk');
  const visible = filterByName(products, query);
  if (!visible.length) return emptyMessage('Barang tidak ditemukan');
  return html`<div class="tiles tiles--wide">${visible.map((product) => productTile(product, {
    action: 'edit', label: `Perbarui ${product.name}`, extra: productMenu(product),
  }))}</div>`;
};

const createProductsPage = ({ productService }) => ({ root, session: { userId } }) => {
  render(root, html`<main class="page">
    <div class="page__head"><h1>Produk</h1>${searchField('Cari barang')}<button type="button" class="button button--primary button--compact" data-action="add">${icon('plus', 18)}Tambah</button></div>
    <div data-list></div>
  </main>`);

  const list = root.querySelector('[data-list]');
  const store = createStore(
    { status: 'loading', products: [], query: '' },
    (state) => render(list, productList(state)),
  );
  const find = (id) => store.get().products.find((product) => product.id === id);

  const load = async () => {
    try {
      store.set({ products: await productService.list(userId), status: 'ready' });
    } catch (error) {
      console.error('Produk gagal dimuat:', error);
      store.set({ status: 'error' });
    }
  };

  /** Menjalankan perubahan lalu memuat ulang daftar dari database. */
  const change = async (run, failureMessage) => {
    try {
      await run();
    } catch (error) {
      console.error(failureMessage, error);
      showToast(error.code === PHOTO_FAILED ? PHOTO_FAILED_MESSAGE : failureMessage);
      return false;
    }
    await load();
    return true;
  };

  onAction(root, {
    retry: () => {
      store.set({ status: 'loading' });
      load();
    },
    add: () => openProductForm({
      onSubmit: (input) => change(() => productService.create(userId, input), SAVE_FAILED),
    }),
    edit: ({ dataset: { id } }) => openProductForm({
      product: find(id),
      onSubmit: (input) => change(() => productService.update(userId, id, input), SAVE_FAILED),
    }),
    view: ({ dataset: { id } }) => showPhoto(find(id)),
    remove: ({ dataset: { id } }) => confirmRemoval(
      find(id),
      () => change(() => productService.remove(userId, id), REMOVE_FAILED),
    ),
  });
  root.querySelector('[name="search"]').addEventListener('input', ({ target }) => store.set({ query: target.value }));

  store.set({});
  return load();
};

export default createProductsPage;
