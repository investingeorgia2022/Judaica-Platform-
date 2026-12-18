import { Bell, ShieldCheck, ShoppingBag, Info } from 'lucide-react';
import type { ActiveTab, Currency, Language } from '../types';
import type { TranslationDict } from '../i18n/translations';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  t: TranslationDict;
  language: Language;
  currency: Currency;
  activeTab: ActiveTab;
  cartCount: number;
  notificationCount: number;
  onChangeLanguage: (lang: Language) => void;
  onChangeCurrency: (curr: Currency) => void;
  onSelectTab: (tab: ActiveTab) => void;
  onOpenCart: () => void;
  onOpenNotifications: () => void;
  onOpenDemoInfo: () => void;
}

export function Header({
  t,
  language,
  currency,
  activeTab,
  cartCount,
  notificationCount,
  onChangeLanguage,
  onChangeCurrency,
  onSelectTab,
  onOpenCart,
  onOpenNotifications,
  onOpenDemoInfo,
}: HeaderProps) {
  const navItems: { id: ActiveTab; label: string }[] = [
    { id: 'marketplace', label: t.navMarketplace },
    { id: 'judaica', label: t.navJudaica },
    { id: 'auctions', label: t.navAuctions },
    { id: 'commission', label: t.navCommission },
    { id: 'lifecycle', label: t.navLifecycle },
    { id: 'trust', label: t.navTrust },
    { id: 'gabbai', label: t.navGabbai },
    { id: 'specialists', label: t.navSpecialists },
    { id: 'heirloom', label: t.navHeirloom },
    { id: 'compliance', label: t.navCompliance },
    { id: 'calendar', label: t.navCalendar },
    { id: 'campaigns', label: t.navTorahCampaigns },
    { id: 'appeals', label: t.navAppeals },
    { id: 'events', label: t.navEvents },
    { id: 'escrow', label: t.navEscrow },
    { id: 'registry', label: t.navRegistry },
    { id: 'dashboard', label: t.navBuyerHub },
    { id: 'store', label: t.navStoreDashboard },
    { id: 'business', label: t.navBusinessErp },
    { id: 'maaser', label: t.navMaaser },
    { id: 'bot', label: t.navMarketingBot },
  ];

  const mobileStripItems: { id: ActiveTab; label: string }[] = [
    { id: 'auctions', label: t.navAuctions },
    { id: 'commission', label: t.navCommission },
    { id: 'lifecycle', label: t.navLifecycle },
    { id: 'trust', label: t.navTrust },
    { id: 'gabbai', label: t.navGabbai },
    { id: 'specialists', label: t.navSpecialists },
    { id: 'heirloom', label: t.navHeirloom },
    { id: 'compliance', label: t.navCompliance },
    { id: 'campaigns', label: t.navTorahCampaigns },
    { id: 'appeals', label: t.navAppeals },
    { id: 'events', label: t.navEvents },
    { id: 'business', label: t.navBusinessErp },
    { id: 'maaser', label: t.navMaaser },
    { id: 'calendar', label: t.navCalendar },
    { id: 'store', label: t.navStoreDashboard },
    { id: 'bot', label: t.navMarketingBot },
  ];

  return (
    <header className="no-print sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Top Row */}
        <div className="flex h-14 items-center justify-between gap-2">
          {/* Brand */}
          <button
            type="button"
            onClick={() => onSelectTab('marketplace')}
            className="flex items-center gap-2 text-start whitespace-nowrap shrink-0"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-950 text-amber-400 shadow-sm">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <span className="font-display text-lg font-bold tracking-tight text-slate-950 sm:text-xl">
              {t.brandName}
            </span>
          </button>

          {/* Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <PWAInstallButton t={t} />

            {/* Notification Bell */}
            <button
              type="button"
              onClick={onOpenNotifications}
              className="relative inline-flex items-center justify-center rounded-xl border border-slate-200 bg-slate-50 p-2 text-slate-700 transition-colors hover:bg-slate-100"
              aria-label={t.notifBellLabel}
              title={t.notifBellLabel}
            >
              <Bell className="h-4 w-4 text-slate-700" />
              {notificationCount > 0 && (
                <span
                  className="absolute -end-1 -top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white tabular-nums"
                  dir="ltr"
                >
                  {notificationCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenDemoInfo}
              className="hidden items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 sm:inline-flex whitespace-nowrap"
              title={t.demoModeBadge}
            >
              <Info className="h-3.5 w-3.5 text-indigo-600" />
              <span>{t.demoModeBadge}</span>
            </button>

            <button
              type="button"
              onClick={onOpenDemoInfo}
              className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-2 text-slate-700 hover:bg-slate-100 sm:hidden"
              aria-label={t.demoModeBadge}
            >
              <Info className="h-4 w-4 text-indigo-600" />
            </button>

            {/* Currency selector */}
            <select
              aria-label="Currency"
              value={currency}
              onChange={(e) => onChangeCurrency(e.target.value as Currency)}
              className="rounded-xl border border-slate-200 bg-white px-2 py-1.5 text-xs font-semibold text-slate-800 focus:border-indigo-500 focus:outline-none tabular-nums"
            >
              <option value="USD">USD $</option>
              <option value="ILS">ILS ₪</option>
              <option value="GEL">GEL ₾</option>
            </select>

            {/* Language selector */}
            <select
              aria-label="Language"
              value={language}
              onChange={(e) => onChangeLanguage(e.target.value as Language)}
              className="rounded-xl border border-slate-200 bg-white px-2 py-1.5 text-xs font-semibold text-slate-800 focus:border-indigo-500 focus:outline-none"
            >
              <option value="ka">KA</option>
              <option value="en">EN</option>
              <option value="he">HE</option>
            </select>

            {/* Judaica Shopping Bag CTA */}
            <button
              type="button"
              onClick={onOpenCart}
              className="relative inline-flex items-center gap-1.5 rounded-xl bg-slate-950 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="h-4 w-4 text-amber-400" />
              <span className="hidden sm:inline">{t.bagButton}</span>
              <span
                className="inline-flex h-4 min-w-4 items-center justify-center rounded-md bg-amber-400 px-1 text-[11px] font-bold text-slate-950 tabular-nums"
                dir="ltr"
              >
                {cartCount}
              </span>
            </button>
          </div>
        </div>

        {/* Desktop Sub-Nav */}
        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-4 overflow-x-auto border-t border-slate-100 py-2.5 md:flex no-scrollbar"
        >
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative pb-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'text-indigo-700 font-semibold'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute inset-x-0 -bottom-2.5 h-0.5 rounded-full bg-indigo-600" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Mobile Quick Sub-Strip */}
        <nav
          aria-label="Mobile Modules Navigation"
          className="flex items-center gap-1.5 overflow-x-auto border-t border-slate-100 py-2 md:hidden no-scrollbar"
        >
          {mobileStripItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
