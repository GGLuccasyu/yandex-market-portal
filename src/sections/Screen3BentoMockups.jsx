import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowUpRight, Check } from '@phosphor-icons/react';

gsap.registerPlugin(useGSAP);

const MIGRATION_SOURCES = {
  ozon: {
    id: 'ozon',
    label: 'Ozon',
    startSku: 1420,
    targetSku: 2840,
    maxSku: 3000,
    rows: [
      { name: '便携咖啡机', code: 'SKU-1042' },
      { name: '无线降噪耳机', code: 'SKU-2089' },
      { name: '车载吸尘器', code: 'SKU-3115' },
    ],
  },
  wildberries: {
    id: 'wildberries',
    label: 'Wildberries',
    startSku: 1420,
    targetSku: 2840,
    maxSku: 3000,
    rows: [
      { name: '恒温电水壶', code: 'WB-4018' },
      { name: '超声波加湿器', code: 'WB-5126' },
      { name: '桌面折叠台灯', code: 'WB-6304' },
    ],
  },
};

const ORBIT_NODES = [
  {
    id: 'search',
    label: '搜索导流',
    angleDeg: -30,
    radius: 124,
    status: 'Yandex 全网搜索精准流量直连店铺商品卡',
  },
  {
    id: 'points',
    label: '积分抵扣',
    angleDeg: 30,
    radius: 98,
    status: '平台促销补贴积分自动抵扣佣金与配送服务费',
  },
  {
    id: 'promo',
    label: '促销活动',
    angleDeg: 90,
    radius: 124,
    status: 'Bestsellers 官方大促与 Boost 曝光协同放量',
  },
  {
    id: 'warehouse',
    label: '多仓库存',
    angleDeg: 150,
    radius: 98,
    status: '单店并存 FBS / FBP / 本土多仓，库存实时同步',
  },
  {
    id: 'billing',
    label: '账单核算',
    angleDeg: 210,
    radius: 124,
    status: '按周汇总订单签收与费用明细，账目透明可查',
  },
  {
    id: 'support',
    label: '工单支持',
    angleDeg: 270,
    radius: 98,
    status: '中文后台在线工单与品牌资质审核闭环处理',
  },
];

const PAYOUT_CYCLES = [
  {
    day: '4日',
    tag: 'T+7',
    window: '上月 22 日 – 月末',
    amount: '¥ 48,620.00',
    badge: '已转账 · CNY',
  },
  {
    day: '12日',
    tag: 'T+7',
    window: '1 日 – 7 日',
    amount: '¥ 62,150.00',
    badge: '已转账 · CNY',
  },
  {
    day: '20日',
    tag: 'T+7',
    window: '8 日 – 14 日',
    amount: '¥ 54,900.00',
    badge: '已发送 · CNY',
  },
  {
    day: '28日',
    tag: 'T+7',
    window: '15 日 – 21 日',
    amount: '¥ 79,340.00',
    badge: '等待付款',
  },
];

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );
}

