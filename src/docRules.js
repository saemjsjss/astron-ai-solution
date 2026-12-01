// Pure checking rules for the document checker. No browser APIs here, so they can be tested with Node.
// Every rule returns a list of { level: 'fix' | 'look', text }.
//   fix  = the student must send something new
//   look = staff should look; they can accept it

export const MAX_MB = 10;

// What the file really is, from its first bytes (not from its name).
export const sniffType = (bytes) => {
  const starts = (...sig) => sig.every((b, i) => bytes[i] === b);
  if (starts(0x25, 0x50, 0x44, 0x46)) return 'pdf';
  if (starts(0xff, 0xd8, 0xff)) return 'jpg';
  if (starts(0x89, 0x50, 0x4e, 0x47)) return 'png';
  const brand = String.fromCharCode(...bytes.slice(4, 12));
  if (/^ftyp(heic|heix|mif1|hevc|msf1)/.test(brand)) return 'heic';
  return 'unknown';
};

export const checkFile = ({ name, size, type, allow }) => {
  if (size === 0) return [{ level: 'fix', text: 'The file is empty. Send it again.' }];
  if (type === 'heic') return [{ level: 'fix', text: 'iPhone HEIC photo. Send it as JPG or PDF.' }];
  if (type === 'unknown') return [{ level: 'fix', text: 'Not a real PDF, JPG or PNG. It may be damaged or renamed.' }];
  const out = [];
  if (!allow.includes(type)) out.push({ level: 'fix', text: `Must be ${allow.join(' or ').toUpperCase()}, but this is ${type.toUpperCase()}.` });
  const ext = (name.split('.').pop() || '').toLowerCase().replace('jpeg', 'jpg');
  if (ext !== type) out.push({ level: 'look', text: `File name ends in .${ext} but it is really ${type.toUpperCase()}.` });
  if (size > MAX_MB * 1024 * 1024) out.push({ level: 'fix', text: `Too big (over ${MAX_MB} MB).` });
  return out;
};

export const checkPdf = (bytes) => {
  const text = new TextDecoder('latin1').decode(bytes);
  if (/\/Encrypt\s+\d+\s+\d+\s+R/.test(text)) return [{ level: 'fix', text: 'PDF is locked. Send one without a password or limits.' }];
  if (!text.slice(-2048).includes('%%EOF')) return [{ level: 'fix', text: 'PDF is cut off. It may not have uploaded fully.' }];
  return [];
};

// gray: array of 0-255 brightness values, w x h
export const imageStats = (gray, w, h) => {
  let sum = 0;
  for (let i = 0; i < gray.length; i++) sum += gray[i];
  const mean = sum / gray.length;
  let dev = 0;
  for (let i = 0; i < gray.length; i++) dev += (gray[i] - mean) ** 2;
  let n = 0, s = 0, s2 = 0;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      const l = 4 * gray[i] - gray[i - 1] - gray[i + 1] - gray[i - w] - gray[i + w];
      n++; s += l; s2 += l * l;
    }
  }
  return { mean, spread: Math.sqrt(dev / gray.length), sharp: n ? s2 / n - (s / n) ** 2 : 0 };
};

export const checkImage = ({ width, height, mean, spread, sharp, isPhoto }) => {
  if (spread < 6) return [{ level: 'fix', text: 'The picture looks blank.' }];
  const out = [];
  const short = Math.min(width, height);
  const need = isPhoto ? 400 : 900;
  if (short < need) out.push({ level: 'fix', text: `Too small (${width} × ${height} pixels). Scan or take it again.` });
  if (mean < 70) out.push({ level: 'fix', text: 'Too dark to read.' });
  if (!isPhoto && sharp < 60) out.push({ level: 'look', text: 'May be blurry. Check that every word is clear.' });
  if (isPhoto) {
    const ratio = width / height;
    if (Math.abs(ratio - 35 / 45) > 0.06) out.push({ level: 'look', text: 'Shape is not 3.5 × 4.5 cm. Crop it.' });
  }
  return out;
};

const parseDate = (s) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
  if (!m) return null;
  const d = new Date(+m[1], +m[2] - 1, +m[3]);
  return d.getMonth() === +m[2] - 1 && d.getDate() === +m[3] ? d : null;
};
const dayStart = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addMonths = (d, n) => {
  const last = new Date(d.getFullYear(), d.getMonth() + n + 1, 0).getDate();
  return new Date(d.getFullYear(), d.getMonth() + n, Math.min(d.getDate(), last));
};

// kind: 'expiry' (months left after travel) | 'issuedDays' | 'issuedYears'
export const checkDate = ({ kind, value, limit, travel, today = new Date() }) => {
  const d = parseDate(value);
  const now = dayStart(today);
  if (!d) return [{ level: 'look', text: kind === 'expiry' ? 'Type the expiry date to check it.' : 'Type the date on it to check it.' }];
  if (kind === 'expiry') {
    if (d < now) return [{ level: 'fix', text: 'Expired.' }];
    const from = parseDate(travel) || now;
    if (d < addMonths(from < now ? now : from, limit))
      return [{ level: 'fix', text: `Expires too soon. Needs ${limit} months after travel.` }];
    return [];
  }
  if (d > now) return [{ level: 'fix', text: 'The date is in the future. Check it.' }];
  if (kind === 'issuedDays') {
    const days = Math.round((now - d) / 86400000);
    return days > limit ? [{ level: 'fix', text: `Too old (${days} days). Needs to be within ${limit} days.` }] : [];
  }
  return d < addMonths(now, -12 * limit) ? [{ level: 'fix', text: `Older than ${limit} years.` }] : [];
};

const nameParts = (s) => (s || '').toUpperCase().replace(/[.'’-]/g, ' ').split(/[\s,]+/).filter(Boolean).sort();

export const checkName = (passportName, docName) => {
  const a = nameParts(passportName);
  const b = nameParts(docName);
  if (!a.length) return [{ level: 'look', text: 'Type the passport name at the top to compare names.' }];
  if (!b.length) return [{ level: 'look', text: 'Type the name printed on it to compare.' }];
  return a.join(' ') === b.join(' ') ? [] : [{ level: 'fix', text: `Name does not match the passport (${docName.trim()}).` }];
};

export const statusOf = ({ hasFile, issues, accepted }) => {
  if (!hasFile) return 'missing';
  if (issues.some((i) => i.level === 'fix')) return 'fix';
  if (issues.length && !accepted) return 'look';
  return 'ready';
};

export const buildFixMessage = (studentName, rows) => {
  const open = rows.filter((r) => r.status === 'fix' || (r.status === 'missing' && r.required));
  if (!open.length) return '';
  const lines = open.map((r, i) =>
    `${i + 1}. ${r.label}: ${r.status === 'missing' ? 'please send it' : r.issues.filter((x) => x.level === 'fix').map((x) => x.text).join(' ')}`
  );
  return [`Hello${studentName.trim() ? ' ' + studentName.trim() : ''}, please fix these documents:`, ...lines, 'Thank you.'].join('\n');
};
