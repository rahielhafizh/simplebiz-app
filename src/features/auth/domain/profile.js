export const MAX_NAME = 60;
export const MAX_ADDRESS = 120;

export const normalizePhone = (phone) => phone.replace(/[\s().-]/g, '');

export const isValidPhone = (phone) => phone === '' || /^\+?\d{9,14}$/.test(phone);
