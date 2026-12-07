import { useEffect, useState } from 'react';

export const DEFAULT_SITE_SETTINGS = {
  logoUrl: '/assets/logos/logo-onered.png',
  facebookUrl: 'https://www.facebook.com/p/Oneredrd-100080066528660/',
  instagramUrl: 'https://www.instagram.com/oneredrd/',
  tiktokUrl: 'https://www.tiktok.com/@oneredrd1?_r=1&_t=ZS-93S2Y9lyMHk',
  youtubeUrl: '',
};

export default function useSiteSettings() {
  const [settings, setSettings] = useState(DEFAULT_SITE_SETTINGS);

  useEffect(() => {
    let active = true;
    fetch('/api/content/site-settings')
      .then(response => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then(result => {
        if (!result.settings || typeof result.settings !== 'object') {
          throw new Error('Respuesta inválida para la configuración del sitio.');
        }
        if (active) setSettings({ ...DEFAULT_SITE_SETTINGS, ...result.settings });
      })
      .catch(error => console.error('No se pudo cargar la configuración del sitio:', error));
    return () => {
      active = false;
    };
  }, []);

  return settings;
}
