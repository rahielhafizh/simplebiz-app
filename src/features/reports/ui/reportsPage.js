import { addDays, toIsoDate } from '../../../shared/lib/date.js';
import createStore from '../../../shared/lib/store.js';
import onAction from '../../../shared/ui/actions.js';
import { emptyMessage, loadError, segmented } from '../../../shared/ui/components.js';
import { html, render } from '../../../shared/ui/html.js';
import icon from '../../../shared/ui/icon.js';
import showToast from '../../../shared/ui/toast.js';
import { openTransaction } from '../../sales/index.js';
import toCsv from '../domain/salesCsv.js';
import { isValidRange } from '../domain/salesReport.js';
import {
  dailyChart, dayDetail, describeRange, productRanking, summary,
} from './reportView.js';

const layout = html`<main class="page">
  <div class="page__head page__head--between"><h1>Laporan</h1><div class="range">
    <div data-ranges></div>
    <button type="button" class="range__custom" data-popover-trigger aria-expanded="false" aria-label="Pilih rentang tanggal" title="Pilih rentang tanggal">${icon('calendar')}</button>
    <div class="panel range__panel" data-popover="panel" hidden>
      <label class="field"><span>Dari</span><input type="date" name="from"></label>
      <label class="field"><span>Sampai</span><input type="date" name="to"></label>
      <p class="form-error" role="alert" data-range-error hidden>Tanggal awal tidak boleh melewati tanggal akhir.</p>
    </div></div></div>
  <div data-report></div></main>`;

const saveFile = (name, text) => {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

const shownDay = ({ report, selectedDate }) => report.days.find(({ date }) => date === selectedDate) ?? report.days.at(-1);

const reportContent = (state) => {
  const {
    status, report, range, order, images, dayView,
  } = state;
  if (status === 'loading') return emptyMessage('Memuat laporan');
  if (status === 'error') return loadError('Laporan gagal dimuat.');
  if (!report.days.length) return emptyMessage(`Belum ada transaksi pada ${describeRange(range)}`);
  const day = shownDay(state);
  return html`${summary(report, range)}${dailyChart(report.days, day.date)}
    <div class="report-columns">${dayDetail(day, dayView)}${productRanking(report.products, order, (name) => images.get(name))}</div>`;
};

const createReportsPage = ({ reportService, productService, checkoutService }) => ({ root, session }) => {
  const { userId } = session;
  const today = toIsoDate(new Date());
  const presets = [
    { text: 'Hari ini', value: 'today', range: { from: today, to: today } },
    { text: '7 hari', value: 'week', range: { from: addDays(today, -6), to: today } },
  ];

  render(root, layout);
  const find = (selector) => root.querySelector(selector);
  const fromInput = find('[name="from"]');
  const toInput = find('[name="to"]');
  const rangeError = find('[data-range-error]');

  const renderRange = ({ from, to }) => {
    const options = presets.map((preset) => ({
      ...preset, active: preset.range.from === from && preset.range.to === to,
    }));
    render(find('[data-ranges]'), segmented('range', options));
    find('.range__custom').classList.toggle('is-active', !options.some(({ active }) => active));
    fromInput.value = from;
    toInput.value = to;
    rangeError.hidden = true;
  };

  const store = createStore({
    status: 'loading', report: null, range: null, selectedDate: null, order: 'highest', dayView: 'products', images: new Map(),
  }, (state, previous) => {
    if (state.range !== previous.range) renderRange(state.range);
    const scrollLeft = find('.chart')?.scrollLeft;
    render(find('[data-report]'), reportContent(state));
    const chart = find('.chart');
    if (chart) chart.scrollLeft = scrollLeft ?? chart.scrollWidth;
  });

  const load = async (range) => {
    store.set({ range, status: 'loading', selectedDate: null });
    const setIfCurrent = (patch) => { if (store.get().range === range) store.set(patch); };
    try {
      setIfCurrent({ report: await reportService.getReport(userId, range), status: 'ready' });
    } catch (error) {
      console.error('Laporan gagal dimuat:', error);
      setIfCurrent({ status: 'error' });
    }
  };

  const loadImages = async () => {
    try {
      const products = await productService.list(userId);
      store.set({ images: new Map(products.map(({ name, imageSrc }) => [name, imageSrc])) });
    } catch (error) {
      console.error('Foto produk gagal dimuat:', error);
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
      console.error('Transaksi gagal diubah:', error);
      showToast('Transaksi gagal diubah. Coba lagi.');
    }
  };

  const showTransaction = (index) => {
    const { date, history } = shownDay(store.get());
    openTransaction({
      store: session,
      date,
      transaction: history[index],
      onCancel: () => changeTransaction(() => checkoutService.cancel(userId, date, index), 'Transaksi dibatalkan.'),
      onRestore: () => changeTransaction(() => checkoutService.restore(userId, date, index), 'Transaksi dikembalikan.'),
    });
  };

  const download = () => {
    const { report, range: { from, to } } = store.get();
    if (!report.transactions) showToast('Belum ada penjualan untuk diunduh.');
    else saveFile(`penjualan-${from}-sampai-${to}.csv`, toCsv(report));
  };

  const applyCustomRange = () => {
    const range = { from: fromInput.value, to: toInput.value };
    if (!range.from || !range.to) return;
    if (isValidRange(range)) load(range);
    else rangeError.hidden = false;
  };

  onAction(root, {
    retry: () => load({ ...store.get().range }),
    range: ({ dataset: { value } }) => load({ ...presets.find((preset) => preset.value === value).range }),
    day: ({ dataset: { date } }) => store.set({ selectedDate: date }),
    dayView: ({ dataset: { value } }) => store.set({ dayView: value }),
    transaction: ({ dataset: { index } }) => showTransaction(Number(index)),
    download,
    order: ({ dataset: { value } }) => store.set({ order: value }),
  });
  fromInput.addEventListener('change', applyCustomRange);
  toInput.addEventListener('change', applyCustomRange);

  return Promise.all([load({ ...presets[1].range }), loadImages()]);
};

export default createReportsPage;
