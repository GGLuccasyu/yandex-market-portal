import { useEffect, useState } from 'react';
import { withBase } from './site-path.js';
import fallbackConfig from '../public/config/homepage-screens.json';

export { fallbackConfig as defaultHomepageConfig };

export function isAnnouncementActive(announcement) {
  if (!announcement || !announcement.enabled || !announcement.message?.trim()) return false;
  if (!announcement.href) return false;
  if (announcement.expiresAt) {
    const expiry = Date.parse(announcement.expiresAt);
    if (!Number.isNaN(expiry) && Date.now() > expiry) return false;
  }
  return true;
}

// Supports zero-rebuild hot updates when public/config/homepage-screens.json is edited on static hosting.
export function useHomepageConfig() {
  const [config, setConfig] = useState(fallbackConfig);

  useEffect(() => {
    let cancelled = false;
    fetch(withBase('/config/homepage-screens.json'), { cache: 'no-cache' })
      .then(res => (res.ok ? res.json() : null))
      .then(data => {
        if (!cancelled && data && typeof data === 'object' && data.screen1Hero) {
          setConfig(prev => ({
            ...prev,
            ...data,
            global: { ...prev.global, ...(data.global || {}) },
          }));
        }
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  return config;
}
