import { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { isNativeApp } from '../utils/nativeNotifications';
import type { Translations } from '../utils/i18n';

interface PWAInstallSectionProps {
  t: Translations;
}

export function PWAInstallSection({ t }: PWAInstallSectionProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  if (isInstalled || isNativeApp()) {
    return null;
  }

  const steps = isIOS ? t.installIOSSteps : t.installAndroidSteps;

  return (
    <div
      data-testid="pwa-install-section"
      className="border-t border-slate-100 pt-6 dark:border-slate-800"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {t.installAppTitle}
          </h2>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            {t.installAppSubtitle}
          </p>
        </div>
        <Smartphone className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
      </div>

      <div className="mt-3">
        {isInstallable ? (
          <button
            type="button"
            data-testid="pwa-install-btn"
            onClick={() => {
              void install();
            }}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#13293D] px-4 text-sm font-semibold text-white hover:bg-[#0f2233] dark:bg-emerald-600 dark:hover:bg-emerald-500 cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>{t.installAppButton}</span>
          </button>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-700 dark:bg-slate-800/60">
            <ol className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
              {steps.map((step, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[11px] font-bold text-emerald-800 dark:bg-emerald-900/70 dark:text-emerald-300">
                    {idx + 1}
                  </span>
                  <span className="pt-0.5 leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}

export function PWAInstallTopBanner({ t }: { t: Translations }) {
  const { isInstallable, isInstalled, isOnline, install } = usePWAInstall();
  const [dismissed, setDismissed] = useState(false);

  return (
    <>
      {!isOnline && (
        <div className="mx-4 mt-2 flex items-center justify-center gap-2 rounded-xl bg-amber-500/95 px-3 py-1.5 text-xs font-semibold text-white shadow-sm">
          <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
          <span>{t.offlineBadge}</span>
        </div>
      )}

      {isInstallable && !isInstalled && !isNativeApp() && !dismissed && (
        <div className="mx-4 mt-2 flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-white/95 px-3.5 py-2.5 shadow-sm dark:border-emerald-800 dark:bg-slate-900">
          <button
            type="button"
            data-testid="pwa-banner-install-btn"
            onClick={() => {
              void install();
            }}
            className="flex min-w-0 flex-1 items-center gap-2.5 text-start cursor-pointer"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#13293D] text-white dark:bg-emerald-600">
              <Download className="h-4 w-4" />
            </span>
            <span className="truncate text-xs font-bold text-[#13293D] dark:text-slate-100">
              {t.installAppButton}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label={t.closeLabel}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </>
  );
}
