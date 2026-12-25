import { useState } from 'react';
import { Aperture } from '@phosphor-icons/react';
import { withBase } from '../site-path.js';

const CORNER_TICK_BASE = {
  position: 'absolute',
  width: 10,
  height: 10,
  borderColor: 'rgba(255, 255, 255, 0.24)',
  borderStyle: 'solid',
  borderWidth: 0,
  pointerEvents: 'none',
};

export function MediaSlot({
  src,
  poster,
  slotId,
  ratio,
  hint,
  monochrome = true,
  className = '',
  alt = '',
}) {
  const [failedSrc, setFailedSrc] = useState(null);

  const normalizedSrc = typeof src === 'string' ? src.trim() : '';
  const hasValidSrc = Boolean(normalizedSrc && failedSrc !== normalizedSrc);
  const isVideo = hasValidSrc && /\.(mp4|webm)(\?|#|$)/i.test(normalizedSrc);

  const rootClass = [
    'sh-media-slot',
    monochrome ? 'is-monochrome' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={rootClass}>
      {hasValidSrc ? (
        isVideo ? (
          <video
            src={withBase(normalizedSrc)}
            poster={poster ? withBase(poster) : undefined}
            muted
            loop
            playsInline
            autoPlay
            onError={() => setFailedSrc(normalizedSrc)}
          />
        ) : (
          <img
            src={withBase(normalizedSrc)}
            alt={alt}
            loading="lazy"
            onError={() => setFailedSrc(normalizedSrc)}
          />
        )
      ) : (
        <div className="sh-viewfinder" role="img" aria-label={alt || hint || slotId || '媒体占位视图'}>
          {/* Subtle architectural camera viewfinder corner brackets */}
          <span
            aria-hidden="true"
            style={{
              ...CORNER_TICK_BASE,
              top: 10,
              left: 10,
              borderTopWidth: 1,
              borderLeftWidth: 1,
            }}
          />
          <span
            aria-hidden="true"
            style={{
              ...CORNER_TICK_BASE,
              top: 10,
              right: 10,
              borderTopWidth: 1,
              borderRightWidth: 1,
            }}
          />
          <span
            aria-hidden="true"
            style={{
              ...CORNER_TICK_BASE,
              bottom: 10,
              left: 10,
              borderBottomWidth: 1,
              borderLeftWidth: 1,
            }}
          />
          <span
            aria-hidden="true"
            style={{
              ...CORNER_TICK_BASE,
              bottom: 10,
              right: 10,
              borderBottomWidth: 1,
              borderRightWidth: 1,
            }}
          />

          <div className="sh-vf-top">
            <span className="sh-vf-tag">{slotId || 'MEDIA SLOT'}</span>
            <span>{ratio || '16:9'}</span>
          </div>

          <div className="sh-vf-center">
            <div className="sh-vf-reticle" aria-hidden="true">
              <Aperture size={18} weight="light" />
            </div>
            {hint ? <div className="sh-vf-hint">{hint}</div> : null}
          </div>
        </div>
      )}
    </div>
  );
}
