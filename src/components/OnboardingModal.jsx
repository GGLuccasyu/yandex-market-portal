import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, CheckCircle, X } from '@phosphor-icons/react';
import { withBase } from '../site-path.js';

const CHECKLIST_ITEMS = [
  '存续满 1 个月企业或个体营业执照',
  '法人身份证正反面彩色件',
  '可接收验证码的手机号与邮箱',
];

export function OnboardingModal({ open, onClose, globalConfig, onNavigate }) {
  const dialogRef = useRef(null);
  const [failedSrc, setFailedSrc] = useState(null);

  const advisorQrImage =
    typeof globalConfig?.advisorQrImage === 'string'
      ? globalConfig.advisorQrImage.trim()
      : '';
  const qrReady = Boolean(advisorQrImage && failedSrc !== advisorQrImage);
  const registerUrl =
    globalConfig?.officialRegisterUrl ||
    'https://partner.market.yandex.com/welcome/crossborder_cn';

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleBackdropClick = event => {
    if (event.target === dialogRef.current) {
      onClose?.();
    }
  };

  const handleCancel = event => {
    event.preventDefault();
    onClose?.();
  };

  const handleOpenTutorial = () => {
    onClose?.();
    onNavigate?.({ type: 'article', id: 'start-2' });
  };

  return (
    <dialog
      ref={dialogRef}
      className={`sh-modal${qrReady ? '' : ' is-single'}`}
      aria-labelledby="sh-onboarding-modal-title"
      onClick={handleBackdropClick}
      onCancel={handleCancel}
    >
      <div className="sh-modal-sheet">
        <div className="sh-modal-head">
          <div>
            <div className="sh-eyebrow" style={{ marginBottom: 4 }}>
              <span className="sh-eyebrow-dot" />
              CROSS-BORDER ONBOARDING
            </div>
            <h2 id="sh-onboarding-modal-title">立即入驻 Yandex Market</h2>
          </div>

          <button
            type="button"
            className="sh-modal-close"
            aria-label="关闭入驻弹窗"
            onClick={onClose}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="sh-modal-channels">
          <div className="sh-channel-box">
            <div>
              <h3>官方跨境通道自助注册</h3>
              <p>
                通过 Yandex Market 中国跨境官方入驻入口在线提交主体资质，全程零保证金、免历史流水，约 10 分钟即可完成账户创建。
              </p>

              <ul className="sh-prep-checklist">
                {CHECKLIST_ITEMS.map(item => (
                  <li key={item}>
                    <CheckCircle
                      size={17}
                      weight="fill"
                      aria-hidden="true"
                      style={{ flexShrink: 0 }}
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div style={{ display: 'grid', gap: 10 }}>
              <a
                className="sh-channel-cta"
                href={registerUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>前往官方注册后台</span>
                <ArrowUpRight size={16} weight="bold" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={handleOpenTutorial}
                style={{
                  background: 'transparent',
                  color: 'var(--ink-secondary-on-dark)',
                  fontSize: 13,
                  fontWeight: 500,
                  padding: '6px 0',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                }}
              >
                <span>查看十步注册图文教程</span>
                <ArrowRight size={14} aria-hidden="true" />
              </button>
            </div>
          </div>

          {qrReady ? (
            <div className="sh-channel-box" style={{ textAlign: 'center' }}>
              <div>
                <h3>专属顾问扫码协助</h3>
                <p>
                  使用微信扫描下方二维码对接招商顾问，获取主体核验、类目规划与首单履约配置建议。
                </p>
              </div>

              <div className="sh-qr-wrap">
                <img
                  src={withBase(advisorQrImage)}
                  alt={globalConfig?.advisorQrAlt || 'Yandex Market 入驻顾问微信二维码'}
                  onError={() => setFailedSrc(advisorQrImage)}
                />
              </div>

              <p style={{ margin: 0, fontSize: 12 }}>
                微信扫码添加顾问 · 工作日即时响应
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </dialog>
  );
}
