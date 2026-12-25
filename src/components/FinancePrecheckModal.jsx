import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle,
  Copy,
  ShieldCheck,
  X,
} from '@phosphor-icons/react';
import { withBase } from '../site-path.js';
import {
  buildFinanceInquiryBrief,
  calculateFinanceEstimate,
  DEFAULT_FINANCE_CALC,
  formatRmb,
  formatWan,
} from '../utils/financeCalc.js';

const STORE_COUNT_OPTIONS = ['1', '2-5', '6-20', '20+'];

export function FinancePrecheckModal({
  open,
  initialPendingRmb,
  financeData,
  globalConfig,
  onClose,
  onNavigate,
}) {
  const dialogRef = useRef(null);
  const calcConfig = financeData?.calculator || DEFAULT_FINANCE_CALC;
  const quickChecks = financeData?.quickChecks || [];

  const [pendingRmb, setPendingRmb] = useState(
    initialPendingRmb || calcConfig.defaultPendingRmb || DEFAULT_FINANCE_CALC.defaultPendingRmb,
  );
  const [monthlyGmvRmb, setMonthlyGmvRmb] = useState(500000);
  const [storeCount, setStoreCount] = useState('1');
  const [checkedIds, setCheckedIds] = useState(() => quickChecks.map((item) => item.id));
  const [copied, setCopied] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [failedQrSrc, setFailedQrSrc] = useState(null);

  useEffect(() => {
    if (open && initialPendingRmb) {
      setPendingRmb(initialPendingRmb);
    }
    if (open) {
      setCopied(false);
    }
  }, [open, initialPendingRmb]);

  useEffect(() => {
    if (quickChecks.length > 0 && checkedIds.length === 0) {
      setCheckedIds(quickChecks.map((item) => item.id));
    }
  }, [quickChecks]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const financeAdvisorQrImage =
    typeof globalConfig?.financeAdvisorQrImage === 'string'
      ? globalConfig.financeAdvisorQrImage.trim()
      : '';
  const financeAdvisorContact =
    typeof globalConfig?.financeAdvisorContact === 'string'
      ? globalConfig.financeAdvisorContact.trim()
      : '';
  const qrReady = Boolean(financeAdvisorQrImage && failedQrSrc !== financeAdvisorQrImage);
  const showAdvisorChannel = qrReady || Boolean(financeAdvisorContact);

  const estimate = calculateFinanceEstimate(pendingRmb, calcConfig);
  const briefText = buildFinanceInquiryBrief({
    pendingRmb,
    monthlyGmvRmb,
    storeCount,
    checkedItems: checkedIds,
    allCheckItems: quickChecks,
    estimate,
  });

  const toggleCheck = (id) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleCopyBrief = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(briefText);
      } else {
        const area = document.createElement('textarea');
        area.value = briefText;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        document.body.removeChild(area);
      }
      setCopied(true);
      setShowPreview(true);
    } catch {
      setShowPreview(true);
    }
  };

  const handleBackdropClick = (event) => {
    if (event.target === dialogRef.current) {
      onClose?.();
    }
  };

  const handleCancel = (event) => {
    event.preventDefault();
    onClose?.();
  };

  const handleOpenFinancePage = () => {
    onClose?.();
    onNavigate?.({ type: 'finance' });
  };

  const allMatched = quickChecks.length > 0 && checkedIds.length === quickChecks.length;

  return (
    <dialog
      ref={dialogRef}
      className={`sh-modal sh-fin-modal${showAdvisorChannel ? '' : ' is-single'}`}
      aria-labelledby="sh-finance-modal-title"
      onClick={handleBackdropClick}
      onCancel={handleCancel}
    >
      <div className="sh-modal-sheet">
        <div className="sh-modal-head">
          <div>
            <div className="sh-eyebrow" style={{ marginBottom: 4 }}>
              <span className="sh-eyebrow-dot" />
              SUPPLY CHAIN FINANCE PRE-CHECK
            </div>
            <h2 id="sh-finance-modal-title">供应链金融 · 额度测算与准入自检</h2>
          </div>

          <button
            type="button"
            className="sh-modal-close"
            aria-label="关闭测额弹窗"
            onClick={onClose}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="sh-modal-channels">
          <div className="sh-channel-box sh-fin-modal-main">
            <div>
              <div className="sh-fin-modal-summary">
                <div>
                  <small>系统参考可提额度（约 8 成）</small>
                  <strong>{formatRmb(estimate.estimatedLimit)}</strong>
                </div>
                <div className="sh-fin-modal-summary-side">
                  <span>服务费起：{formatRmb(estimate.serviceFee)}</span>
                  <span>3 个月参考息：{formatRmb(estimate.termInterest)}</span>
                </div>
              </div>

              <div className="sh-fin-modal-controls">
                <div className="sh-fin-modal-field">
                  <div className="sh-fin-modal-field-head">
                    <label htmlFor="sh-fin-modal-pending">已发货待结算回款（估算）</label>
                    <strong>{formatWan(pendingRmb)}</strong>
                  </div>
                  <input
                    id="sh-fin-modal-pending"
                    type="range"
                    min={calcConfig.minPendingRmb}
                    max={calcConfig.maxPendingRmb}
                    step={calcConfig.stepRmb}
                    value={pendingRmb}
                    onChange={(event) => setPendingRmb(Number(event.target.value))}
                  />
                </div>

                <div className="sh-fin-modal-row-2">
                  <div className="sh-fin-modal-field">
                    <div className="sh-fin-modal-field-head">
                      <label htmlFor="sh-fin-modal-gmv">店铺月均 GMV（元）</label>
                      <strong>{formatWan(monthlyGmvRmb)}</strong>
                    </div>
                    <input
                      id="sh-fin-modal-gmv"
                      type="number"
                      min={100000}
                      step={50000}
                      value={monthlyGmvRmb}
                      onChange={(event) =>
                        setMonthlyGmvRmb(Math.max(0, Number(event.target.value) || 0))
                      }
                      className="sh-fin-num-input"
                    />
                  </div>

                  <div className="sh-fin-modal-field">
                    <div className="sh-fin-modal-field-head">
                      <span>拟申报店铺数</span>
                      <strong>{storeCount} 家</strong>
                    </div>
                    <div className="sh-fin-store-pills">
                      {STORE_COUNT_OPTIONS.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          className={storeCount === opt ? 'is-active' : ''}
                          onClick={() => setStoreCount(opt)}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="sh-fin-check-block">
                <div className="sh-fin-check-head">
                  <span>基础准入条件自检</span>
                  <strong className={allMatched ? 'is-ready' : ''}>
                    已符合 {checkedIds.length} / {quickChecks.length} 项
                  </strong>
                </div>
                <ul className="sh-fin-checklist">
                  {quickChecks.map((item) => {
                    const checked = checkedIds.includes(item.id);
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={checked}
                          className={`sh-fin-check-btn${checked ? ' is-checked' : ''}`}
                          onClick={() => toggleCheck(item.id)}
                        >
                          <span className="sh-fin-check-box" aria-hidden="true">
                            {checked ? <Check size={12} weight="bold" /> : null}
                          </span>
                          <span>{item.label}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
                <p className="sh-fin-check-hint">
                  <ShieldCheck size={14} weight="fill" aria-hidden="true" />
                  <span>
                    {allMatched
                      ? '已满足全部 5 项基础准入标准，可一键复制标准测额预约单发送给专属金融顾问安排初审。'
                      : '部分条件尚未勾选，仍可复制下方测额信息发送给顾问评估是否有适配方案。'}
                  </span>
                </p>
              </div>

              {showPreview ? (
                <pre className="sh-fin-brief-preview" aria-label="标准测额预约单内容">
                  {briefText}
                </pre>
              ) : null}
            </div>

            <div className="sh-fin-modal-foot">
              <button type="button" className="sh-channel-cta" onClick={handleCopyBrief}>
                {copied ? (
                  <>
                    <CheckCircle size={17} weight="fill" aria-hidden="true" />
                    <span>已复制测额单 · 请发送给专属金融顾问</span>
                  </>
                ) : (
                  <>
                    <Copy size={16} weight="bold" aria-hidden="true" />
                    <span>一键复制标准测额预约单</span>
                  </>
                )}
              </button>

              <div className="sh-fin-modal-sublinks">
                <button
                  type="button"
                  onClick={() => setShowPreview((prev) => !prev)}
                >
                  {showPreview ? '收起文本预览' : '预览测额单文本'}
                </button>
                <button type="button" onClick={handleOpenFinancePage}>
                  <span>查看完整产品要素与申请资料</span>
                  <ArrowRight size={13} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {showAdvisorChannel ? (
            <div className="sh-channel-box" style={{ textAlign: 'center' }}>
              <div>
                <h3>专属金融顾问扫码对接</h3>
                <p>
                  发送左侧复制的测额预约单给专属金融顾问，获取 1 对 1 店铺核额与放款流程指引。
                </p>
              </div>

              {qrReady ? (
                <div className="sh-qr-wrap">
                  <img
                    src={withBase(financeAdvisorQrImage)}
                    alt={globalConfig?.financeAdvisorQrAlt || '供应链金融顾问微信二维码'}
                    onError={() => setFailedQrSrc(financeAdvisorQrImage)}
                  />
                </div>
              ) : null}

              {financeAdvisorContact ? (
                <p style={{ margin: 0, fontSize: 14, color: '#ffffff', fontWeight: 600 }}>
                  {financeAdvisorContact}
                </p>
              ) : null}

              <p style={{ margin: 0, fontSize: 12 }}>
                {globalConfig?.financeAdvisorNote || '微信扫码对接生态金融顾问 · 7×24 小时测额响应'}
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </dialog>
  );
}
