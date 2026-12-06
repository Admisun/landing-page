import { describe, it, expect } from 'vitest';
import seed from '../../data/mba-pathways.seed.json';
import {
  ROUTE_ORDER,
  NOT_AVAILABLE,
  normalizeRecord,
  normalizeExtraSources,
  MAX_EXTRA_SOURCES,
  selectPublished,
  isOutdated,
  formatFee,
  displayValue,
  safeUrl,
  buildStats,
  formatLastChecked,
  parseIsoDate,
} from './mbaPathways';

const TODAY = '2026-12-06';

function rec(routeKey, overrides = {}) {
  return {
    routeKey,
    order: 1,
    name: `Route ${routeKey}`,
    published: true,
    institutions: [],
    lastChecked: '2026-12-06',
    ...overrides,
  };
}

describe('normalizeRecord', () => {
  it('maps a raw document to a view-model with nulls for missing fields', () => {
    const record = normalizeRecord({ routeKey: 'online', name: ' Online MBA ', published: true }, 'abc');
    expect(record.id).toBe('abc');
    expect(record.name).toBe('Online MBA');
    expect(record.exams).toBeNull();
    expect(record.fee).toBeNull();
    expect(record.institutions).toEqual([]);
    expect(record.published).toBe(true);
  });

  it('returns null for non-object input and treats a non-true published flag as unpublished', () => {
    expect(normalizeRecord(null)).toBeNull();
    expect(normalizeRecord('text')).toBeNull();
    expect(normalizeRecord({ routeKey: 'online', published: 'true' }).published).toBe(false);
  });
});

describe('selectPublished (FR2.1, FR2.7)', () => {
  it('returns published records in the fixed route order', () => {
    const result = selectPublished([
      rec('study-abroad'),
      rec('full-time'),
      rec('online'),
      rec('executive'),
    ]);
    expect(result.map((r) => r.routeKey)).toEqual(ROUTE_ORDER);
  });

  it('drops unpublished records and returns only what is published', () => {
    const result = selectPublished([rec('executive'), rec('online', { published: false })]);
    expect(result.map((r) => r.routeKey)).toEqual(['executive']);
  });

  it('keeps the lower order when two published records share a route', () => {
    const result = selectPublished([
      rec('online', { order: 5, name: 'later' }),
      rec('online', { order: 2, name: 'earlier' }),
    ]);
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('earlier');
  });

  it('ignores an unknown route, and gives an empty list for empty or invalid input', () => {
    expect(selectPublished([rec('part-time')])).toEqual([]);
    expect(selectPublished([])).toEqual([]);
    expect(selectPublished(undefined)).toEqual([]);
  });
});

describe('displayValue (FR2.4)', () => {
  it('returns trimmed text and joins lists', () => {
    expect(displayValue('  CAT, XAT ')).toBe('CAT, XAT');
    expect(displayValue(['IIM A', 'ISB'])).toBe('IIM A, ISB');
  });

  it('gives "Not available" for missing, blank or empty values', () => {
    expect(displayValue(null)).toBe(NOT_AVAILABLE);
    expect(displayValue(undefined)).toBe(NOT_AVAILABLE);
    expect(displayValue('   ')).toBe(NOT_AVAILABLE);
    expect(displayValue([])).toBe(NOT_AVAILABLE);
    expect(NOT_AVAILABLE).toBe('Not available');
  });
});

