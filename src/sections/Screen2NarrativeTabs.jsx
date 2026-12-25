import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowUpRight } from '@phosphor-icons/react';
import { MediaSlot } from '../components/MediaSlot.jsx';

gsap.registerPlugin(useGSAP);

export function Screen2NarrativeTabs({ data, globalConfig, onNavigate }) {
  const sectionRef = useRef(null);
  const gridRef = useRef(null);
  const tabRefs = useRef([]);

  const items = Array.isArray(data?.items) ? data.items : [];
  const intervalMs = Number(data?.intervalMs) > 0 ? Number(data.intervalMs) : 5200;

  const [activeIndex, setActiveIndex] = useState(0);
  const [cycleKey, setCycleKey] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(
    () =>
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  );

  const safeIndex = items.length > 0 ? activeIndex % items.length : 0;
  const activeTab = items[safeIndex] || null;
  const isPaused = paused || !inView;

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = event => setReducedMotion(event.matches);
    query.addEventListener('change', handleChange);
    return () => query.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      entries => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { threshold: 0.12 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const selectTab = useCallback(index => {
    setActiveIndex(index);
    setCycleKey(prev => prev + 1);
  }, []);

  const advanceNext = useCallback(() => {
    if (items.length <= 1) return;
    setActiveIndex(prev => (prev + 1) % items.length);
    setCycleKey(prev => prev + 1);
  }, [items.length]);

  const handleTabKeyDown = (event, index) => {
    if (items.length <= 1) return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      const nextIndex = (index + 1) % items.length;
      selectTab(nextIndex);
      tabRefs.current[nextIndex]?.focus();
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      const prevIndex = (index - 1 + items.length) % items.length;
      selectTab(prevIndex);
      tabRefs.current[prevIndex]?.focus();
    }
  };

  useGSAP(
    () => {
      if (!gridRef.current) return undefined;
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          '.sh-collage-card',
          { y: 22, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.45,
            stagger: 0.07,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            overwrite: 'auto',
          }
        );
      });

      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set('.sh-collage-card', { y: 0, opacity: 1 });
      });

      return () => mm.revert();
    },
    { scope: gridRef, dependencies: [safeIndex] }
  );

  if (!data || data.enabled === false || !activeTab) return null;

  const isMonochromeMedia = globalConfig?.monochromeMediaFilter ?? true;

  return (
    <section
      ref={sectionRef}
      className={`sh-sheet sh-sheet-1${isPaused ? ' sh-s2-paused' : ''}`}
      id="platform-capabilities"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
    >
      <div className="sh-sheet-stage sh-container">
        {data.eyebrow ? (
          <div className="sh-eyebrow">
            <span className="sh-eyebrow-dot" />
            <span>{data.eyebrow}</span>
          </div>
        ) : null}

        <div className="sh-stream-tabs" role="tablist" aria-label="平台核心能力">
          {items.map((item, idx) => {
            const isActive = idx === safeIndex;
            return (
              <button
                key={item.id}
                ref={el => {
                  tabRefs.current[idx] = el;
                }}
                type="button"
                role="tab"
                id={`sh-s2-tab-${item.id}`}
                aria-selected={isActive}
                aria-controls={`sh-s2-panel-${item.id}`}
                tabIndex={isActive ? 0 : -1}
                className={`sh-stream-tab${isActive ? ' is-active' : ''}`}
                onClick={() => selectTab(idx)}
                onKeyDown={event => handleTabKeyDown(event, idx)}
              >
                <span>{item.headline}</span>
                <span className="sh-tab-progress-track" aria-hidden="true">
                  {isActive && !reducedMotion ? (
                    <span
                      key={cycleKey}
                      className="sh-tab-progress-bar"
                      style={{ '--tab-duration': `${intervalMs}ms` }}
                      onAnimationEnd={advanceNext}
                    />
                  ) : null}
                </span>
              </button>
            );
          })}
        </div>

        <div
          ref={gridRef}
          className="sh-collage-grid"
          role="tabpanel"
          id={`sh-s2-panel-${activeTab.id}`}
          aria-labelledby={`sh-s2-tab-${activeTab.id}`}
        >
          {(activeTab.cards || []).map(card => (
            <article key={card.slotId} className="sh-collage-card">
              <MediaSlot
                src={card.mediaSrc}
                slotId={card.slotId}
                ratio={card.ratio}
                hint={card.mediaHint}
                monochrome={isMonochromeMedia}
                alt={card.metric}
              />

              <div className="sh-collage-overlay">
                <div className="sh-collage-overlay-top">
                  <span className="sh-overlay-chip">{card.chip}</span>
                </div>
                <strong>{card.metric}</strong>
                <p>{card.caption}</p>
                <button
                  type="button"
                  className="sh-collage-jump"
                  onClick={() => onNavigate?.(card.target)}
                >
                  <span>{card.linkLabel}</span>
                  <ArrowUpRight size={14} weight="bold" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
