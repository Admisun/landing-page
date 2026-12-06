/**
 * Pure data-handling logic for the "Explore MBA Pathways" feature.
 *
 * No network, no Firestore and no React in this file, so it can be unit
 * tested directly (see mbaPathways.test.js). Dates are passed in as an
 * argument wherever "today" matters.
 */

/** Fixed display order of the four routes (FR2.1). */
export const ROUTE_ORDER = ['full-time', 'executive', 'online', 'study-abroad'];

export const NOT_AVAILABLE = 'Not available';

const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const DEFAULT_ORDER = 999;

function cleanText(value) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed === '' ? null : trimmed;
}

function cleanNumber(value) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function normalizeFee(rawFee) {
  if (!rawFee || typeof rawFee !== 'object') return null;
  return {
    currency: cleanText(rawFee.currency),
    min: cleanNumber(rawFee.min),
    max: cleanNumber(rawFee.max),
    year: cleanText(rawFee.year) ?? (cleanNumber(rawFee.year) !== null ? String(rawFee.year) : null),
    period: cleanText(rawFee.period),
    inrMin: cleanNumber(rawFee.inrMin),
    inrMax: cleanNumber(rawFee.inrMax),
    rateDate: cleanText(rawFee.rateDate),
  };
}

/**
 * Maps one raw Firestore document (or a plain object) to a view-model
 * record. Unknown fields are dropped; missing fields become null so the UI
 * can show "Not available" (FR2.4). Returns null when the input is not an
 * object.
 *
 * @param {Object} raw - Document data.
 * @param {string} [id] - Document id.
 * @returns {Object | null}
 */
export function normalizeRecord(raw, id = null) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;

  const institutions = Array.isArray(raw.institutions)
    ? raw.institutions.map(cleanText).filter(Boolean)
    : [];

  return {
    id: id ?? cleanText(raw.id),
    routeKey: cleanText(raw.routeKey),
    order: cleanNumber(raw.order) ?? DEFAULT_ORDER,
    name: cleanText(raw.name),
    summary: cleanText(raw.summary),
    exams: cleanText(raw.exams),
    eligibility: cleanText(raw.eligibility),
    duration: cleanText(raw.duration),
    fee: normalizeFee(raw.fee),
    outcomes: cleanText(raw.outcomes),
    institutions,
    sourceUrl: cleanText(raw.sourceUrl),
    extraSources: normalizeExtraSources(raw.extraSources),
    lastChecked: cleanText(raw.lastChecked),
    published: raw.published === true,
  };
}

/** At most this many additional sources are kept per record. */
export const MAX_EXTRA_SOURCES = 5;

/**
 * Keeps up to MAX_EXTRA_SOURCES additional sources, each a label and an
 * http(s) link; entries without a safe link or a label are dropped (NFR2).
 *
 * @param {unknown} value
 * @returns {{label: string, url: string}[]}
 */
export function normalizeExtraSources(value) {
  if (!Array.isArray(value)) return [];
  const kept = [];
  for (const item of value) {
    if (!item || typeof item !== 'object') continue;
    const label = cleanText(item.label);
    const url = safeUrl(item.url);
    if (!label || !url) continue;
    kept.push({ label, url });
    if (kept.length === MAX_EXTRA_SOURCES) break;
  }
  return kept;
}

/**
 * Keeps published records with a known route, resolves duplicate routes by
 * the lower `order`, and returns them in the fixed route order (FR2.1,
 * FR2.7).
 *
 * @param {Object[]} records - Raw or normalized records.
 * @returns {Object[]}
 */
export function selectPublished(records) {
  if (!Array.isArray(records)) return [];

  const byRoute = new Map();
  for (const item of records) {
    const record = normalizeRecord(item, item?.id ?? null);
    if (!record || record.published !== true) continue;
    if (!ROUTE_ORDER.includes(record.routeKey)) continue;

    const current = byRoute.get(record.routeKey);
    if (!current || record.order < current.order) {
      byRoute.set(record.routeKey, record);
    }
  }

  return ROUTE_ORDER.filter((key) => byRoute.has(key)).map((key) => byRoute.get(key));
}