describe('isOutdated (FR2.5)', () => {
  it('is false within 12 months, including exactly 12 months', () => {
    expect(isOutdated('2026-12-06', TODAY)).toBe(false);
    expect(isOutdated('2026-01-15', TODAY)).toBe(false);
    expect(isOutdated('2025-12-06', TODAY)).toBe(false);
  });

  it('is true when more than 12 months old', () => {
    expect(isOutdated('2025-12-05', TODAY)).toBe(true);
    expect(isOutdated('2024-03-01', TODAY)).toBe(true);
  });

  it('is true for a missing or invalid date', () => {
    expect(isOutdated(null, TODAY)).toBe(true);
    expect(isOutdated('', TODAY)).toBe(true);
    expect(isOutdated('last week', TODAY)).toBe(true);
    expect(isOutdated('2026-02-30', TODAY)).toBe(true);
  });

  it('treats a future date as today, so it is not outdated', () => {
    expect(isOutdated('2027-05-01', TODAY)).toBe(false);
  });

  it('accepts a Date for today', () => {
    expect(isOutdated('2025-01-01', new Date(2026, 11, 6))).toBe(true);
    expect(isOutdated('2026-06-01', new Date(2026, 11, 6))).toBe(false);
  });
});

describe('formatLastChecked and parseIsoDate', () => {
  it('formats a valid date and rejects an invalid one', () => {
    expect(formatLastChecked('2026-12-06')).toBe('6 Dec 2026');
    expect(formatLastChecked('2026-13-01')).toBe(NOT_AVAILABLE);
    expect(formatLastChecked(undefined)).toBe(NOT_AVAILABLE);
    expect(parseIsoDate('2026-12-06')).toEqual({ year: 2026, month: 12, day: 6 });
  });
});

describe('formatFee (FR2.3)', () => {
  it('shows the original currency, approximate rupees and the conversion date', () => {
    const text = formatFee({
      currency: 'USD',
      min: 60000,
      max: 80000,
      year: '2026',
      inrMin: 5000000,
      inrMax: 6700000,
      rateDate: '2026-12-01',
    });
    expect(text).toContain('USD 60,000 to 80,000');
    expect(text).toContain('(2026)');
    expect(text).toContain('approx. ₹50 to 67 lakh');
    expect(text).toContain('rate as of 2026-12-01');
  });

  it('shows a rupee fee in lakh, with the period, without a conversion', () => {
    const text = formatFee({ currency: 'INR', min: 2000000, max: 3000000, period: 'per year', inrMin: 2000000, inrMax: 3000000 });
    expect(text).toBe('₹20 to 30 lakh per year');
  });

  it('shows small rupee amounts with grouping and mixed units', () => {
    expect(formatFee({ currency: 'INR', min: 62000, max: 250000, inrMin: 62000, inrMax: 250000 })).toBe(
      '₹62,000 to ₹2.5 lakh'
    );
  });

  it('flags a missing rupee amount or conversion date, and gives "Not available" without a fee', () => {
    expect(formatFee({ currency: 'GBP', min: 40000, max: 50000 })).toContain('rupee amount not available');
    expect(formatFee({ currency: 'GBP', min: 40000, inrMin: 4500000 })).toContain('conversion date not available');
    expect(formatFee(null)).toBe(NOT_AVAILABLE);
    expect(formatFee({ currency: 'INR' })).toBe(NOT_AVAILABLE);
    expect(formatFee(undefined)).toBe(NOT_AVAILABLE);
  });
});

describe('safeUrl (NFR2)', () => {
  it('accepts http and https URLs', () => {
    expect(safeUrl('https://www.mba.com/explore')).toBe('https://www.mba.com/explore');
    expect(safeUrl(' http://example.com/a ')).toBe('http://example.com/a');
  });

  it('rejects javascript:, data:, malformed and non-string values', () => {
    expect(safeUrl('javascript:alert(1)')).toBeNull();
    expect(safeUrl('data:text/html,<script>alert(1)</script>')).toBeNull();
    expect(safeUrl('//evil.example.com')).toBeNull();
    expect(safeUrl('https://')).toBeNull();
    expect(safeUrl('not a url')).toBeNull();
    expect(safeUrl('')).toBeNull();
    expect(safeUrl(null)).toBeNull();
  });
});

