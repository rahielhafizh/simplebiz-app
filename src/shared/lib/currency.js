const numberFormat = new Intl.NumberFormat('id-ID');

export const formatRupiah = (value) => {
  const amount = Number(value) || 0;

  return `${amount < 0 ? '-' : ''}Rp${numberFormat.format(Math.abs(amount))}`;
};

export const formatThousands = (value) => `${numberFormat.format(Math.round((Number(value) || 0) / 1000))} rb`;

export const digitsOnly = (text) => String(text ?? '').replace(/\D/g, '').replace(/^0+(?=\d)/, '');
