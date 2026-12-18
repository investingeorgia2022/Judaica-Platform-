import { useEffect } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  CheckCircle2,
  Info,
  ShieldAlert,
  X,
} from 'lucide-react';
import type { TranslationDict } from '../i18n/translations';
import type { ActiveTab, AppNotification } from '../types';

interface NotificationCenterDrawerProps {
  t: TranslationDict;
  open: boolean;
  notifications: AppNotification[];
  onClose: () => void;
  onSelectTab: (tab: ActiveTab) => void;
}

export function NotificationCenterDrawer({
  t,
  open,
  notifications,
  onClose,
  onSelectTab,
}: NotificationCenterDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const getBadgeStyle = (sev: AppNotification['severity']) => {
    switch (sev) {
      case 'urgent':
        return {
          wrap: 'border-rose-200 bg-rose-50/90',
          icon: <ShieldAlert className="h-4 w-4 text-rose-700 shrink-0" />,
          pill: 'bg-rose-200 text-rose-950',
        };
      case 'warning':
        return {
          wrap: 'border-amber-200 bg-amber-50/90',
          icon: <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0" />,
          pill: 'bg-amber-200 text-amber-950',
        };
      case 'success':
        return {
          wrap: 'border-emerald-200 bg-emerald-50/90',
          icon: <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />,
          pill: 'bg-emerald-200 text-emerald-950',
        };
      default:
        return {
          wrap: 'border-indigo-200 bg-indigo-50/90',
          icon: <Info className="h-4 w-4 text-indigo-700 shrink-0" />,
          pill: 'bg-indigo-200 text-indigo-950',
        };
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-xs"
      onClick={onClose}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={t.notifDrawerTitle}
        className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-indigo-600" />
            <h2 className="font-display text-lg font-bold text-slate-950">
              {t.notifDrawerTitle}
            </h2>
            <span className="rounded-md bg-slate-950 px-2 py-0.5 text-xs font-bold text-amber-400 tabular-nums">
              {notifications.length}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            aria-label={t.close}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          {notifications.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500">
              {t.notifEmptyLabel}
            </div>
          ) : (
            notifications.map((ntf) => {
              const style = getBadgeStyle(ntf.severity);
              return (
                <button
                  key={ntf.id}
                  type="button"
                  onClick={() => {
                    onSelectTab(ntf.targetTab);
                    onClose();
                  }}
                  className={`flex w-full flex-col gap-1.5 rounded-2xl border p-3.5 text-start transition-transform hover:-translate-y-0.5 ${style.wrap}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {style.icon}
                      <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${style.pill}`}>
                        {ntf.sourceModule}
                      </span>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-slate-500 rtl:rotate-180" />
                  </div>
                  <div className="text-xs font-bold text-slate-950">{ntf.title}</div>
                  <p className="text-[11px] text-slate-700">{ntf.detail}</p>
                </button>
              );
            })
          )}
        </div>
      </aside>
    </div>
  );
}
