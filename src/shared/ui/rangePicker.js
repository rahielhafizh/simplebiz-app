import { isValidRange, PRESETS } from "../lib/period.js";
import onAction from "./actions.js";
import { segmented } from "./components.js";
import { html, render } from "./html.js";
import icon from "./icon.js";

export const rangeSlot = html`<div class="range" data-range>
  <div data-presets></div>
  <button
    type="button"
    class="range__custom"
    data-popover-trigger
    aria-expanded="false"
    aria-label="Pilih tanggal"
    title="Pilih tanggal"
  >
    ${icon("calendar")}
  </button>
  <div class="panel range__panel" data-popover="panel" hidden>
    <label class="field"
      ><span>Dari</span><input type="date" name="from"
    /></label>
    <label class="field"
      ><span>Sampai</span><input type="date" name="to"
    /></label>
    <p class="form-error" role="alert" data-range-error hidden>
      Tanggal awal melewati tanggal akhir.
    </p>
  </div>
</div>`;

export const enableRangePicker = (root, { period, onChange }) => {
  const slot = root.querySelector("[data-range]");
  const find = (selector) => slot.querySelector(selector);
  const fromInput = find('[name="from"]');
  const toInput = find('[name="to"]');
  const error = find("[data-range-error]");

  const sync = () => {
    const { from, to } = period.range();
    const options = PRESETS.map((preset) => ({
      ...preset,
      active: preset.value === period.preset(),
    }));

    render(find("[data-presets]"), segmented("range", options));
    find(".range__custom").classList.toggle("is-active", !period.preset());
    fromInput.value = from;
    toInput.value = to;
    error.hidden = true;
  };

  const update = () => {
    sync();
    onChange();
  };

  const applyCustomRange = () => {
    const range = { from: fromInput.value, to: toInput.value };

    if (!range.from || !range.to) return;

    if (!isValidRange(range)) {
      error.hidden = false;
      return;
    }

    period.chooseRange(range);
    update();
  };

  onAction(slot, {
    range: ({ dataset: { value } }) => {
      period.choosePreset(value);
      update();
    },
  });

  fromInput.addEventListener("change", applyCustomRange);
  toInput.addEventListener("change", applyCustomRange);
  sync();
};
