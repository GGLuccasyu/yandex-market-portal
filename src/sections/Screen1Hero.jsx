import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowRight, ArrowUpRight, Pause, Play, X } from '@phosphor-icons/react';
import { withBase } from '../site-path.js';

gsap.registerPlugin(useGSAP);

// Deterministic packet configuration for the monochrome cross-border architectural grid
const GRID_PACKETS = [
  { lane: -5, phase: 0.08, speed: 0.14, length: 0.16, alpha: 0.52 },
  { lane: -4, phase: 0.62, speed: 0.11, length: 0.13, alpha: 0.36 },
  { lane: -3, phase: 0.25, speed: 0.17, length: 0.19, alpha: 0.65 },
  { lane: -2, phase: 0.81, speed: 0.13, length: 0.14, alpha: 0.48 },
  { lane: -1, phase: 0.43, speed: 0.19, length: 0.21, alpha: 0.72 },
  { lane: 0, phase: 0.14, speed: 0.15, length: 0.18, alpha: 0.62 },
  { lane: 1, phase: 0.71, speed: 0.16, length: 0.2, alpha: 0.7 },
  { lane: 2, phase: 0.33, speed: 0.12, length: 0.15, alpha: 0.45 },
  { lane: 3, phase: 0.56, speed: 0.18, length: 0.17, alpha: 0.58 },
  { lane: 4, phase: 0.92, speed: 0.13, length: 0.14, alpha: 0.4 },
  { lane: 5, phase: 0.19, speed: 0.15, length: 0.16, alpha: 0.46 },
  { lane: -2, phase: 0.22, speed: 0.1, length: 0.11, alpha: 0.34 },
  { lane: 1, phase: 0.12, speed: 0.11, length: 0.12, alpha: 0.38 },
  { lane: 3, phase: 0.04, speed: 0.14, length: 0.15, alpha: 0.44 },
];

const CROSS_PACKETS = [
  { depth: 0.26, phase: 0.15, speed: 0.085, dir: 1, alpha: 0.46 },
  { depth: 0.44, phase: 0.68, speed: 0.072, dir: -1, alpha: 0.54 },
  { depth: 0.64, phase: 0.34, speed: 0.095, dir: 1, alpha: 0.42 },
  { depth: 0.82, phase: 0.82, speed: 0.065, dir: -1, alpha: 0.35 },
];

