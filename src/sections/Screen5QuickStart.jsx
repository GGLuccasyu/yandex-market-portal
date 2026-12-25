import { useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowUp, ArrowUpRight, BookOpen, Check } from '@phosphor-icons/react';
import { withBase } from '../site-path.js';

gsap.registerPlugin(useGSAP);

const VIDEO_EXT_RE = /\.(mp4|webm|mov|m4v)(\?.*)?$/i;

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );
}

export function Screen5QuickStart({
  data,
  globalConfig,
  onNavigate,
  onOpenOnboarding,
}) {
  const steps = data?.steps || [];
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const sectionRef = useRef(null);
  const stageBodyRef = useRef(null);

  const activeStep = steps[activeStepIndex] || steps[0];

  useGSAP(
    () => {
      if (prefersReducedMotion() || !stageBodyRef.current) return;

      gsap.fromTo(
        stageBodyRef.current,
        { y: 10, opacity: 0.45 },
        {
          y: 0,
          opacity: 1,
          duration: 0.32,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        },
      );

      gsap.fromTo(
        '.sh-seller-field',
        { y: 8, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.28,
          stagger: 0.055,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        },
      );
    },
    { scope: sectionRef, dependencies: [activeStepIndex] },
  );

  if (!data || data.enabled === false || !activeStep) {
    return null;
  }

  const resolvedMediaSrc = activeStep.mediaSrc ? withBase(activeStep.mediaSrc) : null;
  const isVideoMedia = Boolean(activeStep.mediaSrc && VIDEO_EXT_RE.test(activeStep.mediaSrc));
  const useMonochromeMedia = Boolean(globalConfig?.monochromeMediaFilter);

  return (
    <section
      className="sh-sheet sh-sheet-4"
      id="quick-onboarding"
      ref={sectionRef}
    >
      <div className="sh-sheet-stage sh-container">
        <div className="sh-eyebrow">
          <span className="sh-eyebrow-dot" />
          {data.eyebrow}
        </div>
        <h2 className="sh-section-heading">{data.heading}</h2>
        <p className="sh-section-sub">{data.subheading}</p>

        <div className="sh-quickstart-grid">
          <div className="sh-admin-frame">
            <div className="sh-admin-chrome">
              <div className="sh-admin-dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </div>
              <span>{activeStep.windowTitle}</span>
            </div>

            <div ref={stageBodyRef}>
              {resolvedMediaSrc ? (
                <div
                  className={`sh-media-slot${useMonochromeMedia ? ' is-monochrome' : ''}`}
                  style={{ borderRadius: 12, minHeight: 360 }}
                >
                  {isVideoMedia ? (
                    <video
                      src={resolvedMediaSrc}
                      autoPlay
                      muted
                      loop
                      playsInline
                      aria-label={activeStep.title}
                    />
                  ) : (
                    <img src={resolvedMediaSrc} alt={activeStep.title} loading="lazy" />
                  )}
                </div>
              ) : (
                <div className="sh-seller-ui">
                  <div className="sh-seller-rail" aria-hidden="true">
                    <div className="sh-seller-rail-mark">YM</div>
                    {[0, 1, 2, 3].map((dotIdx) => (
                      <span
                        key={dotIdx}
                        className={`sh-seller-rail-dot${dotIdx === activeStepIndex ? ' is-active' : ''}`}
                      />
                    ))}
                  </div>

                  <div className="sh-seller-body">
                    <div>
                      <div className="sh-seller-head">
                        <strong>{activeStep.title}</strong>
                        <span>{activeStep.statusBadge}</span>
                      </div>

                      <div className="sh-seller-fields">
                        {(activeStep.fields || []).map((field, fieldIdx) => (
                          <div
                            className="sh-seller-field"
                            key={`${activeStep.number}-${fieldIdx}`}
                          >
                            <div>
                              <small>{field.label}</small>
                              <strong>{field.value}</strong>
                            </div>
                            <span className="sh-seller-check" aria-hidden="true">
                              <Check size={12} weight="bold" />
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="sh-seller-foot">
                      <span>{activeStep.footnote}</span>
                      <span
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: 10,
                          opacity: 0.72,
                          flexShrink: 0,
                          marginLeft: 12,
                        }}
                      >
                        STEP {activeStep.number} / 0{steps.length}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="sh-step-list" role="tablist" aria-label="三步开店流程">
            {steps.map((step, index) => {
              const isActive = index === activeStepIndex;
              return (
                <div
                  key={step.number}
                  className={`sh-step-item${isActive ? ' is-active' : ''}`}
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className="sh-step-trigger"
                    onClick={() => setActiveStepIndex(index)}
                  >
                    <span className="sh-step-num">{step.number}</span>
                    <span className="sh-step-title">{step.title}</span>
                  </button>

                  {isActive && (
                    <div className="sh-step-detail">
                      <p>{step.summary}</p>
                      <button
                        type="button"
                        className="sh-step-guide-btn"
                        onClick={() => onNavigate?.(step.target)}
                      >
                        {step.guideLabel}
                        <ArrowUpRight size={15} weight="bold" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {data.closingBanner && (
          <div className="sh-closing-band">
            <div>
              <h2>{data.closingBanner.heading}</h2>
              <p>{data.closingBanner.description}</p>
            </div>
            <div className="sh-closing-actions">
              <button
                type="button"
                className="sh-btn-dark-pill"
                onClick={() => onOpenOnboarding?.()}
              >
                {data.closingBanner.primaryLabel}
                <ArrowUpRight size={17} weight="bold" aria-hidden="true" />
              </button>
              <button
                type="button"
                className="sh-btn-light-outline"
                onClick={() => onNavigate?.({ type: 'library' })}
              >
                <BookOpen size={17} weight="regular" aria-hidden="true" />
                {data.closingBanner.secondaryLabel}
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export function EditorialFooter({
  isLight = false,
  globalConfig,
  logoSlot,
  onNavigate,
  onOpenOnboarding,
}) {
  const platformName = globalConfig?.platformName || 'Yandex Market';
  const subBrand = globalConfig?.subBrand || '跨境卖家门户与知识中心';

  function handleScrollTop() {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  }

  return (
    <footer className={`sh-footer${isLight ? ' is-light' : ''}`}>
      <div className="sh-container">
        <div className="sh-footer-grid">
          <div className="sh-footer-brand">
            <div>{logoSlot}</div>
            <p>
              依托 Yandex 搜索与全俄生态流量，为中国跨境商家提供零保证金开店、多模式仓配履约与每月四次人民币回款支持。
            </p>
          </div>

          <div className="sh-footer-col">
            <h3>平台与入驻</h3>
            <ul>
              <li>
                <button type="button" onClick={() => onOpenOnboarding?.()}>
                  立即入驻开店
                  <ArrowUpRight size={13} aria-hidden="true" />
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate?.({ type: 'article', id: 'start-0' })}
                >
                  平台生态与流量底座
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate?.({ type: 'article', id: 'start-1' })}
                >
                  主体资质与入驻条件
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate?.({ type: 'article', id: 'start-2' })}
                >
                  10 步注册图文详解
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate?.({ type: 'article', id: 'start-5' })}
                >
                  店铺激活与收款配置
                </button>
              </li>
            </ul>
          </div>

          <div className="sh-footer-col">
            <h3>履约与结算</h3>
            <ul>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate?.({ type: 'article', id: 'shipping-2' })}
                >
                  FBS 中国直发与仓配
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate?.({ type: 'article', id: 'shipping-1' })}
                >
                  FBP 边境仓半托管
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate?.({ type: 'article', id: 'logistics-2' })}
                >
                  轻小件专仓配置教程
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate?.({ type: 'article', id: 'finance-0' })}
                >
                  每月 4 次人民币结算周期
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate?.({ type: 'finance' })}
                >
                  供应链金融 · 提前回款
                  <ArrowUpRight size={13} aria-hidden="true" />
                </button>
              </li>
            </ul>
          </div>

          <div className="sh-footer-col">
            <h3>卖家知识库与工具</h3>
            <ul>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate?.({ type: 'library' })}
                >
                  进入卖家知识库
                  <ArrowUpRight size={13} aria-hidden="true" />
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate?.({ type: 'article', id: 'product-0' })}
                >
                  Ozon / Wildberries 一键迁品
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate?.({ type: 'article', id: 'finance-5' })}
                >
                  平台补贴积分抵扣规则
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate?.({ type: 'article', id: 'marketing-0' })}
                >
                  Bestsellers 大促与推广
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate?.({ type: 'article', id: 'brand-0' })}
                >
                  品牌授权与合规资质
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="sh-footer-bottom">
          <span>
            {platformName} · {subBrand}
          </span>
          <button type="button" className="sh-back-top" onClick={handleScrollTop}>
            返回顶部
            <ArrowUp size={14} weight="bold" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}
