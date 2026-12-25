import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useHomepageConfig } from './homepage-default-config.js';
import { useKnowledgeNavigation } from './useKnowledgeNavigation.js';
import { MonochromeBrandLogo } from './components/MonochromeBrandLogo.jsx';
import { MorphingHeader } from './components/MorphingHeader.jsx';
import { OnboardingModal } from './components/OnboardingModal.jsx';
import { FinancePrecheckModal } from './components/FinancePrecheckModal.jsx';
import { Screen1Hero } from './sections/Screen1Hero.jsx';
import { Screen2NarrativeTabs } from './sections/Screen2NarrativeTabs.jsx';
import { Screen3BentoMockups } from './sections/Screen3BentoMockups.jsx';
import { Screen4FulfillmentGlobe } from './sections/Screen4FulfillmentGlobe.jsx';
import { Screen5SupplyChainFinance } from './sections/Screen5SupplyChainFinance.jsx';
import { EditorialFooter, Screen5QuickStart } from './sections/Screen5QuickStart.jsx';

gsap.registerPlugin(useGSAP, ScrollTrigger);

const KnowledgePages = lazy(() => import('./KnowledgePages.jsx').then(m => ({ default: m.KnowledgePages })));
const KnowledgeSearch = lazy(() => import('./KnowledgeSearch.jsx').then(m => ({ default: m.KnowledgeSearch })));
const SupplyChainFinancePage = lazy(() =>
  import('./pages/SupplyChainFinancePage.jsx').then(m => ({ default: m.SupplyChainFinancePage }))
);