describe('buildStats (FR4.1, FR4.2)', () => {
  it('counts routes, distinct institutions and the most recent last-checked date', () => {
    const stats = buildStats(
      [
        rec('full-time', { institutions: ['IIMs', 'XLRI'], lastChecked: '2026-10-01' }),
        rec('executive', { institutions: ['xlri ', 'ISB'], lastChecked: '2026-12-06' }),
        rec('online', { published: false, institutions: ['IGNOU'], lastChecked: '2026-12-30' }),
      ],
      TODAY
    );
    expect(stats).toEqual([
      { key: 'routes', label: 'Routes covered', value: '2' },
      { key: 'institutions', label: 'Institutions listed', value: '3' },
      { key: 'lastChecked', label: 'Last checked', value: '6 Dec 2026' },
    ]);
  });

  it('returns null when nothing is published or the input is empty', () => {
    expect(buildStats([], TODAY)).toBeNull();
    expect(buildStats([rec('online', { published: false })], TODAY)).toBeNull();
    expect(buildStats(undefined, TODAY)).toBeNull();
  });

  it('shows "Not available" for the date when no record has a valid one, and caps a future date at today', () => {
    const none = buildStats([rec('online', { lastChecked: 'soon' })], TODAY);
    expect(none.find((s) => s.key === 'lastChecked').value).toBe(NOT_AVAILABLE);

    const future = buildStats([rec('online', { lastChecked: '2027-01-01' })], TODAY);
    expect(future.find((s) => s.key === 'lastChecked').value).toBe('6 Dec 2026');
  });
});

describe('seed data (FR6.1-FR6.3)', () => {
  const records = seed.records;

  it('has the four routes, each unpublished, sourced and dated', () => {
    expect(records.map((r) => r.routeKey).sort()).toEqual([...ROUTE_ORDER].sort());
    for (const r of records) {
      expect(r.published).toBe(false);
      expect(safeUrl(r.sourceUrl)).not.toBeNull();
      expect(r.lastChecked).toBe('2026-12-06');
      expect(parseIsoDate(r.lastChecked)).not.toBeNull();
    }
  });

  it('shows nothing until a record is published, then shows exactly that record', () => {
    expect(selectPublished(records)).toEqual([]);
    const shown = selectPublished([{ ...records[0], published: true }, ...records.slice(1)]);
    expect(shown).toHaveLength(1);
    expect(shown[0].routeKey).toBe(records[0].routeKey);
  });

  it('gives every record safe, labelled extra sources within the limit', () => {
    for (const r of records) {
      expect(r.extraSources.length).toBeGreaterThan(0);
      expect(r.extraSources.length).toBeLessThanOrEqual(MAX_EXTRA_SOURCES);
      expect(normalizeExtraSources(r.extraSources)).toEqual(r.extraSources);
    }
  });

  it('keeps the walking-skeleton sample as the first record', () => {
    expect(records[0].routeKey).toBe('full-time');
  });
});

describe('normalizeExtraSources (more sources on a card)', () => {
  it('keeps labelled http(s) links', () => {
    const input = [{ label: 'A', url: 'https://example.com/a' }];
    expect(normalizeExtraSources(input)).toEqual([{ label: 'A', url: 'https://example.com/a' }]);
  });

  it('drops entries with an unsafe link, no label, or the wrong shape', () => {
    const input = [
      { label: 'Bad', url: 'javascript:alert(1)' },
      { label: '', url: 'https://example.com/b' },
      { url: 'https://example.com/c' },
      null,
      'text',
      { label: 'Good', url: 'https://example.com/d' },
    ];
    expect(normalizeExtraSources(input)).toEqual([{ label: 'Good', url: 'https://example.com/d' }]);
  });

  it('keeps at most the limit and returns an empty list for a non-list', () => {
    const many = Array.from({ length: 9 }, (_, i) => ({ label: `S${i}`, url: `https://example.com/${i}` }));
    expect(normalizeExtraSources(many)).toHaveLength(MAX_EXTRA_SOURCES);
    expect(normalizeExtraSources(undefined)).toEqual([]);
    expect(normalizeRecord({ routeKey: 'online', extraSources: 'nope' }).extraSources).toEqual([]);
  });
});
