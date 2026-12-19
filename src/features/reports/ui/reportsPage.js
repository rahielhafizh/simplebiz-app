import { addDays, toIsoDate } from '../../../shared/lib/date.js';
import createStore from '../../../shared/lib/store.js';
import onAction from '../../../shared/ui/actions.js';
import { emptyMessage, loadError, segmented } from '../../../shared/ui/components.js';
import { html, render } from '../../../shared/ui/html.js';
import icon from '../../../shared/ui/icon.js';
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

const reportContent = ({
  status, report, range, selectedDate, order, images,
}) => {
  if (status === 'loading') return emptyMessage('Memuat laporan');
  if (status === 'error') return loadError('Laporan gagal dimuat.');
  if (!report.days.length) return emptyMessage(`Belum ada transaksi pada ${describeRange(range)}`);
  const day = report.days.find(({ date }) => date === selectedDate) ?? report.days.at(-1);
  return html`${summary(report, range)}${dailyChart(report.days, day.date)}
    <div class="report-columns">${dayDetail(day)}${productRanking(report.products, order, (name) => images.get(name))}</div>`;
};

const createReportsPage = ({ reportService, productService }) => ({ root, session: { userId } }) => {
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
    status: 'loading', report: null, range: null, selectedDate: null, order: 'highest', images: new Map(),
  }, (state, previous) => {
    if (state.range !== previous.range) renderRange(state.range);
    const scrollLeft = find('.chart')?.scrollLeft;
    render(find('[data-report]'), reportContent(state));
    const chart = find('.chart');
    // Hari terbaru ada di ujung kanan; setelah tampil, hormati posisi gulir pengguna.
    if (chart) chart.scrollLeft = scrollLeft ?? chart.scrollWidth;
  });

  const load = async (range) => {
    store.set({ range, status: 'loading', selectedDate: null });
    // Abaikan jawaban lama bila pengguna sudah memilih rentang lain.
    const setIfCurrent = (patch) => { if (store.get().range === range) store.set(patch); };
    try {
      setIfCurrent({ report: await reportService.getReport(userId, range), status: 'ready' });
    } catch (error) {
      console.error('Laporan gagal dimuat:', error);
      setIfCurrent({ status: 'error' });
    }
  };

  // Foto hanya pelengkap: laporan tetap tampil bila daftar produk gagal dimuat.
  const loadImages = async () => {
    try {
      const products = await productService.list(userId);
      store.set({ images: new Map(products.map(({ name, imageSrc }) => [name, imageSrc])) });
    } catch (error) {
      console.error('Foto produk gagal dimuat:', error);
    }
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
    order: ({ dataset: { value } }) => store.set({ order: value }),
  });
  fromInput.addEventListener('change', applyCustomRange);
  toInput.addEventListener('change', applyCustomRange);

  return Promise.all([load({ ...presets[1].range }), loadImages()]);
};

export default createReportsPage;