export function StudioHome() {
  const homeRef = useRef(null);
  const config = useHomepageConfig();
  const { route, navigate } = useKnowledgeNavigation();
  const [navExpanded, setNavExpanded] = useState(false);
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [financeModalOpen, setFinanceModalOpen] = useState(false);
  const [financeModalAmount, setFinanceModalAmount] = useState(
    config.screen5Finance?.calculator?.defaultPendingRmb || 1000000,
  );
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const isHome = route.type === 'home';
  const isFinancePage = route.type === 'finance';

  useEffect(() => {
    if (isHome) {
      document.title = `${config.global?.platformName || 'Yandex Market'} · ${config.global?.subBrand || '跨境卖家门户与知识中心'}`;
    }
  }, [isHome, config.global]);

  // Subtle Shopify-style Overlapping Sheet recede parallax (strictly transform + opacity)
  useGSAP(() => {
    if (!isHome || !homeRef.current) return;
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const root = homeRef.current;
      const sections = [...root.querySelectorAll(':scope > section')];
      sections.forEach((currentSection, index) => {
        const nextSection = sections[index + 1];
        if (!nextSection) return;
        const innerStage = currentSection.querySelector('.sh-hero-inner, .sh-sheet-stage');
        if (!innerStage) return;

        gsap.to(innerStage, {
          scale: 0.968,
          opacity: 0.56,
          yPercent: -3,
          ease: 'none',
          scrollTrigger: {
            trigger: nextSection,
            start: 'top bottom',
            end: 'top 18%',
            scrub: 0.55,
            invalidateOnRefresh: true,
          },
        });
      });

      const refresh = () => ScrollTrigger.refresh();
      document.fonts?.addEventListener?.('loadingdone', refresh);
      return () => {
        document.fonts?.removeEventListener?.('loadingdone', refresh);
      };
    }, homeRef);

    return () => mm.revert();
  }, { scope: homeRef, dependencies: [isHome, config], revertOnUpdate: true });

  const handleNavigate = target => {
    setSearchOpen(false);
    setOnboardingOpen(false);
    setFinanceModalOpen(false);
    navigate(target);
  };

  const handleOpenSearch = (initialTerm = '') => {
    setSearchQuery(initialTerm);
    setSearchOpen(true);
  };

  const handleOpenFinanceModal = (amount) => {
    if (typeof amount === 'number' && !Number.isNaN(amount)) {
      setFinanceModalAmount(amount);
    }
    setOnboardingOpen(false);
    setFinanceModalOpen(true);
  };

  return (
    <div
      className={`sh-root${isHome ? '' : ' is-kb-route'}`}
      data-brand-theme="youngcon"
    >
      <a className="skip-link" href={isHome ? '#home' : '#knowledge-reading'}>
        {isHome ? '跳到主内容' : '跳到正文'}
      </a>

      <MorphingHeader
        globalConfig={config.global}
        isLight={!isHome}
        onNavigate={handleNavigate}
        onOpenOnboarding={() => setOnboardingOpen(true)}
        onExpandedChange={setNavExpanded}
      />

      <div className="sh-page-shell" inert={navExpanded ? true : undefined}>
        {isHome ? (
          <main ref={homeRef} className="sh-home-main">
            {config.screen1Hero?.enabled !== false && (
              <Screen1Hero
                data={config.screen1Hero}
                globalConfig={config.global}
                active={isHome && !navExpanded && !onboardingOpen && !financeModalOpen}
                onOpenOnboarding={() => setOnboardingOpen(true)}
                onNavigate={handleNavigate}
              />
            )}

            {config.screen2Tabs?.enabled !== false && (
              <Screen2NarrativeTabs
                data={config.screen2Tabs}
                globalConfig={config.global}
                onNavigate={handleNavigate}
              />
            )}

            {config.screen3Bento?.enabled !== false && (
              <Screen3BentoMockups
                data={config.screen3Bento}
                onNavigate={handleNavigate}
              />
            )}

            {config.screen4Fulfillment?.enabled !== false && (
              <Screen4FulfillmentGlobe
                data={config.screen4Fulfillment}
                onNavigate={handleNavigate}
              />
            )}

            {config.screen5Finance?.enabled !== false && (
              <Screen5SupplyChainFinance
                data={config.screen5Finance}
                onNavigate={handleNavigate}
                onOpenFinanceModal={handleOpenFinanceModal}
              />
            )}

            {config.screen5QuickStart?.enabled !== false && (
              <Screen5QuickStart
                data={config.screen5QuickStart}
                globalConfig={config.global}
                onNavigate={handleNavigate}
                onOpenOnboarding={() => setOnboardingOpen(true)}
              />
            )}
          </main>
        ) : isFinancePage ? (
          <Suspense fallback={<main className="kb-loading" role="status">正在加载供应链金融专题…</main>}>
            <SupplyChainFinancePage
              data={config.screen5Finance}
              globalConfig={config.global}
              onNavigate={handleNavigate}
              onOpenFinanceModal={handleOpenFinanceModal}
            />
          </Suspense>
        ) : (
          <Suspense fallback={<main className="kb-loading" role="status">正在加载卖家知识库…</main>}>
            <KnowledgePages
              route={route}
              onNavigate={handleNavigate}
              onSearch={() => handleOpenSearch()}
            />
          </Suspense>
        )}

        <EditorialFooter
          isLight={!isHome}
          globalConfig={config.global}
          logoSlot={<MonochromeBrandLogo variant={isHome ? 'on-dark' : 'on-light'} />}
          onNavigate={handleNavigate}
          onOpenOnboarding={() => setOnboardingOpen(true)}
        />
      </div>

      <OnboardingModal
        open={onboardingOpen}
        onClose={() => setOnboardingOpen(false)}
        globalConfig={config.global}
        onNavigate={handleNavigate}
      />

      <FinancePrecheckModal
        open={financeModalOpen}
        initialPendingRmb={financeModalAmount}
        financeData={config.screen5Finance}
        globalConfig={config.global}
        onClose={() => setFinanceModalOpen(false)}
        onNavigate={handleNavigate}
      />

      {!isHome && !isFinancePage && searchOpen && (
        <Suspense fallback={<span className="kb-loading-search" role="status">正在打开知识库搜索…</span>}>
          <KnowledgeSearch
            query={searchQuery}
            setQuery={setSearchQuery}
            onClose={() => setSearchOpen(false)}
            onNavigate={handleNavigate}
          />
        </Suspense>
      )}
    </div>
  );
}