/**
 * Parses a strict YYYY-MM-DD calendar date.
 *
 * @param {unknown} value
 * @returns {{year: number, month: number, day: number} | null}
 */
export function parseIsoDate(value) {
  if (typeof value !== 'string') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const check = new Date(Date.UTC(year, month - 1, day));
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return null;
  }
  return { year, month, day };
}

function dayNumber({ year, month, day }) {
  return Date.UTC(year, month - 1, day) / 86400000;
}

function daysInMonth(year, month) {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function resolveToday(today) {
  if (typeof today === 'string') {
    const parsed = parseIsoDate(today);
    if (parsed) return parsed;
  }
  const date = today instanceof Date && !Number.isNaN(today.getTime()) ? today : new Date();
  return { year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate() };
}

/**
 * True when the last-checked date is more than 12 months before today.
 * A missing or invalid date counts as outdated; a future date is treated as
 * today (FR2.5).
 *
 * @param {unknown} lastChecked - YYYY-MM-DD.
 * @param {Date | string} [today] - A Date or a YYYY-MM-DD string.
 * @returns {boolean}
 */
export function isOutdated(lastChecked, today = new Date()) {
  const checked = parseIsoDate(lastChecked);
  if (!checked) return true;

  const now = resolveToday(today);
  if (dayNumber(checked) > dayNumber(now)) return false;

  const cutoffYear = now.year - 1;
  const cutoff = {
    year: cutoffYear,
    month: now.month,
    day: Math.min(now.day, daysInMonth(cutoffYear, now.month)),
  };
  return dayNumber(checked) < dayNumber(cutoff);
}

/**
 * Formats a YYYY-MM-DD date for display, or "Not available" when invalid.
 *
 * @param {unknown} lastChecked
 * @returns {string}
 */
export function formatLastChecked(lastChecked) {
  const parsed = parseIsoDate(lastChecked);
  if (!parsed) return NOT_AVAILABLE;
  return `${parsed.day} ${MONTH_NAMES[parsed.month - 1]} ${parsed.year}`;
}

/**
 * Display text for a single field. Missing, blank or empty values give
 * "Not available" (FR2.4); arrays are joined with commas.
 *
 * @param {unknown} value
 * @returns {string}
 */
export function displayValue(value) {
  if (value === null || value === undefined) return NOT_AVAILABLE;
  if (Array.isArray(value)) {
    const parts = value.map((item) => (typeof item === 'string' ? item.trim() : item))
      .filter((item) => item !== null && item !== undefined && item !== '');
    return parts.length === 0 ? NOT_AVAILABLE : parts.join(', ');
  }
  if (typeof value === 'number') return Number.isFinite(value) ? String(value) : NOT_AVAILABLE;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed === '' ? NOT_AVAILABLE : trimmed;
  }
  return NOT_AVAILABLE;
}

function trimDecimals(n) {
  return String(Number(n.toFixed(2)));
}

function groupDigits(n) {
  const [whole, fraction] = trimDecimals(n).split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return fraction ? `${grouped}.${fraction}` : grouped;
}

function inrParts(n) {
  if (n >= 10000000) return { value: trimDecimals(n / 10000000), unit: 'crore' };
  if (n >= 100000) return { value: trimDecimals(n / 100000), unit: 'lakh' };
  return { value: groupDigits(n), unit: '' };
}

function formatInrRange(min, max) {
  let low = min;
  let high = max;
  if (low !== null && high !== null && low > high) [low, high] = [high, low];

  if (low === null || high === null || low === high) {
    const single = inrParts(low ?? high);
    return `₹${single.value}${single.unit ? ` ${single.unit}` : ''}`;
  }

  const a = inrParts(low);
  const b = inrParts(high);
  if (a.unit === b.unit && a.unit) return `₹${a.value} to ${b.value} ${a.unit}`;
  return `₹${a.value}${a.unit ? ` ${a.unit}` : ''} to ₹${b.value}${b.unit ? ` ${b.unit}` : ''}`;
}

