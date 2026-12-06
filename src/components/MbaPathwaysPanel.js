"use client";

import { useEffect, useMemo, useRef, useState } from 'react';
import styles from './MbaPathwaysPanel.module.css';
import { X } from 'lucide-react';
import {
  displayValue,
  formatFee,
  formatLastChecked,
  isOutdated,
  safeUrl,
  selectPublished,
} from '@/lib/mbaPathways';

const PLACEHOLDER_COUNT = 4;
const CALCULATOR_ID = 'admission-calculator';
export const OPEN_CHAT_EVENT = 'admisun:open-chat';

function sourceLabel(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return 'source';
  }
}

function scrollToCalculator(event) {
  const target = document.getElementById(CALCULATOR_ID);
  if (!target) return; // no target on the page: let the browser follow the link
  event.preventDefault();
  // The header is sticky, so leave room for it above the target.
  const header = document.querySelector('header');
  const offset = (header ? header.getBoundingClientRect().height : 0) + 16;
  const top = target.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({ top, behavior: 'smooth' });
}

function openChat() {
  window.dispatchEvent(new CustomEvent(OPEN_CHAT_EVENT));
}

function PlaceholderCard({ index }) {
  return (
    <div className={`${styles.card} ${styles.placeholder}`} aria-hidden="true" data-testid={`pathway-placeholder-${index}`}>
      <div className={styles.skeletonTitle} />
      <div className={styles.skeletonLine} />
      <div className={styles.skeletonLine} />
      <div className={styles.skeletonLineShort} />
      <div className={styles.skeletonLine} />
    </div>
  );
}

