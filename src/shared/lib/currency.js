const numberFormat = new Intl.NumberFormat('id-ID');

export const formatRupiah = (value) => `Rp${numberFormat.format(Number(value) || 0)}`;

export const formatThousands = (value) => `${numberFormat.format(Math.round((Number(value) || 0) / 1000))} rb`;

export const digitsOnly = (text) => String(text ?? '').replace(/\D/g, '').replace(/^0+(?=\d)/, '');