function formatOriginalRange(min, max) {
  let low = min;
  let high = max;
  if (low !== null && high !== null && low > high) [low, high] = [high, low];
  if (low === null || high === null || low === high) return groupDigits(low ?? high);
  return `${groupDigits(low)} to ${groupDigits(high)}`;
}

/**
 * Fee text: the original currency and an approximate rupee amount with the
 * conversion date (FR2.3). Rupee-denominated fees need no conversion. A
 * missing fee gives "Not available".
 *
 * @param {Object | null} fee - Normalized fee object.
 * @returns {string}
 */
export function formatFee(fee) {
  if (!fee || typeof fee !== 'object') return NOT_AVAILABLE;

  const min = cleanNumber(fee.min);
  const max = cleanNumber(fee.max);
  const inrMin = cleanNumber(fee.inrMin);
  const inrMax = cleanNumber(fee.inrMax);
  const currency = cleanText(fee.currency);
  const year = cleanText(fee.year) ?? (cleanNumber(fee.year) !== null ? String(fee.year) : null);
  const period = cleanText(fee.period);
  const rateDate = cleanText(fee.rateDate);

  const hasOriginal = min !== null || max !== null;
  const hasInr = inrMin !== null || inrMax !== null;
  if (!hasOriginal && !hasInr) return NOT_AVAILABLE;

  const suffix = [year ? `(${year})` : null, period].filter(Boolean).join(' ');
  const tail = suffix ? ` ${suffix}` : '';

  const isRupee = currency !== null && currency.toUpperCase() === 'INR';
  if (isRupee) {
    return `${formatInrRange(hasInr ? inrMin : min, hasInr ? inrMax : max)}${tail}`;
  }

  const original = hasOriginal
    ? `${currency ? `${currency} ` : ''}${formatOriginalRange(min, max)}${tail}`
    : null;

  if (!hasInr) {
    return original ? `${original}, rupee amount not available` : NOT_AVAILABLE;
  }

  const rupees = formatInrRange(inrMin, inrMax);
  const conversion = rateDate ? `rate as of ${rateDate}` : 'conversion date not available';
  return original
    ? `${original}, approx. ${rupees} (${conversion})`
    : `approx. ${rupees}${tail} (${conversion})`;
}

/**
 * Returns the URL only when it is a valid http(s) URL; anything else
 * (javascript:, data:, malformed, blank) gives null (NFR2).
 *
 * @param {unknown} url
 * @returns {string | null}
 */
export function safeUrl(url) {
  if (typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (!/^https?:\/\//i.test(trimmed)) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    if (!parsed.hostname) return null;
    return parsed.href;
  } catch {
    return null;
  }
}

/**
 * Closed-card statistics computed from the loaded records (FR4.1): routes
 * covered, distinct institutions listed and the most recent last-checked
 * date. Returns null when no record is published so the stats stay hidden.
 *
 * @param {Object[]} records - Raw or normalized records.
 * @param {Date | string} [today] - Used to treat a future date as today.
 * @returns {{key: string, label: string, value: string}[] | null}
 */
export function buildStats(records, today = new Date()) {
  const published = selectPublished(records);
  if (published.length === 0) return null;

  const institutions = new Set();
  for (const record of published) {
    for (const name of record.institutions) institutions.add(name.toLowerCase());
  }

  const now = resolveToday(today);
  let latest = null;
  for (const record of published) {
    const parsed = parseIsoDate(record.lastChecked);
    if (!parsed) continue;
    const capped = dayNumber(parsed) > dayNumber(now) ? now : parsed;
    if (!latest || dayNumber(capped) > dayNumber(latest)) latest = capped;
  }

  const lastChecked = latest
    ? formatLastChecked(
        `${String(latest.year).padStart(4, '0')}-${String(latest.month).padStart(2, '0')}-${String(latest.day).padStart(2, '0')}`
      )
    : NOT_AVAILABLE;

  return [
    { key: 'routes', label: 'Routes covered', value: String(published.length) },
    { key: 'institutions', label: 'Institutions listed', value: String(institutions.size) },
    { key: 'lastChecked', label: 'Last checked', value: lastChecked },
  ];
}
