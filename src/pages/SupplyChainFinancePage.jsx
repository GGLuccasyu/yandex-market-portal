import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  CheckCircle,
  FileText,
  ShieldCheck,
  SlidersHorizontal,
  WarningCircle,
} from '@phosphor-icons/react';
import {
  calculateFinanceEstimate,
  DEFAULT_FINANCE_CALC,
  formatRmb,
  formatWan,
} from '../utils/financeCalc.js';

export function SupplyChainFinancePage({
  data,
  globalConfig,
  onNavigate,
  onOpenFinanceModal,
}) {
  const calcConfig = data?.calculator || DEFAULT_FINANCE_CALC;
  const highlights = data?.highlights || [];
  const productSpecs = data?.productSpecs || [];
  const riskValidityRules = data?.riskValidityRules || [];
  const repaymentRules = data?.repaymentRules || [];
  const eligibilityEnterprise = data?.eligibilityEnterprise || [];
  const eligibilityStore = data?.eligibilityStore || [];
  const requiredDocs = data?.requiredDocs || [];
  const cases = data?.cases || [];
  const quickChecks = data?.quickChecks || [];

  const [pendingRmb, setPendingRmb] = useState(
    calcConfig.defaultPendingRmb || DEFAULT_FINANCE_CALC.defaultPendingRmb,
  );
  const [checkedIds, setCheckedIds] = useState(() => quickChecks.map((item) => item.id));

  useEffect(() => {
    document.title = `供应链金融 · 提前回款 | ${globalConfig?.platformName || 'Yandex Market'}`;
  }, [globalConfig]);

  if (!data) return null;

  const estimate = calculateFinanceEstimate(pendingRmb, calcConfig);
  const sliderProgress = Math.min(
    100,
    Math.max(
      0,
      ((pendingRmb - calcConfig.minPendingRmb) /
        Math.max(1, calcConfig.maxPendingRmb - calcConfig.minPendingRmb)) *
        100,
    ),
  );

  const toggleCheck = (id) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleLoadCaseIntoCalc = (amount) => {
    const clamped = Math.min(
      calcConfig.maxPendingRmb,
      Math.max(calcConfig.minPendingRmb, Number(amount) || calcConfig.defaultPendingRmb),
    );
    setPendingRmb(clamped);
    document.getElementById('finance-calculator')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <main id="knowledge-reading" className="sh-fin-page">
      <div className="sh-container sh-fin-page-inner">
        {/* Top Breadcrumb */}
        <div className="sh-fin-breadcrumb">
          <button type="button" onClick={() => onNavigate?.({ type: 'home' })}>
            <ArrowLeft size={14} weight="bold" aria-hidden="true" />
            <span>返回首页</span>
          </button>
          <span aria-hidden="true">/</span>
          <strong>供应链金融 · 提前回款方案</strong>
        </div>

        {/* Editorial Dark Hero Banner */}
        <section className="sh-fin-page-hero">
          <div className="sh-fin-page-hero-copy">
            <div className="sh-eyebrow">
              <span className="sh-eyebrow-dot" />
              YANDEX MARKET · SUPPLY CHAIN FINANCE
            </div>
            <h1>跨境店铺提前回款周转服务</h1>
            <p>
              {data.subheading}
            </p>
            {data.partnerLabel ? (
              <div className="sh-fin-partner-pill">
                <ShieldCheck size={14} weight="fill" aria-hidden="true" />
                <span>{data.partnerLabel} · 具体授信与综合费率以资金方风控终审为准</span>
              </div>
            ) : null}
            <div className="sh-fin-actions" style={{ marginTop: 26 }}>
              <button
                type="button"
                className="sh-cta-hero-primary"
                onClick={() => onOpenFinanceModal?.(pendingRmb)}
              >
                <span>{data.primaryCtaLabel}</span>
                <ArrowUpRight size={17} weight="bold" aria-hidden="true" />
              </button>
              <a className="sh-cta-hero-secondary" href="#finance-specs">
                <span>直达产品要素与准入表</span>
                <ArrowRight size={15} weight="bold" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="sh-fin-page-hero-kpis">
            {highlights.map((item) => (
              <div key={item.title} className="sh-fin-page-kpi">
                <small>{item.tag}</small>
                <strong>{item.value}</strong>
                <span>{item.title}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Interactive Estimator Section */}
        <section id="finance-calculator" className="sh-fin-page-section">
          <div className="sh-fin-page-sec-head">
            <span className="sh-fin-page-num">01 / CREDIT ESTIMATOR</span>
            <h2>在线试算可提额度与参考资金成本</h2>
            <p>
              依据「已发货待结算回款约 8 成、年化 8% + 1% 服务费起、3 个月按日计息」基准口径实时估算，帮助你提前规划旺季补货资金池。
            </p>
          </div>

          <div className="sh-fin-page-calc-wrap">
            <div className="sh-fin-calc-card is-bordered">
              <div className="sh-fin-calc-chrome">
                <span className="sh-fin-calc-eyebrow">
                  <SlidersHorizontal size={14} weight="bold" aria-hidden="true" />
                  互动试算台 · 按真实订单规模测算
                </span>
                <span className="sh-fin-calc-badge">人民币 CNY 对公放款</span>
              </div>

              <div className="sh-fin-page-calc-grid">
                <div>
                  <div className="sh-fin-slider-head">
                    <label htmlFor="sh-fin-page-slider">
                      已发货及平台待结算回款金额（估算）
                    </label>
                    <div className="sh-fin-slider-val">
                      <strong>{formatRmb(pendingRmb)}</strong>
                      <span>约 {formatWan(pendingRmb)}</span>
                    </div>
                  </div>

                  <div className="sh-fin-slider-wrap">
                    <input
                      id="sh-fin-page-slider"
                      type="range"
                      min={calcConfig.minPendingRmb}
                      max={calcConfig.maxPendingRmb}
                      step={calcConfig.stepRmb}
                      value={pendingRmb}
                      onChange={(event) => setPendingRmb(Number(event.target.value))}
                      style={{ '--slider-pct': `${sliderProgress}%` }}
                      aria-label="已发货及平台待结算回款金额"
                    />
                    <div className="sh-fin-slider-scale">
                      <span>{formatWan(calcConfig.minPendingRmb)}</span>
                      <span>500 万</span>
                      <span>{formatWan(calcConfig.maxPendingRmb)}（额度无上限）</span>
                    </div>
                  </div>

                  <div className="sh-fin-presets" role="group" aria-label="快捷待结算金额">
                    {(calcConfig.presets || DEFAULT_FINANCE_CALC.presets).map((amount) => (
                      <button
                        key={amount}
                        type="button"
                        className={`sh-fin-preset-pill${pendingRmb === amount ? ' is-active' : ''}`}
                        onClick={() => setPendingRmb(amount)}
                      >
                        {formatWan(amount)}
                      </button>
                    ))}
                  </div>

                  <p className="sh-fin-disclaimer" style={{ marginTop: 18 }}>
                    {calcConfig.disclaimer}
                  </p>
                </div>

                <div>
                  <div className="sh-fin-limit-box" style={{ marginTop: 0 }}>
                    <div className="sh-fin-limit-head">
                      <span>参考可提周转额度（约 8 成）</span>
                      <small>{estimate.termMonths} 个月期 · 表现良好可无还本续期</small>
                    </div>
                    <div className="sh-fin-limit-num">{formatRmb(estimate.estimatedLimit)}</div>
                    <div className="sh-fin-page-calc-subrow">
                      <span>到期一次性参考还本付息：{formatRmb(estimate.totalRepayment)}</span>
                    </div>
                  </div>

                  <div className="sh-fin-breakdown">
                    <div className="sh-fin-break-item">
                      <small>放款前参考服务费 (1% 起)</small>
                      <strong>{formatRmb(estimate.serviceFee)}</strong>
                    </div>
                    <div className="sh-fin-break-item">
                      <small>每日参考利息 (按日计息)</small>
                      <strong>{formatRmb(estimate.dailyInterest)} / 天</strong>
                    </div>
                    <div className="sh-fin-break-item">
                      <small>{estimate.termMonths} 个月到期参考利息 (8% 起)</small>
                      <strong>{formatRmb(estimate.termInterest)}</strong>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="sh-spec-action"
                    style={{ marginTop: 16 }}
                    onClick={() => onOpenFinanceModal?.(pendingRmb)}
                  >
                    <span>使用当前测算金额生成测额预约单</span>
                    <ArrowUpRight size={16} weight="bold" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Product Specifications Table */}
        <section id="finance-specs" className="sh-fin-page-section">
          <div className="sh-fin-page-sec-head">
            <span className="sh-fin-page-num">02 / PRODUCT PARAMETERS</span>
            <h2>产品核心要素全景表</h2>
            <p>所有关键授信条件、放款路径与计费方式透明披露，便于财务与运营负责人快速评估。</p>
          </div>

          <div className="sh-fin-table-card">
            <table className="sh-fin-spec-table">
              <thead>
                <tr>
                  <th scope="col">产品要素</th>
                  <th scope="col">具体内容</th>
                </tr>
              </thead>
              <tbody>
                {productSpecs.map((row) => (
                  <tr key={row.label} className={row.highlight ? 'is-highlight' : ''}>
                    <th>{row.label}</th>
                    <td>{row.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Repayment & Risk Validity Rules */}
        <section className="sh-fin-page-section">
          <div className="sh-fin-page-sec-head">
            <span className="sh-fin-page-num">03 / REPAYMENT & RISK CONTROL</span>
            <h2>监管回款机制与额度有效性规则</h2>
            <p>正常经营状态下期间回款归还商家指定银行账户；仅在触发明确风控线时启动监管抵扣保护。</p>
          </div>

          <div className="sh-fin-two-col">
            <article className="sh-fin-info-card">
              <div className="sh-fin-info-head">
                <ShieldCheck size={20} weight="fill" aria-hidden="true" />
                <h3>还款方式与无还本续期机制</h3>
              </div>
              <div className="sh-fin-rule-list">
                {repaymentRules.map((rule, idx) => (
                  <div key={rule.title} className="sh-fin-rule-item">
                    <span className="sh-fin-rule-idx">0{idx + 1}</span>
                    <div>
                      <h4>{rule.title}</h4>
                      <p>{rule.body}</p>
                    </div>
                  </div>
                ))}
              </div>
            </article>

            <article className="sh-fin-info-card is-dark-surface">
              <div className="sh-fin-info-head">
                <WarningCircle size={20} weight="fill" aria-hidden="true" />
                <h3>额度有效性核心评估指标</h3>
              </div>
              <p className="sh-fin-info-lead">
                由资金方风控内部评估为主，融资期间如未出现以下异常情况即可正常循环使用：
              </p>
              <ol className="sh-fin-risk-list">
                {riskValidityRules.map((item, idx) => (
                  <li key={item}>
                    <span>0{idx + 1}</span>
                    <p>{item}</p>
                  </li>
                ))}
              </ol>
              <div className="sh-fin-info-footnote">
                注：具体监管账户开立指引及 Yandex Market 店铺子账号权限配置由风控团队在初审通过后 1 对 1 协助完成。
              </div>
            </article>
          </div>
        </section>

        {/* Eligibility Dual Criteria + Interactive Pre-check */}
        <section className="sh-fin-page-section">
          <div className="sh-fin-page-sec-head">
            <span className="sh-fin-page-num">04 / ELIGIBILITY CRITERIA</span>
            <h2>企业主体与店铺准入标准</h2>
            <p>申请前可逐项核对大陆企业主体征信条件及 Yandex Market 店铺经营指标，精准评估通过概率。</p>
          </div>

          <div className="sh-fin-two-col">
            <article className="sh-fin-info-card">
              <div className="sh-fin-info-head">
                <CheckCircle size={20} weight="fill" aria-hidden="true" />
                <h3>企业主体、实控人及担保人要求</h3>
              </div>
              <ul className="sh-fin-bullet-list">
                {eligibilityEnterprise.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>

            <article className="sh-fin-info-card">
              <div className="sh-fin-info-head">
                <CheckCircle size={20} weight="fill" aria-hidden="true" />
                <h3>Yandex Market 店铺经营指标</h3>
              </div>
              <ol className="sh-fin-num-list">
                {eligibilityStore.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ol>
            </article>
          </div>

          {/* Interactive 5-Item Pre-check Strip */}
          <div className="sh-fin-selfcheck-bar">
            <div className="sh-fin-selfcheck-head">
              <div>
                <strong>快速准入自检（点击勾选确认）</strong>
                <span>
                  当前已勾选 {checkedIds.length} / {quickChecks.length} 项基础准入条件
                </span>
              </div>
              <button
                type="button"
                className="sh-btn-dark-pill"
                onClick={() => onOpenFinanceModal?.(pendingRmb)}
              >
                <span>打开测额预约单</span>
                <ArrowUpRight size={16} weight="bold" aria-hidden="true" />
              </button>
            </div>
            <div className="sh-fin-selfcheck-grid">
              {quickChecks.map((item) => {
                const checked = checkedIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="checkbox"
                    aria-checked={checked}
                    className={`sh-fin-selfcheck-chip${checked ? ' is-checked' : ''}`}
                    onClick={() => toggleCheck(item.id)}
                  >
                    <span className="sh-fin-selfcheck-mark" aria-hidden="true">
                      {checked ? <Check size={11} weight="bold" /> : null}
                    </span>
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Required Application Documents */}
        <section className="sh-fin-page-section">
          <div className="sh-fin-page-sec-head">
            <span className="sh-fin-page-num">05 / APPLICATION DOCUMENTS</span>
            <h2>申请资料准备清单</h2>
            <p>提前备齐以下三类基础资料，可显著缩短初审与放款周期。</p>
          </div>

          <div className="sh-fin-docs-grid">
            {requiredDocs.map((group) => (
              <article key={group.group} className="sh-fin-doc-card">
                <div className="sh-fin-doc-head">
                  <FileText size={18} weight="bold" aria-hidden="true" />
                  <span>{group.group}</span>
                </div>
                <ul>
                  {(group.items || []).map((doc) => (
                    <li key={doc}>
                      <Check size={14} weight="bold" aria-hidden="true" />
                      <span>{doc}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        {/* Desensitized Case Studies */}
        <section className="sh-fin-page-section">
          <div className="sh-fin-page-sec-head">
            <span className="sh-fin-page-num">06 / SELLER CASE STUDIES</span>
            <h2>跨境卖家周转场景实证（脱敏）</h2>
            <p>覆盖大额 3C 扩张、单品突发爆单应急及多主体百店矩阵统一授信三类高频经营场景。</p>
          </div>

          <div className="sh-fin-cases-full-grid">
            {cases.map((item) => (
              <article key={item.id} className="sh-fin-case-full-card">
                <div className="sh-fin-case-full-top">
                  <span className="sh-fin-case-badge-dark">{item.tag}</span>
                  <small>{item.badge}</small>
                </div>
                <h3>{item.title}</h3>
                <div className="sh-fin-case-metrics">
                  {(item.metrics || []).map((m) => (
                    <div key={m.label}>
                      <small>{m.label}</small>
                      <strong>{m.value}</strong>
                    </div>
                  ))}
                </div>
                <dl className="sh-fin-ledger-dl">
                  {(item.ledger || []).map((row) => (
                    <div key={row.label}>
                      <dt>{row.label}</dt>
                      <dd>{row.value}</dd>
                    </div>
                  ))}
                </dl>
                <button
                  type="button"
                  className="sh-fin-case-try-light"
                  onClick={() => handleLoadCaseIntoCalc(item.pendingRmb)}
                >
                  <span>代入 {formatWan(item.pendingRmb)} 待结算额试算</span>
                  <ArrowUpRight size={14} weight="bold" aria-hidden="true" />
                </button>
              </article>
            ))}
          </div>
        </section>

        {/* Closing Action Band */}
        <section className="sh-fin-page-closing">
          <div>
            <span className="sh-fin-page-closing-tag">READY TO SCALE</span>
            <h2>提前锁定旺季备货资金池</h2>
            <p>
              生成标准测额预约单或查阅 Yandex Market 常规每月 4 次人民币回款规则，全面理顺跨境店铺现金流。
            </p>
          </div>
          <div className="sh-closing-actions">
            <button
              type="button"
              className="sh-cta-hero-primary"
              onClick={() => onOpenFinanceModal?.(pendingRmb)}
            >
              <span>{data.primaryCtaLabel}</span>
              <ArrowUpRight size={17} weight="bold" aria-hidden="true" />
            </button>
            <button
              type="button"
              className="sh-cta-hero-secondary"
              onClick={() => onNavigate?.({ type: 'article', id: 'finance-0' })}
            >
              <BookOpen size={16} weight="regular" aria-hidden="true" />
              <span>查看平台常规回款周期</span>
            </button>
          </div>
        </section>

        <p className="sh-fin-page-legal">
          风险提示与口径说明：本页供应链金融周转服务由合规生态供应链金融伙伴提供，页面所涉额度比例（约 8 成）、费率（年化 8% + 1% 服务费起）、放款时效及无还本续期政策均基于参考产品要素整理，不构成具体放款承诺；最终核定额度、综合费率、监管账户约定及准入指标以资金方风控终审及正式签署协议为准。
        </p>
      </div>
    </main>
  );
}
