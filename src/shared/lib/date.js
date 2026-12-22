export const toIsoDate = (date) => [
  date.getFullYear(),
  String(date.getMonth() + 1).padStart(2, '0'),
  String(date.getDate()).padStart(2, '0'),
].join('-');

export const parseIsoDate = (iso) => {
  const [year, month, day] = iso.split('-').map(Number);

  return new Date(year, month - 1, day);
};

export const addDays = (iso, amount) => {
  const date = parseIsoDate(iso);

  date.setDate(date.getDate() + amount);
  return toIsoDate(date);
};

const formatter = (options) => {
  const format = new Intl.DateTimeFormat('id-ID', options);

  return (iso) => format.format(parseIsoDate(iso));
};

export const formatDate = formatter({ day: 'numeric', month: 'short', year: 'numeric' });

export const formatDateWithDay = formatter({
  weekday: 'long', day: 'numeric', month: 'short', year: 'numeric',
});

export const formatDayHeading = formatter({ weekday: 'long', day: 'numeric', month: 'short' });

const formatWeekday = formatter({ weekday: 'short' });

export const formatDayLabel = (iso) => `${formatWeekday(iso)} ${parseIsoDate(iso).getDate()}`;

const timeFormat = new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit' });

export const formatTime = (timestamp) => timeFormat.format(new Date(timestamp));
