import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowUpRight } from '@phosphor-icons/react';

gsap.registerPlugin(useGSAP);

const FulfillmentGlobeCanvas = lazy(() => import('./FulfillmentGlobeCanvas.jsx'));

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );
}

export function Screen4FulfillmentGlobe({ data, onNavigate }) {
  const modes = data?.modes || [];
  const [activeModeId, setActiveModeId] = useState(() => modes[0]?.id || 'fbs');
  const [shouldLoadGlobe, setShouldLoadGlobe] = useState(false);

  const sectionRef = useRef(null);
  const specCardRef = useRef(null);

  const activeMode = modes.find((item) => item.id === activeModeId) || modes[0];

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || shouldLoadGlobe) return undefined;

    if (typeof IntersectionObserver === 'undefined') {
      setShouldLoadGlobe(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoadGlobe(true);
          observer.disconnect();
        }
      },
      { rootMargin: '450px' },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldLoadGlobe]);

  useGSAP(
    () => {
      if (prefersReducedMotion() || !specCardRef.current) return;
      gsap.fromTo(
        specCardRef.current,
        { y: 12, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.35,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        },
      );
    },
    { scope: sectionRef, dependencies: [activeMode?.id] },
  );

  if (!data || data.enabled === false || !activeMode) {
    return null;
  }

  return (
    <section
      className="sh-sheet sh-sheet-3"
      id="fulfillment-network"
      ref={sectionRef}
    >
      <div className="sh-sheet-stage sh-container">
        <div className="sh-eyebrow">
          <span className="sh-eyebrow-dot" />
          {data.eyebrow}
        </div>
        <h2 className="sh-section-heading">{data.heading}</h2>
        <p className="sh-section-sub">{data.subheading}</p>

        <div className="sh-globe-panel">
          <div className="sh-mode-list" role="tablist" aria-label="选择跨境履约模式">
            {modes.map((mode) => {
              const isActive = mode.id === activeMode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`sh-mode-btn${isActive ? ' is-active' : ''}`}
                  onClick={() => setActiveModeId(mode.id)}
                >
                  <span className="sh-mode-code">{mode.code}</span>
                  <strong>{mode.name}</strong>
                  <span>{mode.shortDesc}</span>
                </button>
              );
            })}
          </div>

          <div className="sh-globe-viewport">
            <Suspense
              fallback={
                <div className="sh-globe-fallback">INITIALIZING 3D ROUTE MATRIX…</div>
              }
            >
              {shouldLoadGlobe ? (
                <FulfillmentGlobeCanvas mode={activeMode} modes={modes} />
              ) : (
                <div className="sh-globe-fallback">3D CROSS-BORDER GLOBE READY</div>
              )}
            </Suspense>
            <span className="sh-globe-caption">
              拖拽旋转地球 · 实时预览 FBS 与 FBP 跨境履约走廊
            </span>
          </div>

          <div className="sh-spec-card" ref={specCardRef}>
            <div className="sh-spec-head">
              <span className="sh-spec-route">{activeMode.routeCode}</span>
              <span className="sh-spec-pill">{activeMode.badge}</span>
            </div>

            <div className="sh-spec-transit">
              <small>参考履约时效</small>
              <strong>{activeMode.transit}</strong>
              <small style={{ marginTop: 6, marginBottom: 0 }}>
                {activeMode.transitNote}
              </small>
            </div>

            <dl className="sh-spec-dl">
              <div>
                <dt>备货与交仓位置</dt>
                <dd>{activeMode.stockLocation}</dd>
              </div>
              <div>
                <dt>计费与入仓规则</dt>
                <dd>{activeMode.feeStructure}</dd>
              </div>
              <div>
                <dt>适用卖家阶段</dt>
                <dd>{activeMode.bestFor}</dd>
              </div>
            </dl>

            <button
              type="button"
              className="sh-spec-action"
              onClick={() => onNavigate?.(activeMode.target)}
            >
              {activeMode.actionLabel}
              <ArrowUpRight size={16} weight="bold" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
