import { addDays, formatDate, toIsoDate } from './date.js';

export const PRESETS = [
  { text: 'Hari ini', value: 'today', days: 1 },
  { text: '7 hari', value: 'week', days: 7 },
];

export const isValidRange = ({ from, to }) => Boolean(from && to && from <= to);

export const describeRange = ({ from, to }) => (from === to
  ? formatDate(from)
  : `${formatDate(from)} sampai ${formatDate(to)}`);

const createPeriod = () => {
  let chosen = { preset: 'week' };

  return {
    preset: () => chosen.preset,
    range: () => {
      const preset = PRESETS.find(({ value }) => value === chosen.preset);

      if (!preset) return { ...chosen.range };

      const today = toIsoDate(new Date());

      return { from: addDays(today, 1 - preset.days), to: today };
    },
    choosePreset: (preset) => { chosen = { preset }; },
    chooseRange: (range) => { chosen = { range }; },
  };
};

export default createPeriod;
