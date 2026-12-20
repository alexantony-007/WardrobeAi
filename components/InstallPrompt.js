'use client';
import { useEffect, useState } from 'react';

const DISMISS_KEY = 'pwa-install-dismissed';

export default function InstallPrompt() {
  const [deferred, setDeferred] = useState(null);
  const [mode, setMode] = useState(null); // 'native' | 'ios' | null
  const [showIosSteps, setShowIosSteps] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    if (standalone) return;
    try { if (localStorage.getItem(DISMISS_KEY) === '1') return; } catch {}

    const onPrompt = (e) => {
      e.preventDefault();
      setDeferred(e);
      setMode('native');
    };
    const onInstalled = () => {
      setDeferred(null);
      setMode(null);
    };

    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);

    // Detect iOS Safari (excludes Chrome/Firefox iOS wrappers where Add to Home Screen differs less, though still useful on CriOS).
    const ua = window.navigator.userAgent;
    const isIos = /iPad|iPhone|iPod/.test(ua) && !window.MSStream;
    const isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua);
    if (isIos && isSafari) setMode('ios');

    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  if (!mode) return null;

  function dismiss() {
    try { localStorage.setItem(DISMISS_KEY, '1'); } catch {}
    setDeferred(null);
    setMode(null);
  }

  async function install() {
    if (mode === 'ios') {
      setShowIosSteps((v) => !v);
      return;
    }
    if (!deferred) return;
    deferred.prompt();
    try { await deferred.userChoice; } catch {}
    setDeferred(null);
    setMode(null);
  }

  return (
    <aside className="install-card" aria-label="Install app">
      <div className="install-main">
        <img src="/icon-192.png" alt="" className="install-icon" width="40" height="40" />
        <div className="install-copy">
          <strong>Install Family Closet</strong>
          <span className="muted small">
            {mode === 'ios' ? 'Add to your Home Screen for full-screen access.' : 'Open full-screen right from your home screen.'}
          </span>
        </div>
        <button type="button" className="btn small install-btn" onClick={install}>
          {mode === 'ios' ? (showIosSteps ? 'Hide' : 'How') : 'Install'}
        </button>
        <button type="button" className="icon-close" onClick={dismiss} aria-label="Dismiss install prompt">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
      {mode === 'ios' && showIosSteps && (
        <p className="install-steps small muted">
          Tap the <strong>Share</strong> icon in Safari, then choose <strong>Add to Home Screen</strong>.
        </p>
      )}
    </aside>
  );
}
