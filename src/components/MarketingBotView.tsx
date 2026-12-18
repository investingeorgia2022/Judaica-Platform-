import { useEffect, useState } from 'react';
import { Bot, Code2, Copy, Send, Trash2 } from 'lucide-react';
import { SEED_HOLIDAYS } from '../data/seedData';
import type {
  ActiveTab,
  CharityAppeal,
  Currency,
  HolidayKey,
  Language,
  MarketItem,
  MarketingCampaign,
  ObservanceRegion,
  TorahCampaign,
  TorahEventProvider,
} from '../types';
import type { TranslationDict } from '../i18n/translations';
import {
  buildTelegramPayloadPreview,
  generateMarketingCopy,
} from '../services/marketingService';

interface MarketingBotViewProps {
  t: TranslationDict;
  currency: Currency;
  observanceRegion: ObservanceRegion;
  items: MarketItem[];
  torahCampaigns: TorahCampaign[];
  charityAppeals: CharityAppeal[];
  eventProviders: TorahEventProvider[];
  campaigns: MarketingCampaign[];
  presetItemId?: string | null;
  presetHolidayKey?: HolidayKey | null;
  presetTorahCampaignId?: string | null;
  onClearPresetItem?: () => void;
  onClearPresetHoliday?: () => void;
  onClearPresetTorahCampaign?: () => void;
  onSaveCampaign: (campaign: MarketingCampaign) => void;
  onDeleteCampaign: (id: string) => void;
  onNavigateTab: (tab: ActiveTab) => void;
  onNotify: (msg: string, variant?: 'success' | 'info' | 'warning' | 'error') => void;
}

