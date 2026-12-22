import {
  ALREADY_SAVED,
  describeFailure,
  describeUnsure,
} from "../../../shared/lib/saveError.js";
import createStore from "../../../shared/lib/store.js";
import accountLink from "../../../shared/ui/accountLink.js";
import onAction from "../../../shared/ui/actions.js";
import {
  emptyState,
  loadError,
  searchField,
  skeleton,
} from "../../../shared/ui/components.js";
import openConfirm from "../../../shared/ui/confirmDialog.js";
import openDialog from "../../../shared/ui/dialog.js";
import { html, render } from "../../../shared/ui/html.js";
import icon from "../../../shared/ui/icon.js";
import productImage from "../../../shared/ui/productImage.js";
import showToast, { showFailure } from "../../../shared/ui/toast.js";
import { PHOTO_FAILED } from "../application/productService.js";
import { filterByName } from "../domain/product.js";
import openProductForm from "./productForm.js";
import productTile from "./productTile.js";

const SAVE_FAILED = "Produk gagal disimpan. Coba lagi.";
const PHOTO_FAILED_MESSAGE = "Foto tidak terbaca. Pilih foto lain atau hapus.";
const REMOVE_FAILED = "Produk gagal dihapus. Coba lagi.";

const describeCreate = (error) =>
  error.code === ALREADY_SAVED
    ? `${error.saved.name} tadi sudah tersimpan. Produk lain? Ketuk Simpan lagi.`
    : describeUnsure(error);

const productMenu = ({ id, name, imageSrc }) =>
  html` <button
      type="button"
      class="icon-button tile__more"
      data-popover-trigger
      aria-expanded="false"
      aria-label="Tindakan untuk ${name}"
    >
      ${icon("more")}
    </button>
    <div class="menu tile__menu" data-popover="menu" hidden>
      <strong class="tile__menu-title">${name}</strong>${imageSrc &&
      html` <button type="button" data-action="view" data-id="${id}">
        ${icon("eye", 18)}Lihat foto
      </button>`}
      <button type="button" data-action="edit" data-id="${id}">
        ${icon("edit", 18)}Ubah
      </button>
      <button
        type="button"
        class="is-danger"
        data-action="remove"
        data-id="${id}"
      >
        ${icon("trash", 18)}Hapus
      </button>
    </div>`;

const showPhoto = (product) => {
  const { element, close } = openDialog({
    label: `Foto ${product.name}`,
    variant: "photo",
    content: html`<div class="dialog__head">
        <h2>${product.name}</h2>
        <button
          type="button"
          class="icon-button"
          data-action="close"
          aria-label="Tutup"
          title="Tutup"
        >
          ${icon("close")}
        </button>
      </div>
      ${productImage(product, "photo-view")}`,
  });

  onAction(element, { close });
};

const addButton = (text) =>
  html`<button type="button" class="button button--primary" data-action="add">
    ${icon("plus")}${text}
  </button>`;

const productList = ({ status, products, query }) => {
  if (status === "loading") return skeleton("Memuat produk", 8, "tiles");
  if (status === "error") return loadError("Produk gagal dimuat");

  if (!products.length) {
    return emptyState({
      iconName: "box",
      title: "Belum ada produk",
      text: "Cukup nama dan harga.",

      action: addButton("Tambah produk"),
    });
  }

  const visible = filterByName(products, query);

  if (!visible.length) {
    return emptyState({
      iconName: "search",
      title: `Tidak ada “${query.trim()}”`,
      text: "Coba kata lain.",
    });
  }

  return html`<div class="tiles tiles--wide">
    ${visible.map((product) =>
      productTile(product, {
        action: "edit",
        label: `Ubah ${product.name}`,
        extra: productMenu(product),
      }),
    )}
  </div>`;
};

const createProductsPage =
  ({ productService, guide }) =>
  ({ root, session, navigate }) => {
    const { userId } = session;

    render(
      root,
      html`<main class="page">
        <div class="page__head">
          <h1>Produk</h1>
          ${searchField("Cari produk")}${addButton(
            html`<span>Tambah<span class="wide-text"> produk</span></span>`,
          )}${accountLink(session)}
        </div>
        <div data-list></div>
      </main>`,
    );

    const list = root.querySelector("[data-list]");
    const store = createStore(
      { status: "loading", products: [], query: "" },
      (state) => render(list, productList(state)),
    );
    const find = (id) =>
      store.get().products.find((product) => product.id === id);

    const load = async () => {
      try {
        store.set({
          products: await productService.list(userId),
          status: "ready",
        });
      } catch (error) {
        console.error("Produk gagal dimuat:", error);
        store.set({ status: "error" });
      }
    };

    const change = async (run, describe) => {
      try {
        await run();
      } catch (error) {
        console.error("Produk gagal diubah:", error);
        showFailure(
          error.code === PHOTO_FAILED ? PHOTO_FAILED_MESSAGE : describe(error),
        );
        if (error.code === ALREADY_SAVED) load();
        return false;
      }

      await load();
      return true;
    };

    onAction(root, {
      retry: () => {
        store.set({ status: "loading" });
        load();
      },
      add: () =>
        openProductForm({
          onSubmit: async (input) => {
            const isSaved = await change(
              () => productService.create(userId, input),
              describeCreate,
            );

            if (isSaved && guide.isActive(userId)) navigate("/dashboard");
            else if (isSaved) showToast("Produk tersimpan.", document.body);

            return isSaved;
          },
        }),
      edit: ({ dataset: { id } }) =>
        openProductForm({
          product: find(id),
          onSubmit: (input) =>
            change(
              () => productService.update(userId, id, input),
              (error) => describeFailure(error, SAVE_FAILED),
            ),
        }),
      view: ({ dataset: { id } }) => showPhoto(find(id)),
      remove: ({ dataset: { id } }) =>
        openConfirm({
          title: `Hapus ${find(id).name}?`,
          text: "Tidak bisa dikembalikan. Laporan lama tetap ada.",
          confirmText: "Hapus",
          onConfirm: () =>
            change(
              () => productService.remove(userId, id),
              (error) => describeFailure(error, REMOVE_FAILED),
            ),
        }),
    });

    root
      .querySelector('[name="search"]')
      .addEventListener("input", ({ target }) =>
        store.set({ query: target.value }),
      );

    store.set({});

    return load();
  };

export default createProductsPage;
