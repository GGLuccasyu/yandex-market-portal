import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle,
  ShieldCheck,
} from '@phosphor-icons/react';
import { formatWan } from '../utils/financeCalc.js';

gsap.registerPlugin(useGSAP);

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );
}

export function Screen5SupplyChainFinance({
  data,
  onNavigate,
  onOpenFinanceModal,
}) {
  const highlights = data?.highlights || [];
  const flowSteps = data?.flowSteps || [];
  const cases = data?.cases || [];
  const scopePills = data?.scopePills || [];

  const [activeFlowIndex, setActiveFlowIndex] = useState(0);
  const [flowPaused, setFlowPaused] = useState(false);
  const [activeCaseIndex, setActiveCaseIndex] = useState(0);

  const sectionRef = useRef(null);
  const caseBodyRef = useRef(null);

  const activeCase = cases[activeCaseIndex] || cases[0];

  useEffect(() => {
    if (flowPaused || flowSteps.length <= 1 || prefersReducedMotion()) {
      return undefined;
    }
    const timer = window.setInterval(() => {
      setActiveFlowIndex((prev) => (prev + 1) % flowSteps.length);
    }, 3800);
    return () => window.clearInterval(timer);
  }, [flowPaused, flowSteps.length]);

  useGSAP(
    () => {
      if (prefersReducedMotion() || !caseBodyRef.current) return;
      gsap.fromTo(
        caseBodyRef.current,
        { y: 8, opacity: 0.45 },
        {
          y: 0,
          opacity: 1,
          duration: 0.28,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        },
      );
    },
    { scope: sectionRef, dependencies: [activeCaseIndex] },
  );

  if (!data || data.enabled === false) {
    return null;
  }

  return (
    <section
      className="sh-sheet sh-sheet-finance"
      id="supply-chain-finance"
      ref={sectionRef}
    >
      <div className="sh-sheet-stage sh-container">
        {/* Tight, Focused Section Header */}
        <div className="sh-fin-header-row">
          <div className="sh-fin-header-copy">
            <div className="sh-eyebrow">
              <span className="sh-eyebrow-dot" />
              {data.eyebrow}
            </div>
            <h2 className="sh-section-heading">{data.heading}</h2>
            <p className="sh-section-sub">{data.subheading}</p>
            {scopePills.length > 0 ? (
              <div className="sh-fin-scope-pills" aria-label="核心口径摘要">
                {scopePills.map((pill) => (
                  <span key={pill}>{pill}</span>
                ))}
              </div>
            ) : null}
          </div>

          <button
            type="button"
            className="sh-fin-top-link"
            onClick={() => onNavigate?.({ type: 'finance' })}
          >
            <span>完整 10 项要素与资料清单</span>
            <ArrowRight size={15} weight="bold" aria-hidden="true" />
          </button>
        </div>

        {/* Focused 2-Column Layout: Left Precision Rules & 4-Step Flow | Right Ledger Case Card */}
        <div className="sh-fin-precision-grid">
          {/* Left: Precision Parameters + 4-Step Interactive Flow + Threshold Bar + Single CTA Group */}
          <div
            className="sh-fin-precision-panel"
            onMouseEnter={() => setFlowPaused(true)}
            onMouseLeave={() => setFlowPaused(false)}
          >
            {/* 4 Compact Hard-Number KPIs */}
            <div className="sh-fin-precision-kpis">
              {highlights.map((item) => (
                <div key={item.title} className="sh-fin-pkpi">
                  <div className="sh-fin-pkpi-top">
                    <strong>{item.value}</strong>
                    <span>{item.tag}</span>
                  </div>
                  <p>{item.title}</p>
                </div>
              ))}
            </div>

            {/* 4-Step Interactive Capital Flow with Exact Rules */}
            <div className="sh-fin-pflow">
              <div className="sh-fin-pflow-head">
                <span>放款与回款闭环（点击节点查看核心规则）</span>
                <small>{flowPaused ? '已暂停自动切换' : '01 ➔ 04 精准规则'}</small>
              </div>

              <div className="sh-fin-pflow-list" role="tablist" aria-label="供应链金融放款回款流程">
                {flowSteps.map((node, index) => {
                  const isActive = index === activeFlowIndex;
                  return (
                    <button
                      key={node.step}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`sh-fin-pflow-item${isActive ? ' is-active' : ''}`}
                      onClick={() => setActiveFlowIndex(index)}
                    >
                      <span className="sh-fin-pflow-num">{node.step}</span>
                      <div className="sh-fin-pflow-content">
                        <div className="sh-fin-pflow-row">
                          <strong>{node.phase} · {node.title}</strong>
                        </div>
                        <span className="sh-fin-pflow-rule">{node.rule}</span>
                        {isActive ? (
                          <p className="sh-fin-pflow-detail">{node.detail}</p>
                        ) : null}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Single-Line Eligibility Threshold Bar */}
            {data.thresholdSummary ? (
              <div className="sh-fin-threshold-bar">
                <ShieldCheck size={16} weight="fill" aria-hidden="true" />
                <div>
                  <strong>基础准入底线：</strong>
                  <span>{data.thresholdSummary}</span>
                </div>
              </div>
            ) : null}

            {/* Single Authoritative CTA Pair */}
            <div className="sh-fin-actions">
              <button
                type="button"
                className="sh-cta-hero-primary"
                onClick={() => onOpenFinanceModal?.(activeCase?.pendingRmb || 1000000)}
              >
                <span>{data.primaryCtaLabel}</span>
                <ArrowUpRight size={17} weight="bold" aria-hidden="true" />
              </button>
              <button
                type="button"
                className="sh-cta-hero-secondary"
                onClick={() => onNavigate?.({ type: 'finance' })}
              >
                <span>{data.secondaryCtaLabel}</span>
                <ArrowRight size={16} weight="bold" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Right: Crisp White High-Density Case Ledger Card */}
          {activeCase ? (
            <div className="sh-fin-ledger-card">
              <div className="sh-fin-ledger-top">
                <div className="sh-fin-case-tabs" role="tablist" aria-label="脱敏案例账目切换">
                  {cases.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={idx === activeCaseIndex}
                      className={`sh-fin-case-tab${idx === activeCaseIndex ? ' is-active' : ''}`}
                      onClick={() => setActiveCaseIndex(idx)}
                    >
                      {item.tag}
                    </button>
                  ))}
                </div>
              </div>

              <div className="sh-fin-ledger-body" ref={caseBodyRef}>
                <div className="sh-fin-ledger-meta">
                  <span className="sh-fin-case-badge-dark">{activeCase.badge}</span>
                  <small>脱敏实证账目</small>
                </div>

                <h3>{activeCase.title}</h3>

                <div className="sh-fin-case-metrics">
                  {(activeCase.metrics || []).map((m) => (
                    <div key={m.label}>
                      <small>{m.label}</small>
                      <strong>{m.value}</strong>
                    </div>
                  ))}
                </div>

                <dl className="sh-fin-ledger-dl">
                  {(activeCase.ledger || []).map((row) => (
                    <div key={row.label}>
                      <dt>{row.label}</dt>
                      <dd>{row.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="sh-fin-ledger-foot">
                <button
                  type="button"
                  className="sh-spec-action"
                  onClick={() => onOpenFinanceModal?.(activeCase.pendingRmb)}
                >
                  <span>按同规模（{formatWan(activeCase.pendingRmb)} 待结算）测额与自检</span>
                  <ArrowUpRight size={16} weight="bold" aria-hidden="true" />
                </button>
                <div className="sh-fin-ledger-note">
                  <CheckCircle size={13} weight="fill" aria-hidden="true" />
                  <span>{data.partnerLabel} · 额度与费率以终审为准</span>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