export function MarketingBotView({
  t,
  currency,
  observanceRegion,
  items,
  torahCampaigns,
  charityAppeals,
  eventProviders,
  campaigns,
  presetItemId,
  presetHolidayKey,
  presetTorahCampaignId,
  onClearPresetItem,
  onClearPresetHoliday,
  onClearPresetTorahCampaign,
  onSaveCampaign,
  onDeleteCampaign,
  onNavigateTab,
  onNotify,
}: MarketingBotViewProps) {
  const stamItems = items.filter((i) => i.department === 'stam');
  const judaicaItems = items.filter((i) => i.department === 'judaica');

  const [sourceMode, setSourceMode] = useState<
    | 'stam_item'
    | 'judaica_item'
    | 'holiday_promo'
    | 'torah_campaign'
    | 'charity_appeal'
    | 'event_service'
    | 'custom'
  >('stam_item');
  const [selectedItemId, setSelectedItemId] = useState<string>(stamItems[0]?.id || items[0]?.id || '');
  const [selectedHolidayKey, setSelectedHolidayKey] = useState<HolidayKey>('purim');
  const [selectedTorahId, setSelectedTorahId] = useState<string>(torahCampaigns[0]?.id || '');
  const [selectedAppealId, setSelectedAppealId] = useState<string>(charityAppeals[0]?.id || '');
  const [selectedProviderId, setSelectedProviderId] = useState<string>(eventProviders[0]?.id || '');
  const [channel, setChannel] = useState<MarketingCampaign['channel']>('telegram');
  const [outputLang, setOutputLang] = useState<Language>('ka');
  const [tone, setTone] = useState<MarketingCampaign['tone']>('trust');
  const [includeCoupon, setIncludeCoupon] = useState(true);
  const [customPrompt, setCustomPrompt] = useState('');
  const [generatedText, setGeneratedText] = useState<string>(campaigns[0]?.generatedText || '');
  const [showJson, setShowJson] = useState(false);

  useEffect(() => {
    if (!presetItemId) return;
    const found = items.find((i) => i.id === presetItemId);
    if (found) {
      setSourceMode(found.department === 'stam' ? 'stam_item' : 'judaica_item');
      setSelectedItemId(found.id);
    }
    onClearPresetItem?.();
  }, [presetItemId, items, onClearPresetItem]);

  useEffect(() => {
    if (!presetHolidayKey) return;
    setSourceMode('holiday_promo');
    setSelectedHolidayKey(presetHolidayKey);
    onClearPresetHoliday?.();
  }, [presetHolidayKey, onClearPresetHoliday]);

  useEffect(() => {
    if (!presetTorahCampaignId) return;
    setSourceMode('torah_campaign');
    setSelectedTorahId(presetTorahCampaignId);
    onClearPresetTorahCampaign?.();
  }, [presetTorahCampaignId, onClearPresetTorahCampaign]);

  const activeList = sourceMode === 'stam_item' ? stamItems : judaicaItems;
  const selectedItem = items.find((i) => i.id === selectedItemId) || activeList[0];
  const selectedHoliday = SEED_HOLIDAYS.find((h) => h.key === selectedHolidayKey) ?? SEED_HOLIDAYS[0];
  const selectedTorah =
    torahCampaigns.find((c) => c.id === selectedTorahId) ?? torahCampaigns[0];
  const selectedAppeal =
    charityAppeals.find((a) => a.id === selectedAppealId) ?? charityAppeals[0];
  const selectedProvider =
    eventProviders.find((p) => p.id === selectedProviderId) ?? eventProviders[0];

  async function handleGenerate() {
    const holidayDisplayName = t.holidayNames[selectedHoliday.key] || selectedHoliday.key;
    const holidayFocus = t.holidayFocusDescriptions[selectedHoliday.key] || '';

    const res = await generateMarketingCopy({
      sourceType: sourceMode,
      item:
        sourceMode === 'stam_item' || sourceMode === 'judaica_item' ? selectedItem : undefined,
      holiday: sourceMode === 'holiday_promo' ? selectedHoliday : undefined,
      torahCampaign: sourceMode === 'torah_campaign' ? selectedTorah : undefined,
      charityAppeal: sourceMode === 'charity_appeal' ? selectedAppeal : undefined,
      eventProvider: sourceMode === 'event_service' ? selectedProvider : undefined,
      holidayDisplayName,
      holidayFocus,
      observanceRegion,
      customPrompt,
      channel,
      language: outputLang,
      tone,
      currency,
      includeCoupon,
      couponCode:
        sourceMode === 'holiday_promo'
          ? selectedHoliday.recommendedCouponCode || 'VAULT10'
          : 'VAULT10',
    });

    const promptInput =
      sourceMode === 'holiday_promo'
        ? `${holidayDisplayName} (${selectedHoliday.hebrewDateLabel})`
        : sourceMode === 'torah_campaign'
          ? selectedTorah?.title || 'Sefer Torah Campaign'
          : sourceMode === 'charity_appeal'
            ? (selectedAppeal?.privacyMasked && selectedAppeal?.maskedDisplayTitle
                ? selectedAppeal.maskedDisplayTitle
                : selectedAppeal?.title) || 'Community Appeal'
            : sourceMode === 'event_service'
              ? selectedProvider?.businessName || 'Event Service'
              : sourceMode === 'custom'
                ? customPrompt || 'Custom Announcement'
                : `${selectedItem?.title || ''} · ${selectedItem?.id || ''}`;

    setGeneratedText(res.text);
    onSaveCampaign({
      id: `mkt-${Date.now()}`,
      sourceType: sourceMode,
      itemId:
        sourceMode === 'stam_item' || sourceMode === 'judaica_item' ? selectedItem?.id : undefined,
      holidayKey: sourceMode === 'holiday_promo' ? selectedHoliday.key : undefined,
      campaignId:
        sourceMode === 'torah_campaign'
          ? selectedTorah?.id
          : sourceMode === 'charity_appeal'
            ? selectedAppeal?.id
            : sourceMode === 'event_service'
              ? selectedProvider?.id
              : undefined,
      channel,
      language: outputLang,
      tone,
      promptInput,
      generatedText: res.text,
      createdAt: new Date().toISOString(),
    });
  }

  function handleCopy(text: string) {
    navigator.clipboard?.writeText(text);
    onNotify(t.toastCopied, 'success');
  }

  const telegramPayload = buildTelegramPayloadPreview(
    generatedText,
    sourceMode === 'stam_item' || sourceMode === 'judaica_item' ? selectedItem?.id : undefined
  );

  return (
    <section className="space-y-6">
      {/* Mobile Hub Switcher */}
      <div className="flex items-center gap-1 overflow-x-auto rounded-xl bg-slate-200/70 p-1 md:hidden no-scrollbar">
        <button
          type="button"
          onClick={() => onNavigateTab('dashboard')}
          className="flex-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 whitespace-nowrap"
        >
          {t.hubBuyerTab}
        </button>
        <button
          type="button"
          onClick={() => onNavigateTab('store')}
          className="flex-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 whitespace-nowrap"
        >
          {t.hubStoreTab}
        </button>
        <button
          type="button"
          onClick={() => onNavigateTab('business')}
          className="flex-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 whitespace-nowrap"
        >
          {t.hubBusinessTab}
        </button>
        <button
          type="button"
          onClick={() => onNavigateTab('maaser')}
          className="flex-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 whitespace-nowrap"
        >
          {t.hubMaaserTab}
        </button>
        <button
          type="button"
          className="flex-1 rounded-lg bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-950 shadow-sm whitespace-nowrap"
        >
          {t.hubBotTab}
        </button>
      </div>

      {/* Header */}
      <div className="rounded-3xl bg-slate-950 p-6 text-white sm:p-8">
        <p className="text-xs font-semibold text-amber-300">{t.botApiNotice}</p>
        <h1 className="font-display mt-1 text-2xl font-bold sm:text-3xl">{t.botTitle}</h1>
        <p className="mt-1.5 text-sm text-slate-300">{t.botSubtitle}</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Controls */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 lg:col-span-5">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {t.botSourceModeLabel}
            </label>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {(
                [
                  ['stam_item', t.botSourceStam],
                  ['judaica_item', t.botSourceJudaica],
                  ['holiday_promo', t.botSourceHoliday],
                  ['torah_campaign', t.botSourceTorahCampaign],
                  ['charity_appeal', t.botSourceCharityAppeal],
                  ['event_service', t.botSourceEventService],
                  ['custom', t.botSourceCustom],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setSourceMode(id);
                    if (id === 'stam_item' && stamItems[0]) setSelectedItemId(stamItems[0].id);
                    if (id === 'judaica_item' && judaicaItems[0]) setSelectedItemId(judaicaItems[0].id);
                  }}
                  className={`rounded-xl border px-2.5 py-2 text-xs font-semibold ${
                    sourceMode === id
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                      : 'border-slate-200 text-slate-700'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {(sourceMode === 'stam_item' || sourceMode === 'judaica_item') && (
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.botSelectItemLabel}
              </label>
              <select
                value={selectedItem?.id || ''}
                onChange={(e) => setSelectedItemId(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
              >
                {activeList.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.id} — {item.title}
                  </option>
                ))}
              </select>
            </div>
          )}

          {sourceMode === 'holiday_promo' && (
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.botSelectHolidayLabel}
              </label>
              <select
                value={selectedHolidayKey}
                onChange={(e) => setSelectedHolidayKey(e.target.value as HolidayKey)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
              >
                {SEED_HOLIDAYS.map((hol) => (
                  <option key={hol.key} value={hol.key}>
                    {t.holidayNames[hol.key] || hol.key} ({hol.hebrewDateLabel})
                  </option>
                ))}
              </select>
            </div>
          )}

          {sourceMode === 'torah_campaign' && (
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.botSourceTorahCampaign}
              </label>
              <select
                value={selectedTorah?.id || ''}
                onChange={(e) => setSelectedTorahId(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
              >
                {torahCampaigns.map((camp) => (
                  <option key={camp.id} value={camp.id}>
                    {camp.id} — {camp.title}
                  </option>
                ))}
              </select>
            </div>
          )}

          {sourceMode === 'charity_appeal' && (
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.botSourceCharityAppeal}
              </label>
              <select
                value={selectedAppeal?.id || ''}
                onChange={(e) => setSelectedAppealId(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
              >
                {charityAppeals.map((apl) => (
                  <option key={apl.id} value={apl.id}>
                    {apl.id} — {apl.privacyMasked && apl.maskedDisplayTitle ? apl.maskedDisplayTitle : apl.title}
                  </option>
                ))}
              </select>
            </div>
          )}

          {sourceMode === 'event_service' && (
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.botSourceEventService}
              </label>
              <select
                value={selectedProvider?.id || ''}
                onChange={(e) => setSelectedProviderId(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
              >
                {eventProviders.map((prov) => (
                  <option key={prov.id} value={prov.id}>
                    {prov.businessName} ({prov.serviceCities[0] || ''})
                  </option>
                ))}
              </select>
            </div>
          )}

          {sourceMode === 'custom' && (
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.botCustomPromptLabel}
              </label>
              <textarea
                rows={3}
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                placeholder={t.botCustomPromptPlaceholder}
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.botChannelLabel}
              </label>
              <select
                value={channel}
                onChange={(e) => setChannel(e.target.value as MarketingCampaign['channel'])}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
              >
                <option value="telegram">Telegram</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="instagram">Instagram</option>
                <option value="facebook">Facebook</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.botOutputLangLabel}
              </label>
              <select
                value={outputLang}
                onChange={(e) => setOutputLang(e.target.value as Language)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
              >
                <option value="ka">ქართული (KA)</option>
                <option value="en">English (EN)</option>
                <option value="he">עברית (HE)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">{t.botToneLabel}</label>
            <div className="mt-1.5 grid grid-cols-3 gap-1.5">
              {(
                [
                  ['trust', t.botToneTrust],
                  ['professional', t.botToneProfessional],
                  ['concise', t.botToneConcise],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTone(id)}
                  className={`rounded-xl border px-2 py-2 text-xs font-medium ${
                    tone === id
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                      : 'border-slate-200 text-slate-700'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
            <input
              type="checkbox"
              checked={includeCoupon}
              onChange={(e) => setIncludeCoupon(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600"
            />
            <span>{t.botIncludeCouponLabel}</span>
          </label>

          <button
            type="button"
            onClick={() => void handleGenerate()}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            <Bot className="h-4 w-4" />
            <span>{t.botGenerateBtn}</span>
          </button>
        </div>

        {/* Output Preview & History */}
        <div className="space-y-4 lg:col-span-7">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                <Send className="h-4 w-4 text-indigo-600" />
                <span className="uppercase">{channel}</span>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowJson((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Code2 className="h-3.5 w-3.5" />
                  <span>{t.botToggleJsonBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleCopy(generatedText)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-950 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>{t.botCopyBtn}</span>
                </button>
              </div>
            </div>

            <div className="rounded-2xl bg-slate-950 p-4 text-sm text-slate-100 whitespace-pre-wrap leading-relaxed">
              {generatedText || '—'}
            </div>

            {showJson && (
              <pre
                className="font-mono-code overflow-x-auto rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-800"
                dir="ltr"
              >
                {JSON.stringify(telegramPayload, null, 2)}
              </pre>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <h2 className="text-sm font-semibold text-slate-950">{t.botHistoryTitle}</h2>
            <div className="space-y-2">
              {campaigns.slice(0, 6).map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-900">{c.promptInput}</p>
                    <p className="text-slate-500">
                      {c.channel.toUpperCase()} · {c.language.toUpperCase()} ·{' '}
                      {c.createdAt.slice(0, 10)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleCopy(c.generatedText)}
                      className="rounded-lg p-1.5 text-slate-600 hover:bg-white"
                      title={t.botCopyBtn}
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteCampaign(c.id)}
                      className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                      title={t.delete}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