function MigrationMockup() {
  const [sourceKey, setSourceKey] = useState('ozon');
  const [independentPrice, setIndependentPrice] = useState(true);
  const windowRef = useRef(null);
  const skuCountRef = useRef(null);
  const progressFillRef = useRef(null);

  const activeSource = MIGRATION_SOURCES[sourceKey];

  useGSAP(
    () => {
      const reduced = prefersReducedMotion();
      const { startSku, targetSku, maxSku } = activeSource;

      if (reduced) {
        if (skuCountRef.current) {
          skuCountRef.current.textContent = `${targetSku.toLocaleString('en-US')} / ${maxSku.toLocaleString('en-US')} SKU`;
        }
        if (progressFillRef.current) {
          progressFillRef.current.style.width = `${Math.round((targetSku / maxSku) * 100)}%`;
        }
        return;
      }

      const counter = { value: startSku };
      if (progressFillRef.current) {
        progressFillRef.current.style.width = `${Math.round((startSku / maxSku) * 100)}%`;
      }

      gsap.to(counter, {
        value: targetSku,
        duration: 0.9,
        ease: 'power2.out',
        onUpdate: () => {
          const rounded = Math.round(counter.value);
          if (skuCountRef.current) {
            skuCountRef.current.textContent = `${rounded.toLocaleString('en-US')} / ${maxSku.toLocaleString('en-US')} SKU`;
          }
          if (progressFillRef.current) {
            progressFillRef.current.style.width = `${(rounded / maxSku) * 100}%`;
          }
        },
      });

      gsap.fromTo(
        '.ui-sku-row',
        { y: 6, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.32,
          stagger: 0.055,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        },
      );
    },
    { scope: windowRef, dependencies: [sourceKey] },
  );

  return (
    <div className="ui-mock-window" ref={windowRef}>
      <div className="ui-mock-topbar">
        <div className="ui-source-pills" role="tablist" aria-label="选择目录迁移源平台">
          {Object.values(MIGRATION_SOURCES).map((src) => {
            const isActive = src.id === sourceKey;
            return (
              <button
                key={src.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`ui-source-pill${isActive ? ' is-active' : ''}`}
                onClick={() => setSourceKey(src.id)}
              >
                {src.label}
              </button>
            );
          })}
        </div>
        <span className="ui-status-dot">
          <i aria-hidden="true" />
          API 已连接
        </span>
      </div>

      <div className="ui-progress-meta">
        <span>{activeSource.label} 商品目录拉取</span>
        <span
          ref={skuCountRef}
          style={{ fontVariantNumeric: 'tabular-nums' }}
        >
          {activeSource.targetSku.toLocaleString('en-US')} / {activeSource.maxSku.toLocaleString('en-US')} SKU
        </span>
      </div>
      <div className="ui-progress-track" aria-hidden="true">
        <div
          ref={progressFillRef}
          className="ui-progress-fill"
          style={{
            width: `${Math.round((activeSource.targetSku / activeSource.maxSku) * 100)}%`,
            transition: 'none',
          }}
        />
      </div>

      <div className="ui-sku-rows">
        {activeSource.rows.map((row) => (
          <div className="ui-sku-row" key={row.code}>
            <span>
              <strong>{row.name}</strong> · <code>{row.code}</code>
            </span>
            <span
              aria-label="已同步"
              style={{
                width: 18,
                height: 18,
                borderRadius: '50%',
                background: '#09090b',
                color: '#ffffff',
                display: 'inline-grid',
                placeItems: 'center',
                flexShrink: 0,
              }}
            >
              <Check size={10} weight="bold" aria-hidden="true" />
            </span>
          </div>
        ))}
      </div>

      <button
        type="button"
        className="ui-sync-toggle"
        aria-pressed={independentPrice}
        onClick={() => setIndependentPrice((prev) => !prev)}
      >
        <span>保持独立定价（关闭源价同步）</span>
        <span className={`ui-switch${independentPrice ? ' is-on' : ''}`} aria-hidden="true" />
      </button>
    </div>
  );
}

