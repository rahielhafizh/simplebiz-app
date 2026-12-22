import accountLink from "../../../shared/ui/accountLink.js";
import onAction from "../../../shared/ui/actions.js";
import { chip } from "../../../shared/ui/components.js";
import { html, render } from "../../../shared/ui/html.js";
import icon from "../../../shared/ui/icon.js";

const TOPICS = [
  {
    iconName: "receipt",
    title: "Mencatat penjualan",
    steps: [
      "Ketuk produk. Beli banyak? Ketik jumlahnya di Keranjang.",
      "Isi uang yang diterima.",
      "Ketuk Konfirmasi.",
    ],
    link: ["/dashboard", "Buka Beranda"],
  },
  {
    iconName: "box",
    title: "Menambah produk",
    steps: [
      "Buka Produk, lalu ketuk Tambah.",
      "Isi nama dan harga.",
      "Ketuk Simpan.",
    ],
    link: ["/product", "Buka Produk"],
  },
  {
    iconName: "book",
    title: "Mencatat hutang",
    steps: [
      "Pilih produk, lalu ketuk Hutang.",
      "Pilih atau tulis nama.",
      "Saat dibayar, buka Hutang, pilih nama, lalu ketuk Bayar.",
    ],
    link: ["/debt", "Buka Hutang"],
  },
  {
    iconName: "wallet",
    title: "Mencatat pengeluaran",
    steps: [
      "Ketuk Catat pengeluaran.",
      "Isi jumlah dan jenisnya.",
      "Ketuk Simpan.",
    ],
    link: ["/expense", "Buka Pengeluaran"],
  },
  {
    iconName: "undo",
    title: "Membatalkan transaksi",
    steps: [
      "Pilih hari di Laporan, lalu ketuk Transaksi.",
      "Ketuk transaksi yang salah.",
      "Ketuk Batalkan transaksi.",
    ],
    link: ["/transaction", "Buka Laporan"],
  },
  {
    iconName: "print",
    title: "Mengirim struk",
    steps: [
      "Ketuk Kirim struk setelah transaksi.",
      "Pilih WhatsApp atau aplikasi lain.",
      "Struk lama ada di Laporan.",
    ],
    link: ["/transaction", "Buka Laporan"],
  },
  {
    iconName: "lock",
    title: "Menjaga akun",
    steps: [
      "Buka tautan verifikasi pada email.",
      "Lupa password? Ketuk Lupa password saat masuk.",
      "HP hilang? Ubah password dari HP lain.",
    ],
    link: ["/account", "Buka Akun saya"],
  },
];

const topic = ({ iconName, title, steps, link: [href, text] }) =>
  html`<details class="help card">
    <summary>${chip(iconName)}<span>${title}</span>${icon("next", 18)}</summary>
    <ol>
      ${steps.map((step) => html`<li>${step}</li>`)}
    </ol>
    <a class="button button--soft button--compact" href="${href}">${text}</a>
  </details>`;

const createHelpPage =
  ({ guide }) =>
  ({ root, session, navigate }) => {
    render(
      root,
      html`<main class="page">
        <div class="page__head">
          <a
            class="icon-button page__back"
            href="/account"
            aria-label="Kembali"
            title="Kembali"
            >${icon("back")}</a
          >
          <h1>Bantuan</h1>
          ${accountLink(session)}
        </div>
        <div class="helps">
          ${TOPICS.map(topic)}<button
            type="button"
            class="button button--plain button--compact"
            data-action="restartGuide"
          >
            Ulangi panduan
          </button>
        </div>
      </main>`,
    );

    onAction(root, {
      restartGuide: () => {
        guide.restart(session.userId);
        navigate("/dashboard");
      },
    });
  };

export default createHelpPage;
