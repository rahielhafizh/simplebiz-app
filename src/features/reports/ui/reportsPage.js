import { describeFailure } from "../../../shared/lib/saveError.js";
import createStore from "../../../shared/lib/store.js";
import accountLink from "../../../shared/ui/accountLink.js";
import onAction from "../../../shared/ui/actions.js";
import setBusy from "../../../shared/ui/busy.js";
import {
  emptyState,
  loadError,
  skeleton,
} from "../../../shared/ui/components.js";
import { html, render } from "../../../shared/ui/html.js";
import icon from "../../../shared/ui/icon.js";
import {
  enableRangePicker,
  rangeSlot,
} from "../../../shared/ui/rangePicker.js";
import showToast, { showFailure } from "../../../shared/ui/toast.js";
import { ALREADY_PAID } from "../../debts/index.js";
import { openTransaction } from "../../sales/index.js";
import downloadReport from "./downloadReport.js";
import {
  dayDetail,
  moneySummary,
  productRanking,
  salesSummary,
} from "./reportView.js";

const layout = (session) =>
  html`<main class="page">
    <div class="page__head">
      <h1>Laporan</h1>
      ${rangeSlot}
      <button
        type="button"
        class="button button--line"
        data-action="download"
        data-busy=""
        aria-label="Unduh laporan PDF"
        title="Unduh laporan PDF"
      >
        ${icon("download")}<span class="wide-text">Unduh PDF</span></button
      >${accountLink(session)}
    </div>
    <div data-report></div>
  </main>`;

const shownDay = ({ report, selectedDate }) =>
  report.days.find(({ date }) => date === selectedDate) ?? report.days.at(-1);

const reportContent = (state) => {
  const { status, report, range, order, images, dayView } = state;

  if (status === "loading") return skeleton("Memuat laporan");
  if (status === "error") return loadError("Laporan gagal dimuat");

  const money =
    (report.days.length > 0 || report.spent !== 0 || report.income !== 0) &&
    moneySummary(report);

  if (!report.days.length) {
    return html`<div class="report">
      ${money}${emptyState({
        iconName: "chart",
        title: "Belum ada transaksi",
        text: "Penjualan Anda muncul di sini.",
      })}
    </div>`;
  }

  const day = shownDay(state);

  return html`<div class="report">
    ${money}${salesSummary(report, range, day.date)}
    <div class="report-columns">
      ${dayDetail(day, dayView)}${productRanking(
        report.products,
        order,
        (name) => images.get(name),
      )}
    </div>
  </div>`;
};

const createReportsPage =
  ({ reportService, productService, checkoutService, period }) =>
  ({ root, session }) => {
    const { userId } = session;

    render(root, layout(session));

    const find = (selector) => root.querySelector(selector);

    const store = createStore(
      {
        status: "loading",
        report: null,
        range: null,
        selectedDate: null,
        order: "highest",
        dayView: "products",
        images: new Map(),
      },
      (state) => {
        const scrollLeft = find(".chart")?.scrollLeft;

        render(find("[data-report]"), reportContent(state));

        const chart = find(".chart");

        if (chart) chart.scrollLeft = scrollLeft ?? chart.scrollWidth;
      },
    );

    const load = async () => {
      const range = period.range();

      store.set({ range, status: "loading", selectedDate: null });

      const setIfCurrent = (patch) => {
        if (store.get().range === range) store.set(patch);
      };

      try {
        setIfCurrent({
          report: await reportService.getReport(userId, range),
          status: "ready",
        });
      } catch (error) {
        console.error("Laporan gagal dimuat:", error);
        setIfCurrent({ status: "error" });
      }
    };

    const loadImages = async () => {
      try {
        const products = await productService.list(userId);

        store.set({
          images: new Map(
            products.map(({ name, imageSrc }) => [name, imageSrc]),
          ),
        });
      } catch (error) {
        console.error("Foto produk gagal dimuat:", error);
      }
    };

    const changeTransaction = async (run, message) => {
      const { range } = store.get();

      try {
        await run();

        const report = await reportService.getReport(userId, range);

        if (store.get().range === range) store.set({ report });

        showToast(message);
      } catch (error) {
        console.error("Transaksi gagal diubah:", error);

        showFailure(
          error.code === ALREADY_PAID
            ? "Hutang sudah dibayar. Hapus dulu catatan bayarnya."
            : describeFailure(error, "Transaksi gagal diubah. Coba lagi."),
        );
      }
    };

    const showTransaction = (index) => {
      const { date, history } = shownDay(store.get());

      openTransaction({
        store: session,
        date,
        transaction: history[index],
        onCancel: () =>
          changeTransaction(
            () => checkoutService.cancel(userId, date, index, history[index]),
            "Transaksi dibatalkan.",
          ),
        onRestore: () =>
          changeTransaction(
            () => checkoutService.restore(userId, date, index, history[index]),
            "Transaksi dikembalikan.",
          ),
      });
    };

    const download = async (button) => {
      const { status, report, range } = store.get();

      if (status !== "ready" || button.hasAttribute("aria-busy")) return;

      if (report.left === null) {
        showFailure("Laporan belum lengkap. Muat ulang halaman.");
        return;
      }

      if (
        !report.transactions &&
        !report.expenses.length &&
        !report.payments.length
      ) {
        showFailure("Belum ada catatan.");
        return;
      }

      setBusy(button, true);

      try {
        await downloadReport({ store: session, range, report });
      } catch (error) {
        console.error("Laporan PDF gagal dibuat:", error);
        showFailure("Laporan gagal dibuat. Periksa internet.");
      } finally {
        setBusy(button, false);
      }
    };

    onAction(root, {
      retry: load,
      day: ({ dataset: { date } }) => store.set({ selectedDate: date }),
      dayView: ({ dataset: { value } }) => store.set({ dayView: value }),
      transaction: ({ dataset: { index } }) => showTransaction(Number(index)),
      download,
      order: ({ dataset: { value } }) => store.set({ order: value }),
    });

    enableRangePicker(root, { period, onChange: load });

    return Promise.all([load(), loadImages()]);
  };

export default createReportsPage;
