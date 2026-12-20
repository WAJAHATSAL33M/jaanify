import { Capacitor } from '@capacitor/core';
import { App as CapacitorApp } from '@capacitor/app';
import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';
import { initializeNativeNotifications } from './notifications/nativeNotifications';

if (
  typeof window !== 'undefined' &&
  'serviceWorker' in navigator &&
  !Capacitor.isNativePlatform()
) {
  registerSW({immediate: true});
}

createRoot(document.getElementById('root')!).render(<App />);

if (Capacitor.getPlatform() === 'android') {
  const openAppLink = (rawUrl: string) => {
    let url: URL;
    try {
      url = new URL(rawUrl);
    } catch {
      return;
    }
    if (url.protocol !== 'https:' || url.hostname !== 'untitled-2856.ai.studio') return;
    window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  void (async () => {
    await CapacitorApp.addListener('appUrlOpen', ({ url }) => openAppLink(url));
    const launch = await CapacitorApp.getLaunchUrl();
    if (launch?.url) openAppLink(launch.url);
  })().catch((error: unknown) => {
    console.error('Could not initialize Jaanify App Links.', error);
  });

  void initializeNativeNotifications().catch((error: unknown) => {
    console.error('Could not initialize Jaanify Android notifications.', error);
  });
}
