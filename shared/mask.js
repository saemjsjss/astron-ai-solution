export const maskPassport = (p) => {
  const s = String(p || '').trim();
  return s.length <= 4 ? (s ? '•'.repeat(s.length) : '') : s.slice(0, 2) + '•'.repeat(s.length - 4) + s.slice(-2);
};
export const maskDob = (iso) => (/^\d{4}-\d{2}-\d{2}$/.test(iso || '') ? '•• ••• ' + iso.slice(0, 4) : '');
