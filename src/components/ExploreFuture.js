"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import styles from './ExploreFuture.module.css';
import { ArrowRight, ChevronDown, ChevronUp, Compass } from 'lucide-react';
import MbaPathwaysPanel from './MbaPathwaysPanel';
import { fetchPublishedPathways } from '@/lib/firebase/pathways';
import { buildStats } from '@/lib/mbaPathways';

const MBA_TAB = "MBA";
const STUDY_ABROAD_TAB = "Study Abroad";
const PANEL_ID = "mba-pathways-panel";

const tabs = [
  "MBA",
  "Engineering",
  "Medical",
  "Study Abroad",
  "Executive Education",
  "Upskilling"
];

const contentData = {
  "MBA": {
    title: "Master of Business Administration",
    desc: "Discover top B-schools, analyze average placements, and map your path to executive leadership.",
    image: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
    // MBA stats are computed from the Firestore pathway records (see mbaStats below).
    stats: []
  },
  "Engineering": {
    title: "Engineering & Technology",
    desc: "Find specialized programs in CS, AI, and cutting-edge tech with the highest industry demand.",
    image: "https://images.unsplash.com/photo-1517048676732-d65bc937f952?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
    stats: [
      { label: "Avg. ROI", value: "125%" },
      { label: "Top Colleges", value: "100+" },
      { label: "Demand Growth", value: "22%" }
    ]
  },
  "Medical": {
    title: "Medical & Healthcare",
    desc: "Navigate complex admission processes for top medical colleges and specialized healthcare degrees.",
    image: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
    stats: [
      { label: "Avg. ROI", value: "110%" },
      { label: "Top Colleges", value: "40+" },
      { label: "Job Security", value: "High" }
    ]
  },
  "Study Abroad": {
    title: "International Education",
    desc: "Unlock global opportunities with detailed guides on visas, scholarships, and international ROI.",
    image: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
    stats: [
      { label: "Countries", value: "15+" },
      { label: "Scholarships", value: "$2M+" },
      { label: "Visa Success", value: "94%" }
    ]
  },
  "Executive Education": {
    title: "Executive Programs",
    desc: "Accelerate your career without hitting pause. Find programs designed for working professionals.",
    image: "https://images.unsplash.com/photo-1552664730-d307ca884978?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
    stats: [
      { label: "Avg Exp Req", value: "5+ Yrs" },
      { label: "Format", value: "Hybrid" },
      { label: "Network", value: "Global" }
    ]
  },
  "Upskilling": {
    title: "Certifications & Upskilling",
    desc: "Stay relevant with short-term, high-impact courses in data science, AI, and digital marketing.",
    image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
    stats: [
      { label: "Duration", value: "3-6 mos" },
      { label: "Skill Jump", value: "High" },
      { label: "Flexibility", value: "100%" }
    ]
  }
};

export default function ExploreFuture() {
  const [activeTab, setActiveTab] = useState(tabs[0]);
  const [panelOpen, setPanelOpen] = useState(false);
  const [loadState, setLoadState] = useState({ status: 'loading', records: [] });
  const [attempt, setAttempt] = useState(0);
  const pathwaysButtonRef = useRef(null);
  const tabsListRef = useRef(null);
  const activeContent = contentData[activeTab];

  // Read the pathway records once at mount; Retry bumps `attempt` to re-run the read.
  useEffect(() => {
    let cancelled = false;
    fetchPublishedPathways()
      .then((records) => {
        if (!cancelled) setLoadState({ status: 'ready', records });
      })
      .catch((error) => {
        console.error('MBA pathways load failed:', error);
        if (!cancelled) setLoadState({ status: 'error', records: [] });
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const retryLoad = useCallback(() => {
    setLoadState({ status: 'loading', records: [] });
    setAttempt((count) => count + 1);
  }, []);

  // Stats are hidden while loading, on a failed read, and when nothing is published.
  const mbaStats = useMemo(
    () => (loadState.status === 'ready' ? buildStats(loadState.records) : null),
    [loadState]
  );
  const stats = activeTab === MBA_TAB ? (mbaStats || []) : activeContent.stats;

  // Switching tab closes the panel (FR1.3).
  const selectTab = (tab) => {
    setActiveTab(tab);
    setPanelOpen(false);
  };

  const closePanel = useCallback(() => {
    setPanelOpen(false);
    pathwaysButtonRef.current?.focus();
  }, []);

  const openStudyAbroadTab = useCallback(() => {
    setActiveTab(STUDY_ABROAD_TAB);
    setPanelOpen(false);
    requestAnimationFrame(() => {
      tabsListRef.current
        ?.querySelector(`[data-testid="explore-tab-${STUDY_ABROAD_TAB}"]`)
        ?.focus();
    });
  }, []);

  const isMbaTab = activeTab === MBA_TAB;

  return (
    <section id="explore-future" className={`section ${styles.exploreSection}`}>
      <div className="container">
        <div className={styles.header}>
          <div className={styles.iconWrapper}>
            <Compass className={styles.icon} size={24} />
          </div>
          <h2 className={styles.title}>Explore Your Future</h2>
          <p className={styles.subtitle}>
            Dive deep into specialized domains. Access AI-curated intelligence to find the path that aligns perfectly with your goals.
          </p>
        </div>

        <div className={styles.tabsContainer}>
          <div className={styles.tabsList} ref={tabsListRef}>
            {tabs.map((tab) => (
              <button
                key={tab}
                className={`${styles.tabBtn} ${activeTab === tab ? styles.activeTab : ''}`}
                onClick={() => selectTab(tab)}
                data-testid={`explore-tab-${tab}`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.contentCard}>
          <div className={styles.contentImage}>
            <img src={activeContent.image} alt={activeContent.title} />
            <div className={styles.imageOverlay}></div>
          </div>
          <div className={styles.contentBody}>
            <h3 className={styles.contentTitle}>{activeContent.title}</h3>
            <p className={styles.contentDesc}>{activeContent.desc}</p>
            
            {stats.length > 0 && (
              <div className={styles.statsGrid} data-testid="explore-stats">
                {stats.map((stat, idx) => (
                  <div key={idx} className={styles.statBox}>
                    <div className={styles.statValue}>{stat.value}</div>
                    <div className={styles.statLabel}>{stat.label}</div>
                  </div>
                ))}
              </div>
            )}

            {isMbaTab ? (
              <button
                ref={pathwaysButtonRef}
                type="button"
                className={`btn btn-secondary ${styles.actionBtn}`}
                aria-expanded={panelOpen}
                aria-controls={PANEL_ID}
                onClick={() => (panelOpen ? closePanel() : setPanelOpen(true))}
                data-testid="explore-mba-pathways-btn"
              >
                {panelOpen ? 'Hide pathways' : 'Explore MBA Pathways'}
                {panelOpen
                  ? <ChevronUp size={18} style={{ marginLeft: '8px' }} aria-hidden="true" />
                  : <ChevronDown size={18} style={{ marginLeft: '8px' }} aria-hidden="true" />}
              </button>
            ) : (
              <button className={`btn btn-secondary ${styles.actionBtn}`}>
                Explore {activeTab} Pathways
                <ArrowRight size={18} style={{ marginLeft: '8px' }} />
              </button>
            )}
          </div>
        </div>

        {isMbaTab && panelOpen && (
          <MbaPathwaysPanel
            id={PANEL_ID}
            status={loadState.status}
            records={loadState.records}
            onClose={closePanel}
            onRetry={retryLoad}
            onOpenStudyAbroad={openStudyAbroadTab}
          />
        )}
      </div>
    </section>
  );
}
