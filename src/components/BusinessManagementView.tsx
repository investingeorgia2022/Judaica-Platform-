import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Briefcase,
  CheckCircle2,
  Download,
  HeartHandshake,
  Plus,
  Sliders,
  TrendingUp,
  X,
} from 'lucide-react';
import type {
  ActiveTab,
  BusinessChannel,
  BusinessRole,
  BusinessTransaction,
  Currency,
  CustomRoleSchema,
  EscrowDeal,
  Language,
  MarketItem,
  MediaAsset,
  ResellerInventoryLot,
  StoreCoupon,
  TorahCampaign,
} from '../types';
import type { TranslationDict } from '../i18n/translations';
import {
  computeCombinedNetProfitAllRoles,
  computeResellerAnalytics,
  computeRolePnlSummary,
  computeStoreMerchandisingInsights,
  exportMonthlyReport,
} from '../services/businessAnalyticsService';
import { getActiveFieldsForRole, resolveTrilingualLabel } from '../services/schemaBuilderService';
import { formatMoneyFromUSD } from '../utils/currency';
import { exportRowsToCsv } from '../utils/csvExport';
import { DynamicFieldRenderer } from './DynamicFieldRenderer';

interface BusinessManagementViewProps {
  t: TranslationDict;
  language: Language;
  currency: Currency;
  deals: EscrowDeal[];
  items: MarketItem[];
  coupons: StoreCoupon[];
  torahCampaigns: TorahCampaign[];
  platformFeePercent: number;
  manualTransactions: BusinessTransaction[];
  resellerLots: ResellerInventoryLot[];
  schemasByRole: Record<BusinessRole, CustomRoleSchema>;
  mediaAssets: MediaAsset[];
  onAddBusinessTransaction: (tx: BusinessTransaction) => void;
  onAddResellerLot: (lot: ResellerInventoryLot) => void;
  onMarkLotSold: (lotId: string, soldPriceUSD: number) => void;
  onOpenSchemaBuilder: (role: BusinessRole) => void;
  onNavigateTab: (tab: ActiveTab) => void;
  onNotify: (msg: string, variant?: 'success' | 'info' | 'warning' | 'error') => void;
}