function CommerceOrbitMockup() {
  const [activeNodeId, setActiveNodeId] = useState(ORBIT_NODES[0].id);
  const activeNode = ORBIT_NODES.find((node) => node.id === activeNodeId) || ORBIT_NODES[0];

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 14,
        width: '100%',
      }}
    >
      <div className="ui-orbit-stage">
        <div className="ui-orbit-ring ui-orbit-ring-1" aria-hidden="true" />
        <div className="ui-orbit-ring ui-orbit-ring-2" aria-hidden="true" />
        <div className="ui-orbit-ring ui-orbit-ring-3" aria-hidden="true" />

        <div className="ui-orbit-core">
          <strong>YM</strong>
          <span>经营中枢</span>
        </div>

        <div className="ui-orbit-wheel">
          {ORBIT_NODES.map((node) => {
            const rad = (node.angleDeg * Math.PI) / 180;
            const x = Math.round(Math.cos(rad) * node.radius * 10) / 10;
            const y = Math.round(Math.sin(rad) * node.radius * 10) / 10;
            const isActive = node.id === activeNode.id;

            return (
              <div
                key={node.id}
                className="ui-orbit-node-anchor"
                style={{ transform: `translate(${x}px, ${y}px)` }}
              >
                <button
                  type="button"
                  className={`ui-orbit-pill${isActive ? ' is-active' : ''}`}
                  aria-pressed={isActive}
                  onPointerEnter={() => setActiveNodeId(node.id)}
                  onFocus={() => setActiveNodeId(node.id)}
                  onClick={() => setActiveNodeId(node.id)}
                >
                  {node.label}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <div
        role="status"
        aria-live="polite"
        style={{
          width: '100%',
          maxWidth: 320,
          padding: '7px 12px',
          borderRadius: 9999,
          background: 'rgba(255, 255, 255, 0.05)',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          color: '#d4d4d8',
          fontSize: 11,
          lineHeight: 1.4,
          textAlign: 'center',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        <strong style={{ color: '#ffffff', fontWeight: 600 }}>{activeNode.label}</strong>
        <span style={{ margin: '0 6px', opacity: 0.45 }}>·</span>
        <span>{activeNode.status}</span>
      </div>
    </div>
  );
}

function PayoutCycleMockup() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const windowRef = useRef(null);
  const billRef = useRef(null);

  useEffect(() => {
    if (isPaused || prefersReducedMotion()) return undefined;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % PAYOUT_CYCLES.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  useGSAP(
    () => {
      if (prefersReducedMotion() || !billRef.current) return;
      gsap.fromTo(
        billRef.current,
        { y: 6, opacity: 0.55 },
        {
          y: 0,
          opacity: 1,
          duration: 0.28,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        },
      );
    },
    { scope: windowRef, dependencies: [activeIndex] },
  );

  const activeCycle = PAYOUT_CYCLES[activeIndex];

  return (
    <div
      className="ui-mock-window"
      ref={windowRef}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          setIsPaused(false);
        }
      }}
    >
      <div className="ui-payout-dates" role="tablist" aria-label="每月 4 次结算日期">
        {PAYOUT_CYCLES.map((cycle, index) => {
          const isActive = index === activeIndex;
          return (
            <button
              key={cycle.day}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`ui-payout-date${isActive ? ' is-active' : ''}`}
              onClick={() => setActiveIndex(index)}
            >
              {cycle.day}
              <small>{cycle.tag}</small>
            </button>
          );
        })}
      </div>

      <div className="ui-payout-bill" ref={billRef}>
        <div className="ui-payout-bill-row">
          <span style={{ fontSize: 11, color: '#52525b', fontWeight: 500 }}>
            签收周期：{activeCycle.window}
          </span>
          <span className="ui-payout-badge">{activeCycle.badge}</span>
        </div>
        <div className="ui-payout-amount">{activeCycle.amount}</div>
      </div>

      <div className="ui-payout-foot">
        <span>延期 1 周结算计划</span>
        <span>单笔满 ¥4,000 起结</span>
      </div>
    </div>
  );
}

export function Screen3BentoMockups({ data, onNavigate }) {
  const sectionRef = useRef(null);

  if (!data || data.enabled === false) {
    return null;
  }

  return (
    <section
      className="sh-sheet sh-sheet-2"
      id="centralized-operations"
      ref={sectionRef}
    >
      <div className="sh-sheet-stage sh-container">
        <div className="sh-bento-header">
          <div>
            <div className="sh-eyebrow">
              <span className="sh-eyebrow-dot" />
              {data.eyebrow}
            </div>
            <h2 className="sh-section-heading">{data.heading}</h2>
            <p className="sh-section-sub">{data.subheading}</p>
          </div>
        </div>

        <div className="sh-bento-grid">
          {(data.cards || []).map((card) => (
            <article className="sh-bento-card" key={card.id}>
              <div className="sh-bento-stage">
                {card.type === 'migration' && <MigrationMockup />}
                {card.type === 'orbit' && <CommerceOrbitMockup />}
                {card.type === 'payout' && <PayoutCycleMockup />}
              </div>
              <div className="sh-bento-copy">
                <h3>{card.title}</h3>
                <p>{card.description}</p>
                <button
                  type="button"
                  className="sh-bento-link"
                  onClick={() => onNavigate?.(card.target)}
                >
                  {card.linkLabel}
                  <ArrowUpRight size={15} weight="bold" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