function PathwayCard({ record, today, onOpenStudyAbroad }) {
  const url = safeUrl(record.sourceUrl);
  const outdated = isOutdated(record.lastChecked, today);

  return (
    <article className={styles.card} data-testid={`pathway-card-${record.routeKey}`}>
      <h4 className={styles.cardTitle}>{displayValue(record.name)}</h4>
      <p className={styles.cardSummary}>{displayValue(record.summary)}</p>

      <dl className={styles.fields}>
        <div className={styles.field}>
          <dt>Entry exams</dt>
          <dd>{displayValue(record.exams)}</dd>
        </div>
        <div className={styles.field}>
          <dt>Eligibility</dt>
          <dd>{displayValue(record.eligibility)}</dd>
        </div>
        <div className={styles.field}>
          <dt>Duration</dt>
          <dd>{displayValue(record.duration)}</dd>
        </div>
        <div className={styles.field}>
          <dt>Fees</dt>
          <dd>{formatFee(record.fee)}</dd>
        </div>
        <div className={styles.field}>
          <dt>Typical outcomes</dt>
          <dd>{displayValue(record.outcomes)}</dd>
        </div>
        <div className={styles.field}>
          <dt>Notable institutions</dt>
          <dd>
            {record.institutions.length === 0 ? (
              displayValue(null)
            ) : (
              <ul className={styles.institutions}>
                {record.institutions.map((name) => (
                  <li key={name}>{name}</li>
                ))}
              </ul>
            )}
          </dd>
        </div>
      </dl>

      <div className={styles.provenance}>
        <p className={styles.note}>Indicative, verify with the institution.</p>
        <p className={styles.sourceRow}>
          Source:{' '}
          {url ? (
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.sourceLink}
              data-testid={`pathway-source-${record.routeKey}`}
            >
              {sourceLabel(url)}
              <span className={styles.srOnly}> (opens in a new tab)</span>
            </a>
          ) : (
            displayValue(null)
          )}
        </p>
        {record.extraSources.length > 0 && (
          <div className={styles.sourceRow} data-testid={`pathway-more-sources-${record.routeKey}`}>
            More sources:
            <ul className={styles.moreSources}>
              {record.extraSources.map((item) => (
                <li key={item.url}>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.sourceLink}
                  >
                    {item.label}
                    <span className={styles.srOnly}> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
        <p className={styles.checkedRow}>
          Last checked: <time dateTime={record.lastChecked || undefined}>{formatLastChecked(record.lastChecked)}</time>
          {outdated && (
            <span className={styles.outdated} data-testid={`pathway-outdated-${record.routeKey}`}>
              May be outdated
            </span>
          )}
        </p>
      </div>

      <div className={styles.actions}>
        <a
          href={`#${CALCULATOR_ID}`}
          onClick={scrollToCalculator}
          className={`btn btn-primary ${styles.actionBtn}`}
          data-testid={`pathway-calculator-${record.routeKey}`}
        >
          Admission calculator
        </a>
        <button
          type="button"
          onClick={openChat}
          className={`btn btn-secondary ${styles.actionBtn}`}
          data-testid={`pathway-consultant-${record.routeKey}`}
        >
          Talk to a consultant
        </button>
        {record.routeKey === 'study-abroad' && (
          <button
            type="button"
            onClick={onOpenStudyAbroad}
            className={`btn btn-secondary ${styles.actionBtn}`}
            data-testid="pathway-study-abroad-tab"
          >
            See the Study Abroad tab
          </button>
        )}
      </div>
    </article>
  );
}

/**
 * Inline panel that compares the four MBA routes (FR1, FR2, FR3).
 *
 * @param {Object} props
 * @param {string} props.id - Element id, referenced by the button's aria-controls.
 * @param {'loading' | 'ready' | 'error'} props.status
 * @param {Object[]} props.records - Normalized records from Firestore.
 * @param {() => void} props.onClose - Closes the panel (button and Escape).
 * @param {() => void} props.onRetry - Re-runs the read.
 * @param {() => void} props.onOpenStudyAbroad - Switches to the Study Abroad tab.
 */
export default function MbaPathwaysPanel({ id, status, records, onClose, onRetry, onOpenStudyAbroad }) {
  const headingRef = useRef(null);
  const [today] = useState(() => new Date());
  const cards = useMemo(() => selectPublished(records), [records]);

  // Focus moves to the heading when the panel opens (FR1.2).
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  // Escape closes the panel (FR1.2).
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  let body;
  if (status === 'loading') {
    body = (
      <div className={styles.grid} aria-busy="true" data-testid="pathways-loading">
        <span className={styles.srOnly} role="status">Loading pathways</span>
        {Array.from({ length: PLACEHOLDER_COUNT }, (_, index) => (
          <PlaceholderCard key={index} index={index} />
        ))}
      </div>
    );
  } else if (status === 'error') {
    body = (
      <div className={styles.message} data-testid="pathways-error">
        <p role="status">Pathway data could not be loaded. Try again.</p>
        <button
          type="button"
          onClick={onRetry}
          className={`btn btn-primary ${styles.actionBtn}`}
          data-testid="pathways-retry"
        >
          Retry
        </button>
      </div>
    );
  } else if (cards.length === 0) {
    body = (
      <div className={styles.message} data-testid="pathways-empty">
        <p role="status">Pathway data is being updated. Check back soon.</p>
      </div>
    );
  } else {
    body = (
      <div className={styles.grid} data-testid="pathways-grid">
        {cards.map((record) => (
          <PathwayCard
            key={record.routeKey}
            record={record}
            today={today}
            onOpenStudyAbroad={onOpenStudyAbroad}
          />
        ))}
      </div>
    );
  }

  return (
    <section
      id={id}
      className={styles.panel}
      aria-labelledby={`${id}-heading`}
      data-testid="pathways-panel"
    >
      <div className={styles.panelHeader}>
        <div>
          <h3 id={`${id}-heading`} ref={headingRef} tabIndex={-1} className={styles.panelTitle}>
            MBA pathways: compare four routes
          </h3>
          <p className={styles.panelNote}>Indicative figures, verify with the institution.</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className={styles.closeBtn}
          data-testid="pathways-close"
        >
          <X size={18} aria-hidden="true" />
          <span>Close</span>
        </button>
      </div>

      {body}
    </section>
  );
}