export function BusinessManagementView({
  t,
  language,
  currency,
  deals,
  items,
  coupons,
  torahCampaigns,
  platformFeePercent,
  manualTransactions,
  resellerLots,
  schemasByRole,
  onAddBusinessTransaction,
  onAddResellerLot,
  onMarkLotSold,
  onOpenSchemaBuilder,
  onNavigateTab,
  onNotify,
}: BusinessManagementViewProps) {
  const [role, setRole] = useState<BusinessRole>('store');
  const [offlineModalOpen, setOfflineModalOpen] = useState(false);
  const [lotFormOpen, setLotFormOpen] = useState(false);

  useEffect(() => {
    if (!offlineModalOpen && !lotFormOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOfflineModalOpen(false);
        setLotFormOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [offlineModalOpen, lotFormOpen]);

  // Offline sale/expense form
  const [txKind, setTxKind] = useState<BusinessTransaction['kind']>('sale');
  const [txTitle, setTxTitle] = useState('');
  const [txChannel, setTxChannel] = useState<BusinessChannel>('direct_offline');
  const [txGross, setTxGross] = useState<number>(450);
  const [txCost, setTxCost] = useState<number>(220);
  const [txFee, setTxFee] = useState<number>(0);
  const [txUnits, setTxUnits] = useState<number>(4);
  const [txTurnaround, setTxTurnaround] = useState<number>(10);
  const [txNotes, setTxNotes] = useState('');

  // New Reseller Lot form
  const [lotTitle, setLotTitle] = useState('');
  const [lotCategory, setLotCategory] = useState('Silverware / Judaica');
  const [lotOwnership, setLotOwnership] = useState<'owned' | 'consignment'>('owned');
  const [lotBuyCost, setLotBuyCost] = useState<number>(350);
  const [lotRestCost, setLotRestCost] = useState<number>(45);
  const [lotListPrice, setLotListPrice] = useState<number>(640);

  // Optional custom field values when logging an entry
  const [customDraftVals, setCustomDraftVals] = useState<Record<string, unknown>>({});

  const pnl = computeRolePnlSummary({
    role,
    manualTransactions,
    deals,
    items,
    torahCampaigns,
    platformFeePercent,
  });

  const combinedAllRoles = computeCombinedNetProfitAllRoles({
    manualTransactions,
    deals,
    items,
    torahCampaigns,
    platformFeePercent,
  });

  const storeInsights = computeStoreMerchandisingInsights(items, coupons, pnl.transactions);
  const resellerStats = computeResellerAnalytics(resellerLots);
  const activeRoleFields = getActiveFieldsForRole(schemasByRole[role], undefined);
  const customTableCols = activeRoleFields.filter((f) => f.showAsTableColumn);

  function handleExportCsv() {
    const meta = exportMonthlyReport(pnl);
    exportRowsToCsv(
      `kedushavault-erp-${role}-${meta.generatedAt.slice(0, 10)}.csv`,
      ['Date', 'Kind', 'Title', 'Channel', 'Gross USD', 'Direct Cost USD', 'Fees/Disc USD', 'Net Profit USD', 'Notes'],
      pnl.transactions.map((tx) => [
        tx.dateISO,
        tx.kind,
        tx.title,
        tx.channel,
        tx.grossUSD,
        tx.directCostUSD,
        tx.feeOrDiscountUSD,
        tx.netProfitUSD,
        tx.notes || '',
      ])
    );
    onNotify(`${t.erpExportPnlCsvBtn} (${meta.rowsCount} rows)`, 'success');
  }

  function handleSubmitOfflineTx(e: React.FormEvent) {
    e.preventDefault();
    if (!txTitle.trim()) return;
    const gross = txKind === 'expense' ? 0 : Math.max(0, Number(txGross) || 0);
    const cost = Math.max(0, Number(txCost) || 0);
    const fee = Math.max(0, Number(txFee) || 0);
    const net = gross - cost - fee;

    onAddBusinessTransaction({
      id: `erp-man-${Date.now()}`,
      role,
      kind: txKind,
      title: txTitle.trim(),
      department: 'stam',
      channel: txChannel,
      grossUSD: gross,
      directCostUSD: cost,
      feeOrDiscountUSD: fee,
      netProfitUSD: net,
      soferOutputUnits: role === 'sofer' ? txUnits : undefined,
      turnaroundDays: role === 'sofer' ? txTurnaround : undefined,
      dateISO: new Date().toISOString().slice(0, 10),
      notes: txNotes.trim() || undefined,
    });

    setTxTitle('');
    setTxNotes('');
    setCustomDraftVals({});
    setOfflineModalOpen(false);
    onNotify(t.toastSaved, 'success');
  }

  function handleSubmitNewLot(e: React.FormEvent) {
    e.preventDefault();
    if (!lotTitle.trim()) return;
    onAddResellerLot({
      id: `lot-${Date.now()}`,
      title: lotTitle.trim(),
      category: lotCategory.trim() || 'Judaica',
      ownershipType: lotOwnership,
      acquisitionCostUSD: Math.max(0, Number(lotBuyCost) || 0),
      restorationCheckCostUSD: Math.max(0, Number(lotRestCost) || 0),
      listedPriceUSD: Math.max(10, Number(lotListPrice) || 10),
      acquiredDateISO: new Date().toISOString().slice(0, 10),
      status: 'active_stock',
    });
    setLotTitle('');
    setLotFormOpen(false);
    onNotify(t.toastSaved, 'success');
  }

  // SVG Chart computations
  const maxTrend = Math.max(100, ...pnl.trendPoints.map((p) => p.revenueUSD));
  const chartW = 540;
  const chartH = 150;
  const revPolyline = pnl.trendPoints
    .map((pt, i) => {
      const x = 24 + (i * (chartW - 48)) / Math.max(1, pnl.trendPoints.length - 1);
      const y = chartH - 18 - (pt.revenueUSD / maxTrend) * (chartH - 36);
      return `${x},${y}`;
    })
    .join(' ');
  const netPolyline = pnl.trendPoints
    .map((pt, i) => {
      const x = 24 + (i * (chartW - 48)) / Math.max(1, pnl.trendPoints.length - 1);
      const y = chartH - 18 - (Math.max(0, pt.netUSD) / maxTrend) * (chartH - 36);
      return `${x},${y}`;
    })
    .join(' ');

  const soferTotalUnits = pnl.transactions.reduce((a, b) => a + (b.soferOutputUnits || 0), 0);
  const soferTurnarounds = pnl.transactions.filter((x) => typeof x.turnaroundDays === 'number');
  const soferAvgTurnaround =
    soferTurnarounds.length > 0
      ? Math.round(
          soferTurnarounds.reduce((a, b) => a + (b.turnaroundDays || 0), 0) / soferTurnarounds.length
        )
      : 18;

  const channelLabelMap: Record<BusinessChannel, string> = {
    marketplace: 'STaM & Judaica Market',
    storefront: 'Public Storefront / Torah',
    direct_offline: 'Direct / Offline',
    ai_bot: 'AI Bot Promo',
  };

  return (
    <section className="space-y-6">
      {/* Mobile Hub Switcher */}
      <div className="flex items-center gap-1 overflow-x-auto rounded-xl bg-slate-200/70 p-1 md:hidden no-scrollbar">
        {(
          [
            ['dashboard', t.hubBuyerTab],
            ['store', t.hubStoreTab],
            ['business', t.hubBusinessTab],
            ['maaser', t.hubMaaserTab],
            ['bot', t.hubBotTab],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => onNavigateTab(id)}
            className={`whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
              id === 'business' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Header & Role Switcher */}
      <div className="rounded-3xl bg-slate-950 p-6 text-white sm:p-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-amber-300">
              <Briefcase className="h-4 w-4" />
              <span>Module O · {t.simulatedDataNotice}</span>
            </div>
            <h1 className="font-display text-2xl font-bold sm:text-3xl">{t.erpTitle}</h1>
            <p className="text-sm text-slate-300 max-w-2xl">{t.erpSubtitle}</p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onOpenSchemaBuilder(role)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/40 bg-amber-400/15 px-3.5 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-400/25"
            >
              <Sliders className="h-3.5 w-3.5" />
              <span>{t.schemaBuilderBtn}</span>
            </button>
            <button
              type="button"
              onClick={() => setOfflineModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{t.erpLogOfflineBtn}</span>
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/10"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{t.erpExportPnlCsvBtn}</span>
            </button>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
          <div className="inline-flex rounded-xl bg-white/10 p-1">
            {(
              [
                ['sofer', t.erpRoleSofer],
                ['store', t.erpRoleStore],
                ['reseller', t.erpRoleReseller],
              ] as const
            ).map(([r, label]) => (
              <button
                key={r}
                type="button"
                onClick={() => setRole(r)}
                className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
                  role === r ? 'bg-amber-400 text-slate-950' : 'text-slate-200 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab('maaser')}
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-3.5 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25"
          >
            <HeartHandshake className="h-3.5 w-3.5" />
            <span>
              {t.navMaaser} Basis ({formatMoneyFromUSD(combinedAllRoles.totalNetProfitUSD, currency)})
            </span>
          </button>
        </div>
      </div>

      {/* 4-Card P&L KPIs */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">{t.erpGrossRevenue}</p>
          <p className="mt-1 text-xl font-bold text-slate-950 tabular-nums" dir="ltr">
            {formatMoneyFromUSD(pnl.grossRevenueUSD, currency)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">{t.erpDirectCosts}</p>
          <p className="mt-1 text-xl font-bold text-rose-700 tabular-nums" dir="ltr">
            −{formatMoneyFromUSD(pnl.directCostsUSD, currency)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">{t.erpFeesDiscounts}</p>
          <p className="mt-1 text-xl font-bold text-amber-700 tabular-nums" dir="ltr">
            −{formatMoneyFromUSD(pnl.feesDiscountsUSD, currency)}
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-emerald-900">{t.erpNetProfit}</p>
            <span className="text-xs font-bold text-emerald-700 tabular-nums" dir="ltr">
              {pnl.marginPercent}%
            </span>
          </div>
          <p className="mt-1 text-xl font-bold text-emerald-950 tabular-nums" dir="ltr">
            {formatMoneyFromUSD(pnl.realizedNetProfitUSD, currency)}
          </p>
        </div>
      </div>

      {/* Inline SVG Revenue/Margin Trend + Channel Attribution */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-3xl border border-slate-200 bg-white p-5 space-y-3 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-950">
              <TrendingUp className="h-4 w-4 text-indigo-600" />
              <span>Revenue vs Net Profit Trend (Demo + Live)</span>
            </h2>
            <div className="flex items-center gap-4 text-[11px]">
              <span className="flex items-center gap-1.5 text-indigo-700">
                <span className="h-2 w-2 rounded-full bg-indigo-600" /> Gross
              </span>
              <span className="flex items-center gap-1.5 text-emerald-700">
                <span className="h-2 w-2 rounded-full bg-emerald-500" /> Net
              </span>
            </div>
          </div>

          <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full h-40 overflow-visible">
            <line x1="20" y1={chartH - 18} x2={chartW - 20} y2={chartH - 18} stroke="#e2e8f0" />
            <polyline
              fill="none"
              stroke="#4f46e5"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={revPolyline}
            />
            <polyline
              fill="none"
              stroke="#10b981"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={netPolyline}
            />
            {pnl.trendPoints.map((pt, i) => {
              const x = 24 + (i * (chartW - 48)) / Math.max(1, pnl.trendPoints.length - 1);
              return (
                <text
                  key={pt.label}
                  x={x}
                  y={chartH - 3}
                  textAnchor="middle"
                  fill="#64748b"
                  fontSize="10"
                >
                  {pt.label}
                </text>
              );
            })}
          </svg>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-5 space-y-4 lg:col-span-5">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-950">
            <BarChart3 className="h-4 w-4 text-amber-600" />
            <span>{t.erpChannelAttribution}</span>
          </h2>
          <div className="space-y-3">
            {pnl.channelBreakdown.map((ch) => (
              <div key={ch.channel} className="space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-slate-700">{channelLabelMap[ch.channel]}</span>
                  <span className="font-semibold text-slate-950 tabular-nums" dir="ltr">
                    {formatMoneyFromUSD(ch.revenueUSD, currency)} ({ch.percent}%)
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-indigo-600"
                    style={{ width: `${Math.max(2, ch.percent)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Role-Specific Operational Panels */}
      {role === 'sofer' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-xs text-slate-500">{t.erpSoferOutputLabel}</p>
            <p className="mt-1 text-2xl font-bold text-slate-950 tabular-nums" dir="ltr">
              {soferTotalUnits}
            </p>
            <p className="mt-1 text-[11px] text-slate-500">Scrolls / columns logged this cycle</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-xs text-slate-500">Avg. Commission Turnaround</p>
            <p className="mt-1 text-2xl font-bold text-indigo-700 tabular-nums" dir="ltr">
              {soferAvgTurnaround} days
            </p>
            <p className="mt-1 text-[11px] text-slate-500">From klaf prep through Magiah pass</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-xs text-slate-500">Est. Hourly Scribal Margin</p>
            <p className="mt-1 text-2xl font-bold text-emerald-700 tabular-nums" dir="ltr">
              {formatMoneyFromUSD(
                Math.round(Math.max(0, pnl.realizedNetProfitUSD) / Math.max(1, soferTotalUnits * 3)),
                currency
              )}
              /hr
            </p>
            <p className="mt-1 text-[11px] text-slate-500">Net after klaf, ink & Magiah expenses</p>
          </div>
        </div>
      )}

      {role === 'store' && (
        <div className="space-y-4">
          {storeInsights.lowStockItems.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-950">
              <div className="flex items-center gap-2 font-semibold">
                <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
                <span>
                  {t.erpStoreLowStockAlert}:{' '}
                  {storeInsights.lowStockItems.map((i) => `${i.id} (${i.stockQty})`).join(', ')}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('store')}
                className="font-semibold text-indigo-700 hover:underline"
              >
                {t.navStoreDashboard} →
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-3xl border border-slate-200 bg-white p-5 space-y-3">
              <h3 className="text-sm font-semibold text-slate-950">Top SKU Margin Leaderboard</h3>
              <div className="space-y-2">
                {storeInsights.skuLeaderboard.map((sku) => (
                  <div
                    key={sku.id}
                    className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-2 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-900">{sku.title}</p>
                      <p className="text-[11px] text-slate-500">
                        {sku.id} · {sku.department.toUpperCase()}
                      </p>
                    </div>
                    <span className="font-bold text-emerald-700 tabular-nums shrink-0" dir="ltr">
                      +{formatMoneyFromUSD(sku.marginUSD, currency)} ({sku.marginPct}%)
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-5 space-y-3">
              <h3 className="text-sm font-semibold text-slate-950">{t.erpCouponRoiTitle}</h3>
              <div className="space-y-2">
                {storeInsights.couponRoi.map((cpn) => (
                  <div
                    key={cpn.code}
                    className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-2 text-xs"
                  >
                    <div>
                      <span className="font-mono-code font-bold text-indigo-700" dir="ltr">
                        {cpn.code}
                      </span>
                      <span className="ms-2 text-slate-500 tabular-nums">({cpn.uses} uses)</span>
                    </div>
                    <div className="text-end tabular-nums" dir="ltr">
                      <span className="font-semibold text-slate-950">
                        {formatMoneyFromUSD(cpn.revenueUSD, currency)}
                      </span>
                      <span className="ms-2 text-emerald-700 font-bold">{cpn.roiMultiple}x ROI</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {role === 'reseller' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs text-slate-500">{t.erpResellerCapitalTiedLabel}</p>
              <p className="mt-1 text-2xl font-bold text-slate-950 tabular-nums" dir="ltr">
                {formatMoneyFromUSD(resellerStats.capitalTiedUpUSD, currency)}
              </p>
              <p className="mt-1 text-[11px] text-slate-500">
                {resellerStats.activeCount} active lots in stock
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs text-slate-500">{t.erpResellerSpreadLabel}</p>
              <p className="mt-1 text-2xl font-bold text-emerald-700 tabular-nums" dir="ltr">
                {resellerStats.avgMarginPct}%
              </p>
              <p className="mt-1 text-[11px] text-slate-500">
                Net spread after restoration & Magiah check
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs text-slate-500">{t.erpResellerVelocityLabel}</p>
              <p className="mt-1 text-2xl font-bold text-indigo-700 tabular-nums" dir="ltr">
                {resellerStats.avgDaysToSell} days
              </p>
              <p className="mt-1 text-[11px] text-slate-500">
                Average sourcing-to-sale velocity ({resellerStats.soldCount} sold)
              </p>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-950">Sourced & Consignment Inventory Lots</h3>
              <button
                type="button"
                onClick={() => setLotFormOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-950 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{t.erpAddLotBtn}</span>
              </button>
            </div>

            {lotFormOpen && (
              <form
                onSubmit={handleSubmitNewLot}
                className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-6"
              >
                <input
                  type="text"
                  required
                  value={lotTitle}
                  onChange={(e) => setLotTitle(e.target.value)}
                  placeholder="Lot Title (e.g. 1930s Silver Kiddush Cup)"
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:col-span-2"
                />
                <input
                  type="text"
                  value={lotCategory}
                  onChange={(e) => setLotCategory(e.target.value)}
                  placeholder="Category"
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                />
                <select
                  value={lotOwnership}
                  onChange={(e) => setLotOwnership(e.target.value as 'owned' | 'consignment')}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                >
                  <option value="owned">Owned</option>
                  <option value="consignment">Consignment</option>
                </select>
                <input
                  type="number"
                  value={lotBuyCost}
                  onChange={(e) => setLotBuyCost(Number(e.target.value))}
                  placeholder="Buy Cost ($)"
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs tabular-nums"
                />
                <div className="flex gap-2">
                  <input
                    type="number"
                    value={lotListPrice}
                    onChange={(e) => setLotListPrice(Number(e.target.value))}
                    placeholder="List ($)"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs tabular-nums"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white shrink-0"
                  >
                    {t.save}
                  </button>
                </div>
              </form>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-start text-xs">
                <thead className="border-b border-slate-200 text-slate-500">
                  <tr>
                    <th className="py-2 pe-3 font-semibold">Item / Lot</th>
                    <th className="py-2 px-3 font-semibold">Ownership</th>
                    <th className="py-2 px-3 font-semibold">Buy + Rest. Cost</th>
                    <th className="py-2 px-3 font-semibold">List / Sold</th>
                    <th className="py-2 px-3 font-semibold">Spread</th>
                    <th className="py-2 ps-3 text-end font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {resellerLots.map((lot) => {
                    const totalCost = lot.acquisitionCostUSD + lot.restorationCheckCostUSD;
                    const saleRef = lot.soldPriceUSD ?? lot.listedPriceUSD;
                    const spread = saleRef - totalCost;
                    return (
                      <tr key={lot.id}>
                        <td className="py-2.5 pe-3">
                          <p className="font-semibold text-slate-900">{lot.title}</p>
                          <p className="text-[11px] text-slate-500">{lot.notes || lot.category}</p>
                        </td>
                        <td className="py-2.5 px-3 capitalize text-slate-700">{lot.ownershipType}</td>
                        <td className="py-2.5 px-3 tabular-nums" dir="ltr">
                          {formatMoneyFromUSD(totalCost, currency)}
                        </td>
                        <td className="py-2.5 px-3 tabular-nums" dir="ltr">
                          {formatMoneyFromUSD(saleRef, currency)}
                        </td>
                        <td
                          className={`py-2.5 px-3 font-bold tabular-nums ${
                            spread >= 0 ? 'text-emerald-700' : 'text-rose-700'
                          }`}
                          dir="ltr"
                        >
                          +{formatMoneyFromUSD(spread, currency)}
                        </td>
                        <td className="py-2.5 ps-3 text-end">
                          {lot.status === 'active_stock' ? (
                            <button
                              type="button"
                              onClick={() => onMarkLotSold(lot.id, lot.listedPriceUSD)}
                              className="rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 font-semibold text-indigo-700 hover:bg-indigo-100"
                            >
                              Mark Sold
                            </button>
                          ) : (
                            <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                              <CheckCircle2 className="h-3.5 w-3.5" /> Sold
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* P&L Transactions Ledger Table (Including Custom Schema Columns from Module P) */}
      <div className="rounded-3xl border border-slate-200 bg-white p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-950">
            P&L Ledger ({pnl.transactions.length})
          </h2>
          {customTableCols.length > 0 && (
            <span className="text-[11px] text-indigo-700">
              +{customTableCols.length} custom column(s) from Schema Builder
            </span>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead className="border-b border-slate-200 text-slate-500">
              <tr>
                <th className="py-2 pe-3 font-semibold">Date</th>
                <th className="py-2 px-3 font-semibold">Description</th>
                <th className="py-2 px-3 font-semibold">Channel</th>
                <th className="py-2 px-3 font-semibold">{t.erpGrossRevenue}</th>
                <th className="py-2 px-3 font-semibold">{t.erpDirectCosts}</th>
                <th className="py-2 px-3 font-semibold">{t.erpNetProfit}</th>
                {customTableCols.map((col) => (
                  <th key={col.id} className="py-2 px-3 font-semibold text-indigo-700">
                    {resolveTrilingualLabel(col.labels, language)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pnl.transactions.map((tx) => (
                <tr key={tx.id}>
                  <td className="font-mono-code py-2.5 pe-3 text-slate-500" dir="ltr">
                    {tx.dateISO}
                  </td>
                  <td className="py-2.5 px-3">
                    <p className="font-semibold text-slate-900">{tx.title}</p>
                    {tx.notes && <p className="text-[11px] text-slate-500">{tx.notes}</p>}
                  </td>
                  <td className="py-2.5 px-3 text-slate-600">{channelLabelMap[tx.channel]}</td>
                  <td className="py-2.5 px-3 tabular-nums" dir="ltr">
                    {formatMoneyFromUSD(tx.grossUSD, currency)}
                  </td>
                  <td className="py-2.5 px-3 text-rose-700 tabular-nums" dir="ltr">
                    {formatMoneyFromUSD(tx.directCostUSD, currency)}
                  </td>
                  <td
                    className={`py-2.5 px-3 font-bold tabular-nums ${
                      tx.netProfitUSD >= 0 ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                    dir="ltr"
                  >
                    {formatMoneyFromUSD(tx.netProfitUSD, currency)}
                  </td>
                  {customTableCols.map((col) => (
                    <td key={col.id} className="py-2.5 px-3 text-slate-500">
                      {col.placeholder || '—'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Offline Sale / Expense Logger Modal */}
      {offlineModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={() => setOfflineModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-semibold text-slate-950">{t.erpLogOfflineBtn}</h2>
              <button
                type="button"
                onClick={() => setOfflineModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitOfflineTx} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Type</label>
                  <select
                    value={txKind}
                    onChange={(e) => setTxKind(e.target.value as BusinessTransaction['kind'])}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  >
                    <option value="sale">Sale / Revenue</option>
                    <option value="commission">Scribe Commission</option>
                    <option value="expense">Business Expense</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Channel</label>
                  <select
                    value={txChannel}
                    onChange={(e) => setTxChannel(e.target.value as BusinessChannel)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  >
                    <option value="direct_offline">Direct / Offline</option>
                    <option value="marketplace">Marketplace</option>
                    <option value="storefront">Public Storefront</option>
                    <option value="ai_bot">AI Bot Promo</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">Title *</label>
                <input
                  type="text"
                  required
                  value={txTitle}
                  onChange={(e) => setTxTitle(e.target.value)}
                  placeholder="e.g. Custom Mezuzah Pair or Klaf Batch"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                {txKind !== 'expense' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">Gross (USD)</label>
                    <input
                      type="number"
                      min={0}
                      value={txGross}
                      onChange={(e) => setTxGross(Number(e.target.value))}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs tabular-nums"
                    />
                  </div>
                )}
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Cost (USD)</label>
                  <input
                    type="number"
                    min={0}
                    value={txCost}
                    onChange={(e) => setTxCost(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Fee (USD)</label>
                  <input
                    type="number"
                    min={0}
                    value={txFee}
                    onChange={(e) => setTxFee(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs tabular-nums"
                  />
                </div>
              </div>

              {role === 'sofer' && txKind !== 'expense' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      {t.erpSoferOutputLabel}
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={txUnits}
                      onChange={(e) => setTxUnits(Number(e.target.value))}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Turnaround (days)
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={txTurnaround}
                      onChange={(e) => setTxTurnaround(Number(e.target.value))}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs tabular-nums"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700">Notes</label>
                <input
                  type="text"
                  value={txNotes}
                  onChange={(e) => setTxNotes(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>

              {activeRoleFields.length > 0 && (
                <DynamicFieldRenderer
                  t={t}
                  language={language}
                  currency={currency}
                  fields={activeRoleFields}
                  values={customDraftVals}
                  mode="edit"
                  includePrivate={true}
                  onChange={(k, v) => setCustomDraftVals((prev) => ({ ...prev, [k]: v }))}
                />
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setOfflineModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  {t.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
