import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowRight, ArrowUpRight, CaretDown, List, X } from '@phosphor-icons/react';
import { navigation } from '../navigation.js';
import { isAnnouncementActive } from '../homepage-default-config.js';
import { MonochromeBrandLogo } from './MonochromeBrandLogo.jsx';

gsap.registerPlugin(useGSAP);

const HOVER_OPEN_DELAY_MS = 180;
const HOVER_CLOSE_DELAY_MS = 160;

export function MorphingHeader({
  globalConfig,
  isLight = false,
  onNavigate,
  onOpenOnboarding,
  onExpandedChange,
}) {
  const [scrolled, setScrolled] = useState(
    () => typeof window !== 'undefined' && window.scrollY > 48
  );
  const [activeMenuId, setActiveMenuId] = useState(null);
  const [pinnedMenuId, setPinnedMenuId] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [announcementDismissed, setAnnouncementDismissed] = useState(false);

  const openTimerRef = useRef(null);
  const closeTimerRef = useRef(null);
  const megaRef = useRef(null);

  const expanded = Boolean(activeMenuId || mobileOpen);
  const activeCategory = navigation.find(item => item.id === activeMenuId) || null;
  const announcement = globalConfig?.announcement;
  const showAnnouncement = !announcementDismissed && isAnnouncementActive(announcement);

  const clearTimers = useCallback(() => {
    if (openTimerRef.current) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const closeMenus = useCallback(() => {
    clearTimers();
    setActiveMenuId(null);
    setPinnedMenuId(null);
    setMobileOpen(false);
  }, [clearTimers]);

  useEffect(() => {
    onExpandedChange?.(expanded);
  }, [expanded, onExpandedChange]);

  useEffect(() => {
    return () => {
      clearTimers();
      onExpandedChange?.(false);
    };
  }, [clearTimers, onExpandedChange]);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 48);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!expanded) return undefined;
    const onKeyDown = event => {
      if (event.key === 'Escape') {
        closeMenus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [expanded, closeMenus]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const desktopQuery = window.matchMedia('(min-width: 1181px)');
    const handleChange = event => {
      if (event.matches) {
        setMobileOpen(false);
      } else {
        clearTimers();
        setActiveMenuId(null);
        setPinnedMenuId(null);
      }
    };
    desktopQuery.addEventListener('change', handleChange);
    return () => desktopQuery.removeEventListener('change', handleChange);
  }, [clearTimers]);

  useGSAP(
    () => {
      if (!activeMenuId || mobileOpen || !megaRef.current) return undefined;
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          '.sh-megamenu-grid',
          { y: -8, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.22,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
          }
        );
      });
      return () => mm.revert();
    },
    { scope: megaRef, dependencies: [activeMenuId, mobileOpen] }
  );

  const handleHeaderPointerEnter = event => {
    if (event.pointerType !== 'mouse') return;
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const handleHeaderPointerLeave = event => {
    if (event.pointerType !== 'mouse') return;
    if (openTimerRef.current) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (!pinnedMenuId && activeMenuId) {
      closeTimerRef.current = window.setTimeout(() => {
        setActiveMenuId(null);
        closeTimerRef.current = null;
      }, HOVER_CLOSE_DELAY_MS);
    }
  };

  const handleTriggerPointerEnter = (event, categoryId) => {
    if (event.pointerType !== 'mouse' || mobileOpen) return;
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (openTimerRef.current) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (pinnedMenuId && pinnedMenuId !== categoryId) {
      setPinnedMenuId(categoryId);
      setActiveMenuId(categoryId);
      return;
    }
    if (activeMenuId === categoryId) return;

    openTimerRef.current = window.setTimeout(() => {
      setActiveMenuId(categoryId);
      openTimerRef.current = null;
    }, HOVER_OPEN_DELAY_MS);
  };

  const handleTriggerClick = categoryId => {
    clearTimers();
    setMobileOpen(false);
    if (pinnedMenuId === categoryId) {
      setPinnedMenuId(null);
      setActiveMenuId(null);
      return;
    }
    setActiveMenuId(categoryId);
    setPinnedMenuId(categoryId);
  };

  const handleNavTarget = target => {
    closeMenus();
    onNavigate?.(target);
  };

  const handleOpenOnboarding = () => {
    closeMenus();
    onOpenOnboarding?.();
  };

  const headerClass = [
    'sh-header',
    scrolled ? 'is-scrolled' : '',
    expanded ? 'is-open' : '',
    isLight ? 'is-light' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const announcementIsExternal = Boolean(
    announcement?.href && /^https?:\/\//i.test(announcement.href)
  );

  return (
    <>
      {expanded ? (
        <button
          type="button"
          className="sh-scrim"
          aria-label="关闭导航菜单"
          onClick={closeMenus}
        />
      ) : null}

      <header
        className={headerClass}
        onPointerEnter={handleHeaderPointerEnter}
        onPointerLeave={handleHeaderPointerLeave}
      >
        {showAnnouncement ? (
          <div className="sh-announcement" role="region" aria-label="站内公告">
            <strong>{announcement.label || 'UPDATE'}</strong>
            <span>{announcement.message}</span>
            <a
              href={announcement.href}
              target={announcementIsExternal ? '_blank' : undefined}
              rel={announcementIsExternal ? 'noopener noreferrer' : undefined}
            >
              {announcement.actionLabel || '查看详情'}
              <ArrowUpRight size={13} aria-hidden="true" />
            </a>
            <button
              type="button"
              className="sh-announcement-close"
              aria-label="关闭公告"
              onClick={() => setAnnouncementDismissed(true)}
            >
              <X size={14} aria-hidden="true" />
            </button>
          </div>
        ) : null}

        <div className="sh-header-bar sh-container">
          <a
            href="#home"
            className="sh-brand-link"
            onClick={event => {
              event.preventDefault();
              handleNavTarget({ type: 'home' });
            }}
          >
            <MonochromeBrandLogo variant={isLight ? 'on-light' : 'on-dark'} />
            {globalConfig?.subBrand ? (
              <>
                <span className="sh-brand-divider" aria-hidden="true" />
                <span className="sh-brand-sub">{globalConfig.subBrand}</span>
              </>
            ) : null}
          </a>

          <nav className="sh-nav" aria-label="主导航">
            {navigation.map(category => {
              const isCategoryOpen = activeMenuId === category.id && !mobileOpen;
              return (
                <button
                  key={category.id}
                  type="button"
                  className="sh-nav-trigger"
                  aria-expanded={isCategoryOpen}
                  aria-controls={`sh-megamenu-${category.id}`}
                  onPointerEnter={event => handleTriggerPointerEnter(event, category.id)}
                  onClick={() => handleTriggerClick(category.id)}
                >
                  <span>{category.label}</span>
                  <CaretDown size={13} weight="bold" aria-hidden="true" />
                </button>
              );
            })}
            <button
              type="button"
              className="sh-nav-trigger sh-nav-direct"
              onClick={() => handleNavTarget({ type: 'finance' })}
            >
              <span>供应链金融</span>
            </button>
          </nav>

          <button
            type="button"
            className="sh-edition-pill"
            onClick={() => handleNavTarget({ type: 'library' })}
          >
            {globalConfig?.editionBadge || '跨境招商与卖家智库'}
          </button>

          <div className="sh-header-actions">
            <button
              type="button"
              className="sh-btn-ghost"
              onClick={() => handleNavTarget({ type: 'library' })}
            >
              卖家知识库
            </button>

            <button
              type="button"
              className="sh-btn-pill-primary"
              onClick={handleOpenOnboarding}
            >
              <span>立即入驻</span>
              <ArrowUpRight size={15} weight="bold" aria-hidden="true" />
            </button>

            <button
              type="button"
              className="sh-mobile-toggle"
              aria-expanded={mobileOpen}
              aria-controls="sh-mobile-drawer"
              aria-label={mobileOpen ? '关闭菜单' : '打开菜单'}
              onClick={() => {
                clearTimers();
                setActiveMenuId(null);
                setPinnedMenuId(null);
                setMobileOpen(prev => !prev);
              }}
            >
              {mobileOpen ? (
                <X size={20} aria-hidden="true" />
              ) : (
                <List size={20} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {activeCategory && !mobileOpen ? (
          <div
            ref={megaRef}
            id={`sh-megamenu-${activeCategory.id}`}
            className="sh-megamenu"
            role="region"
            aria-label={`${activeCategory.label}菜单`}
          >
            <div className="sh-megamenu-grid sh-container">
              {activeCategory.groups.map(group => (
                <div key={group.title} className="sh-menu-col">
                  <h3>{group.title}</h3>
                  <ul>
                    {group.items.map(item => (
                      <li key={`${group.title}-${item.title}`}>
                        <button
                          type="button"
                          onClick={() => handleNavTarget(item.target)}
                        >
                          <strong>{item.title}</strong>
                          <span>{item.description}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}

              {activeCategory.featured ? (
                <button
                  type="button"
                  className="sh-menu-featured"
                  onClick={() => handleNavTarget(activeCategory.featured.target)}
                >
                  <div>
                    <span className="sh-menu-featured-badge">
                      {activeCategory.featured.label}
                    </span>
                    <strong>{activeCategory.featured.title}</strong>
                    <p>{activeCategory.featured.description}</p>
                  </div>
                  <span className="sh-menu-featured-cta">
                    <span>查看专题指引</span>
                    <ArrowRight size={14} weight="bold" aria-hidden="true" />
                  </span>
                </button>
              ) : null}
            </div>
          </div>
        ) : null}

        {mobileOpen ? (
          <div
            id="sh-mobile-drawer"
            className="sh-mobile-drawer"
            role="region"
            aria-label="移动端导航"
          >
            {navigation.map(category => (
              <details key={category.id} className="sh-mobile-group">
                <summary>
                  <span>{category.label}</span>
                  <CaretDown size={15} aria-hidden="true" />
                </summary>
                <div className="sh-mobile-items">
                  {category.groups.flatMap(group =>
                    group.items.map(item => (
                      <button
                        key={`${category.id}-${group.title}-${item.title}`}
                        type="button"
                        onClick={() => handleNavTarget(item.target)}
                      >
                        {item.title}
                      </button>
                    ))
                  )}
                </div>
              </details>
            ))}

            <div className="sh-mobile-drawer-ctas">
              <button
                type="button"
                className="sh-btn-ghost"
                style={{
                  justifyContent: 'center',
                  border: isLight
                    ? '1px solid #d4d4d8'
                    : '1px solid rgba(255, 255, 255, 0.22)',
                }}
                onClick={() => handleNavTarget({ type: 'finance' })}
              >
                供应链金融（提前回款）
              </button>
              <button
                type="button"
                className="sh-btn-ghost"
                style={{
                  justifyContent: 'center',
                  border: isLight
                    ? '1px solid #d4d4d8'
                    : '1px solid rgba(255, 255, 255, 0.22)',
                }}
                onClick={() => handleNavTarget({ type: 'library' })}
              >
                卖家知识库
              </button>
              <button
                type="button"
                className="sh-btn-pill-primary"
                onClick={handleOpenOnboarding}
              >
                <span>立即入驻</span>
                <ArrowUpRight size={15} weight="bold" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : null}
      </header>
    </>
  );
}
