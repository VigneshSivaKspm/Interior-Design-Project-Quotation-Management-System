import React, { useEffect, useState } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'sonner';
import { ensureDemoDataSeeded } from '@/database/seed/seedDemoData';
import { useAppStore } from '@/stores/useAppStore';
import { BRANDING } from '@/config/branding';
import { AppLayout } from '@/components/layout/AppLayout';
import { AppRouter } from '@/app/router';

export const App: React.FC = () => {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const setDbReady = useAppStore((s) => s.setDbReady);

  useEffect(() => {
    let active = true;
    ensureDemoDataSeeded()
      .then(() => {
        if (!active) return;
        setDbReady(true);
        setReady(true);
      })
      .catch((err) => {
        if (!active) return;
        console.error('Database initialization failed:', err);
        setError(String(err?.message || err));
      });
    return () => {
      active = false;
    };
  }, [setDbReady]);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-bg p-6">
        <div className="max-w-md bg-brand-surface border border-brand-border rounded-2xl p-6 text-center space-y-3 shadow-card">
          <img src={BRANDING.officialLogoUrl} alt="Legendary One" className="w-12 h-12 mx-auto object-contain" />
          <h1 className="text-lg font-bold font-heading text-brand-danger">Local Storage Error</h1>
          <p className="text-xs text-brand-muted">{error}</p>
          <p className="text-xs text-brand-muted">Please ensure browser IndexedDB storage is enabled and not in restricted private mode.</p>
        </div>
      </div>
    );
  }

  if (!ready) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-brand-bg gap-4 p-6">
        <img
          src={BRANDING.officialLogoUrl}
          alt="Legendary One"
          className="w-16 h-16 object-contain animate-pulse"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = BRANDING.remoteLogoUrl;
          }}
        />
        <div className="text-center">
          <h1 className="font-serif text-2xl font-semibold text-brand-text">{BRANDING.shortName}</h1>
          <p className="text-xs text-brand-muted mt-1">Preparing local studio workspace…</p>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <AppLayout>
        <AppRouter />
      </AppLayout>
      <Toaster position="bottom-right" richColors />
    </BrowserRouter>
  );
};

export default App;