export function Screen1Hero({
  data,
  globalConfig,
  active = true,
  onOpenOnboarding,
  onNavigate,
}) {
  const heroRef = useRef(null);
  const canvasRef = useRef(null);
  const videoRef = useRef(null);
  const rotatorTlRef = useRef(null);
  const canvasElapsedRef = useRef(0);

  const [motionPaused, setMotionPaused] = useState(false);
  const [rotatorHovered, setRotatorHovered] = useState(false);
  const [inView, setInView] = useState(true);
  const [pageHidden, setPageHidden] = useState(
    () => typeof document !== 'undefined' && document.hidden
  );
  const [reducedMotion, setReducedMotion] = useState(
    () =>
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  );
  const [isMobileViewport, setIsMobileViewport] = useState(
    () =>
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(max-width: 768px)').matches)
  );
  const [failedVideoSrc, setFailedVideoSrc] = useState(null);
  const [failedPipSrc, setFailedPipSrc] = useState(null);
  const [pipOpen, setPipOpen] = useState(false);
  const pipTriggerRef = useRef(null);

  useEffect(() => {
    if (!pipOpen) return undefined;
    const onEscape = event => {
      if (event.key === 'Escape' && !document.fullscreenElement) {
        setPipOpen(false);
        pipTriggerRef.current?.focus({ preventScroll: true });
      }
    };
    document.addEventListener('keydown', onEscape);
    return () => document.removeEventListener('keydown', onEscape);
  }, [pipOpen]);

  const desktopVideo =
    typeof data?.videoDesktopSrc === 'string' ? data.videoDesktopSrc.trim() : '';
  const mobileVideo =
    typeof data?.videoMobileSrc === 'string' ? data.videoMobileSrc.trim() : '';
  const activeVideoSrc = isMobileViewport && mobileVideo ? mobileVideo : desktopVideo;
  const posterSrc = isMobileViewport && data?.videoMobilePosterSrc
    ? data.videoMobilePosterSrc
    : data?.videoPosterSrc;
  const useVideoBackdrop = Boolean(
    activeVideoSrc && failedVideoSrc !== activeVideoSrc && !(reducedMotion && posterSrc)
  );

  const pipVideoSrc =
    typeof data?.storyPipVideoSrc === 'string' ? data.storyPipVideoSrc.trim() : '';
  const hasPipVideo = Boolean(pipVideoSrc && failedPipSrc !== pipVideoSrc);

  const phrases = Array.isArray(data?.rotatingPhrases) ? data.rotatingPhrases : [];
  const phrasesKey = phrases.join('|');
  const shouldPauseBackdrop =
    motionPaused || reducedMotion || !inView || !active || pageHidden;
  const shouldPauseRotator = shouldPauseBackdrop || rotatorHovered;

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const rmQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mobileQuery = window.matchMedia('(max-width: 768px)');
    const onRmChange = event => setReducedMotion(event.matches);
    const onMobileChange = event => setIsMobileViewport(event.matches);
    rmQuery.addEventListener('change', onRmChange);
    mobileQuery.addEventListener('change', onMobileChange);
    return () => {
      rmQuery.removeEventListener('change', onRmChange);
      mobileQuery.removeEventListener('change', onMobileChange);
    };
  }, []);

  useEffect(() => {
    const onVisibilityChange = () => {
      setPageHidden(document.hidden);
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  useEffect(() => {
    const el = heroRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      entries => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Control video backdrop playback when video source is configured
  useEffect(() => {
    const video = videoRef.current;
    if (!useVideoBackdrop || !video) return;
    if (shouldPauseBackdrop) {
      video.pause();
    } else {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {});
      }
    }
  }, [useVideoBackdrop, shouldPauseBackdrop, activeVideoSrc]);

  // GSAP foreground entrance & kinetic headline vertical mask rotator
  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          '.sh-hero-reveal',
          { y: 18, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.62,
            stagger: 0.075,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          }
        );

        const words = gsap.utils.toArray('.sh-rotator-word');
        if (words.length === 0) return;

        gsap.set(words, { yPercent: 105, autoAlpha: 0 });
        gsap.set(words[0], { yPercent: 0, autoAlpha: 1 });

        if (words.length < 2) return;

        const tl = gsap.timeline({ repeat: -1 });
        for (let i = 0; i < words.length; i += 1) {
          const current = words[i];
          const next = words[(i + 1) % words.length];
          const stepStart = (i + 1) * 3.0;

          tl.to(
            current,
            {
              yPercent: -108,
              autoAlpha: 0,
              duration: 0.24,
              ease: 'power2.in',
            },
            stepStart
          );
          tl.fromTo(
            next,
            { yPercent: 108, autoAlpha: 0 },
            {
              yPercent: 0,
              autoAlpha: 1,
              duration: 0.38,
              ease: 'power3.out',
              immediateRender: false,
            },
            stepStart + 0.22
          );
        }

        rotatorTlRef.current = tl;
        tl.paused(shouldPauseRotator);
      });

      mm.add('(prefers-reduced-motion: reduce)', () => {
        rotatorTlRef.current = null;
        const words = gsap.utils.toArray('.sh-rotator-word');
        if (words.length > 0) {
          gsap.set(words, { yPercent: 0, autoAlpha: 0 });
          gsap.set(words[0], { yPercent: 0, autoAlpha: 1 });
        }
      });

      return () => {
        rotatorTlRef.current = null;
        mm.revert();
      };
    },
    { scope: heroRef, dependencies: [phrasesKey] }
  );

  useEffect(() => {
    if (rotatorTlRef.current) {
      rotatorTlRef.current.paused(shouldPauseRotator);
    }
  }, [shouldPauseRotator]);

  // Deterministic 60fps Canvas 2D architectural spatial grid backdrop
  useEffect(() => {
    if (useVideoBackdrop || posterSrc) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let width = 0;
    let height = 0;
    let rafId = 0;
    let lastTs = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const projectLane = (vpX, vpY, laneIndex, depthT, floorY) => {
      const laneSpread = width * 0.145;
      const bottomX = vpX + laneIndex * laneSpread;
      const easedDepth = Math.pow(depthT, 1.85);
      return {
        x: vpX + (bottomX - vpX) * easedDepth,
        y: vpY + (floorY - vpY) * easedDepth,
      };
    };

    const drawFrame = timeSeconds => {
      ctx.clearRect(0, 0, width, height);

      // Pure obsidian architectural base
      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, 0, width, height);

      const vpX = width * 0.72;
      const vpY = height * 0.41;
      const floorY = height * 1.12;
      const ceilingY = -height * 0.34;

      // Subtle monochrome radial depth glow behind focal vanishing point
      const radial = ctx.createRadialGradient(
        vpX,
        vpY,
        0,
        vpX,
        vpY,
        Math.max(width, height) * 0.62
      );
      radial.addColorStop(0, 'rgba(255, 255, 255, 0.085)');
      radial.addColorStop(0.45, 'rgba(255, 255, 255, 0.028)');
      radial.addColorStop(1, 'rgba(9, 9, 11, 0)');
      ctx.fillStyle = radial;
      ctx.fillRect(0, 0, width, height);

      // Subtle horizon hairline
      const horizonGrad = ctx.createLinearGradient(0, vpY, width, vpY);
      horizonGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
      horizonGrad.addColorStop(0.55, 'rgba(255, 255, 255, 0.08)');
      horizonGrad.addColorStop(0.76, 'rgba(255, 255, 255, 0.16)');
      horizonGrad.addColorStop(1, 'rgba(255, 255, 255, 0.03)');
      ctx.strokeStyle = horizonGrad;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, vpY);
      ctx.lineTo(width, vpY);
      ctx.stroke();

      // Perspective ceiling architecture lines (ultra-subtle framing)
      ctx.lineWidth = 1;
      for (let lane = -5; lane <= 5; lane += 1) {
        const end = projectLane(vpX, vpY, lane, 1, ceilingY);
        ctx.strokeStyle =
          lane === 0 ? 'rgba(255, 255, 255, 0.045)' : 'rgba(255, 255, 255, 0.025)';
        ctx.beginPath();
        ctx.moveTo(vpX, vpY);
        ctx.lineTo(end.x, end.y);
        ctx.stroke();
      }

      // Perspective floor meridian lanes
      for (let lane = -7; lane <= 7; lane += 1) {
        const end = projectLane(vpX, vpY, lane, 1, floorY);
        const grad = ctx.createLinearGradient(vpX, vpY, end.x, end.y);
        const peak = Math.abs(lane) <= 2 ? 0.12 : 0.065;
        grad.addColorStop(0, 'rgba(255, 255, 255, 0.01)');
        grad.addColorStop(0.45, `rgba(255, 255, 255, ${peak})`);
        grad.addColorStop(1, 'rgba(255, 255, 255, 0.02)');
        ctx.strokeStyle = grad;
        ctx.beginPath();
        ctx.moveTo(vpX, vpY);
        ctx.lineTo(end.x, end.y);
        ctx.stroke();
      }

      // Animated depth cross-lines marching forward toward viewer
      const rowCount = 12;
      const drift = (timeSeconds * 0.16) % 1;
      for (let i = 0; i < rowCount; i += 1) {
        const t = (i + drift) / rowCount;
        const y = vpY + (floorY - vpY) * Math.pow(t, 1.85);
        const alpha = 0.02 + Math.sin(t * Math.PI) * 0.075;
        ctx.strokeStyle = `rgba(255, 255, 255, ${alpha.toFixed(4)})`;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Crisp architectural intersection crosshairs on key depth bands
      const tickDepths = [0.35, 0.58, 0.78];
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.lineWidth = 1;
      for (let dIdx = 0; dIdx < tickDepths.length; dIdx += 1) {
        const d = tickDepths[dIdx];
        for (let lane = -3; lane <= 3; lane += 2) {
          const p = projectLane(vpX, vpY, lane, d, floorY);
          const arm = 3.5;
          ctx.beginPath();
          ctx.moveTo(p.x - arm, p.y);
          ctx.lineTo(p.x + arm, p.y);
          ctx.moveTo(p.x, p.y - arm);
          ctx.lineTo(p.x, p.y + arm);
          ctx.stroke();
        }
      }

      // Smooth monochrome light-packets gliding along cross-border radial lanes
      for (let i = 0; i < GRID_PACKETS.length; i += 1) {
        const pkt = GRID_PACKETS[i];
        const headT = (pkt.phase + timeSeconds * pkt.speed) % 1;
        const tailT = Math.max(0.02, headT - pkt.length);

        const head = projectLane(vpX, vpY, pkt.lane, headT, floorY);
        const tail = projectLane(vpX, vpY, pkt.lane, tailT, floorY);
        const fade = Math.sin(headT * Math.PI);
        const strength = pkt.alpha * fade;
        if (strength <= 0.01) continue;

        const trailGrad = ctx.createLinearGradient(tail.x, tail.y, head.x, head.y);
        trailGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
        trailGrad.addColorStop(0.75, `rgba(228, 228, 231, ${(strength * 0.55).toFixed(3)})`);
        trailGrad.addColorStop(1, `rgba(255, 255, 255, ${strength.toFixed(3)})`);

        ctx.strokeStyle = trailGrad;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(tail.x, tail.y);
        ctx.lineTo(head.x, head.y);
        ctx.stroke();

        ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, strength * 1.25).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(head.x, head.y, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // Lateral corridor light-packets gliding horizontally across perspective rows
      for (let i = 0; i < CROSS_PACKETS.length; i += 1) {
        const cp = CROSS_PACKETS[i];
        const y = vpY + (floorY - vpY) * Math.pow(cp.depth, 1.85);
        const rawProgress = (cp.phase + timeSeconds * cp.speed) % 1;
        const progress = cp.dir > 0 ? rawProgress : 1 - rawProgress;
        const xHead = progress * width;
        const trailLen = width * 0.11;
        const xTail = xHead - cp.dir * trailLen;
        const edgeFade = Math.sin(rawProgress * Math.PI);
        const strength = cp.alpha * edgeFade;
        if (strength <= 0.01) continue;

        const cGrad = ctx.createLinearGradient(xTail, y, xHead, y);
        cGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
        cGrad.addColorStop(1, `rgba(255, 255, 255, ${strength.toFixed(3)})`);
        ctx.strokeStyle = cGrad;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(xTail, y);
        ctx.lineTo(xHead, y);
        ctx.stroke();
      }
    };

    resize();
    drawFrame(canvasElapsedRef.current);

    let resizeObserver = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        resize();
        drawFrame(canvasElapsedRef.current);
      });
      resizeObserver.observe(canvas);
    } else {
      window.addEventListener('resize', resize);
    }

    if (!shouldPauseBackdrop) {
      const tick = now => {
        if (!lastTs) lastTs = now;
        const delta = Math.min((now - lastTs) / 1000, 0.05);
        lastTs = now;
        canvasElapsedRef.current += delta;
        drawFrame(canvasElapsedRef.current);
        rafId = window.requestAnimationFrame(tick);
      };
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (resizeObserver) {
        resizeObserver.disconnect();
      } else {
        window.removeEventListener('resize', resize);
      }
    };
  }, [useVideoBackdrop, shouldPauseBackdrop, posterSrc]);

  if (!data || data.enabled === false) return null;

  const isMonochromeMedia = globalConfig?.monochromeMediaFilter ?? true;

  return (
    <section ref={heroRef} className="sh-hero" data-video-layout={data.videoLayout} id="home" aria-label="平台概览">
      <div className="sh-hero-backdrop" aria-hidden="true">
        {useVideoBackdrop ? (
          <video
            key={activeVideoSrc}
            ref={videoRef}
            className={`sh-hero-video${isMonochromeMedia ? ' is-monochrome' : ''}`}
            src={withBase(activeVideoSrc)}
            poster={posterSrc ? withBase(posterSrc) : undefined}
            muted
            loop
            playsInline
            autoPlay={!shouldPauseBackdrop}
            onError={() => setFailedVideoSrc(activeVideoSrc)}
          />
        ) : posterSrc ? (
          <img className="sh-hero-video" src={withBase(posterSrc)} alt="" />
        ) : (
          <canvas ref={canvasRef} className="sh-hero-canvas" />
        )}
        <div className="sh-hero-vignette" />
      </div>

      <div className="sh-hero-inner sh-container">
        <div className="sh-hero-copy">
          {data.eyebrow ? (
            <div className="sh-eyebrow sh-hero-reveal">
              <span className="sh-eyebrow-dot" />
              <span>{data.eyebrow}</span>
            </div>
          ) : null}

          <h1 className="sh-hero-h1 sh-hero-reveal">
            <span className="sh-hero-prefix">{data.headlinePrefix}</span>
            <span
              className="sh-rotator-window"
              aria-label={phrases[0] || ''}
              onPointerEnter={() => setRotatorHovered(true)}
              onPointerLeave={() => setRotatorHovered(false)}
            >
              {phrases.map((phrase, idx) => (
                <span
                  key={phrase}
                  className="sh-rotator-word"
                  aria-hidden={idx !== 0}
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    top: 0,
                  }}
                >
                  {phrase}
                </span>
              ))}
            </span>
          </h1>

          {data.subtitle ? (
            <p className="sh-hero-lead sh-hero-reveal">{data.subtitle}</p>
          ) : null}

          <div className="sh-hero-ctas sh-hero-reveal">
            <button
              type="button"
              className="sh-cta-hero-primary"
              onClick={onOpenOnboarding}
            >
              <span>{data.primaryCtaLabel || '立即入驻开店'}</span>
              <ArrowUpRight size={18} weight="bold" aria-hidden="true" />
            </button>

            <button
              type="button"
              className="sh-cta-hero-secondary"
              onClick={() => onNavigate?.({ type: 'library' })}
            >
              <span>{data.secondaryCtaLabel || '探索卖家知识库'}</span>
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          </div>

          {Array.isArray(data.metrics) && data.metrics.length > 0 ? (
            <div className="sh-hero-metrics sh-hero-reveal">
              {data.metrics.map(metric => (
                <div key={metric.label} className="sh-hero-metric">
                  <strong>{metric.value}</strong>
                  <span>{metric.label}</span>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </div>

      <div className="sh-hero-controls">
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 12 }}>
          <button
            type="button"
            className="sh-motion-toggle"
            aria-pressed={motionPaused}
            aria-label={motionPaused ? '恢复背景动效' : '暂停背景动效'}
            onClick={() => setMotionPaused(prev => !prev)}
          >
            {motionPaused ? (
              <Play size={15} weight="fill" aria-hidden="true" />
            ) : (
              <Pause size={15} weight="fill" aria-hidden="true" />
            )}
          </button>

          {!useVideoBackdrop && !posterSrc ? (
            <span className="sh-hero-slot-note">
              HERO VIDEO SLOT · 1920×1080 LOOP MP4 READY
            </span>
          ) : null}
        </div>

        {hasPipVideo ? (
          <button
            type="button"
            ref={pipTriggerRef}
            className="sh-pip-trigger"
            aria-expanded={pipOpen}
            onClick={() => setPipOpen(prev => !prev)}
          >
            <Play size={14} weight="fill" aria-hidden="true" />
            <span>{data.storyPipLabel || '了解平台生态'}</span>
          </button>
        ) : null}
      </div>

      {hasPipVideo && pipOpen ? createPortal(
        <aside className="sh-pip-float" aria-label={data.storyPipLabel || '平台介绍视频'}>
          <div style={{ position: 'relative' }}>
            <video
              src={withBase(pipVideoSrc)}
              autoPlay
              muted
              loop
              playsInline
              controls
              onError={() => {
                setFailedPipSrc(pipVideoSrc);
                setPipOpen(false);
              }}
              style={{
                width: '100%',
                display: 'block',
                filter: isMonochromeMedia ? 'grayscale(1) contrast(1.06)' : undefined,
              }}
            />
            <button
              type="button"
              aria-label="关闭画中画视频"
              onClick={() => setPipOpen(false)}
              style={{
                position: 'absolute',
                top: 8,
                right: 8,
                width: 28,
                height: 28,
                borderRadius: '50%',
                background: 'rgba(9, 9, 11, 0.72)',
                color: '#ffffff',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <X size={14} aria-hidden="true" />
            </button>
          </div>
        </aside>,
        document.body
      ) : null}
    </section>
  );
}
