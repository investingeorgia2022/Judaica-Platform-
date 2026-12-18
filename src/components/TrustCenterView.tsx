import { useState } from 'react';
import {
  AlertOctagon,
  Award,
  CheckCircle2,
  EyeOff,
  Lock,
  MessageSquareLock,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
  Video,
} from 'lucide-react';
import type { TranslationDict } from '../i18n/translations';
import type {
  EscrowDeal,
  LiveInspectionSlot,
  MarketItem,
  ProtectedChatMessage,
  SoferPassport,
  StolenScrollAlert,
} from '../types';
import {
  canAssignInspector,
  checkHashAgainstStolenRegistry,
  findCatalogStolenCollisions,
  isDealSafeForProtectedChatRelease,
  maskContactInfoInChat,
} from '../services/trustService';

interface TrustCenterViewProps {
  t: TranslationDict;
  passports: SoferPassport[];
  stolenAlerts: StolenScrollAlert[];
  chatMessages: ProtectedChatMessage[];
  inspectionSlots: LiveInspectionSlot[];
  deals: EscrowDeal[];
  items: MarketItem[];
  onAddStolenAlert: (alert: StolenScrollAlert) => void;
  onAddChatMessage: (msg: ProtectedChatMessage) => void;
  onAddInspectionSlot: (slot: LiveInspectionSlot) => void;
  onCompleteInspectionSlot: (slotId: string, note: string) => void;
  onNotify: (msg: string, variant?: 'success' | 'info' | 'warning' | 'error') => void;
}

export function TrustCenterView({
  t,
  passports,
  stolenAlerts,
  chatMessages,
  inspectionSlots,
  deals,
  items,
  onAddStolenAlert,
  onAddChatMessage,
  onAddInspectionSlot,
  onCompleteInspectionSlot,
  onNotify,
}: TrustCenterViewProps) {
  const [subTab, setSubTab] = useState<'passports' | 'stolen' | 'chat' | 'video'>('passports');

  // Conflict-of-interest simulator state
  const [coiSellerId, setCoiSellerId] = useState('store-1');
  const [coiInspectorId, setCoiInspectorId] = useState('store-1');
  const coiResult = canAssignInspector(coiSellerId, coiInspectorId);

  // Stolen hash checker & report form
  const [hashProbe, setHashProbe] = useState('');
  const [showReportForm, setShowReportForm] = useState(false);
  const [reportTitle, setReportTitle] = useState('');
  const [reportHash, setReportHash] = useState('');
  const [reportCity, setReportCity] = useState('Tel Aviv');
  const [reportNotes, setReportNotes] = useState('');

  // Protected chat state
  const [selectedDealId, setSelectedDealId] = useState<string>(deals[0]?.id || 'ESC-8841');
  const [chatDraft, setChatDraft] = useState('');
  const [chatSender, setChatSender] = useState<'buyer' | 'seller'>('buyer');

  // Live video slot form
  const [videoDate, setVideoDate] = useState('2027-01-12');
  const [videoTimeUtc, setVideoTimeUtc] = useState('15:30 UTC');
  const [videoSofer, setVideoSofer] = useState('Rabbi Mordechai Cohen');

  const catalogCollisions = findCatalogStolenCollisions(items, stolenAlerts);
  const probeMatch = hashProbe.trim()
    ? checkHashAgainstStolenRegistry(hashProbe, stolenAlerts)
    : null;

  const activeDeal = deals.find((d) => d.id === selectedDealId) ?? deals[0];
  const chatUnmasked = isDealSafeForProtectedChatRelease(activeDeal);
  const dealChatMessages = chatMessages.filter((m) => m.dealId === selectedDealId);

  function handleReportStolen(e: React.FormEvent) {
    e.preventDefault();
    if (!reportTitle.trim() || !reportHash.trim()) return;
    onAddStolenAlert({
      id: `STL-${Math.floor(910 + Math.random() * 89)}`,
      itemTitle: reportTitle.trim(),
      category: 'SeferTorah',
      sha256Fingerprint: reportHash.trim(),
      city: reportCity.trim(),
      reportedDate: new Date().toISOString().slice(0, 10),
      maskedReporterContact: 'vault-reporter***@demo.org',
      status: 'active_alert',
      notes: reportNotes.trim() || 'Community-submitted missing scroll fingerprint.',
    });
    setReportTitle('');
    setReportHash('');
    setReportNotes('');
    setShowReportForm(false);
    onNotify(t.toastSaved, 'warning');
  }

  function handleSendChat(e: React.FormEvent) {
    e.preventDefault();
    if (!chatDraft.trim()) return;
    onAddChatMessage({
      id: `cht-${Date.now()}`,
      dealId: selectedDealId,
      senderName: chatSender === 'buyer' ? activeDeal?.buyerName || 'Buyer' : activeDeal?.sellerName || 'Sofer',
      senderRole: chatSender,
      rawBody: chatDraft.trim(),
      timestamp: new Date().toISOString(),
    });
    setChatDraft('');
  }

  function handleScheduleVideo(e: React.FormEvent) {
    e.preventDefault();
    onAddInspectionSlot({
      id: `VID-${Math.floor(410 + Math.random() * 580)}`,
      dealId: selectedDealId,
      itemId: activeDeal?.itemId || 'KV-101',
      buyerName: activeDeal?.buyerName || 'Davit M.',
      soferName: videoSofer,
      scheduledDate: videoDate,
      timeSlotUTC: videoTimeUtc,
      videoRoomCode: `KV-LIVE-${selectedDealId.replace('ESC-', '')}`,
      status: 'scheduled',
      inspectionNote: 'Requested live camera parchment walk-through before escrow release.',
    });
    onNotify(t.toastSaved, 'success');
  }

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="rounded-3xl bg-slate-950 p-6 text-white sm:p-8">
        <div className="max-w-2xl space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-amber-300">
            <ShieldCheck className="h-4 w-4" />
            <span>Module W · Zero-Conflict Safeguards</span>
          </div>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">{t.trustTitle}</h1>
          <p className="text-sm text-slate-300">{t.trustSubtitle}</p>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            ['passports', t.trustPassportsTab],
            ['stolen', t.trustStolenTab],
            ['chat', t.trustChatTab],
            ['video', t.trustVideoTab],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setSubTab(id)}
            className={`rounded-xl border px-4 py-2 text-xs font-semibold transition-colors ${
              subTab === id
                ? 'border-indigo-600 bg-indigo-600 text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* 1. Sofer Passports + Handwriting Comparison + COI Lock */}
      {subTab === 'passports' && (
        <div className="space-y-6">
          {/* COI Programmatic Rule Tester */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4">
            <div className="flex items-start gap-3">
              <Lock className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" />
              <div>
                <h2 className="text-sm font-bold text-slate-950">
                  Programmatic Conflict-of-Interest Lock · <code>canAssignInspector(sellerId, inspectorId)</code>
                </h2>
                <p className="text-xs text-slate-600">{t.trustConflictLockNotice}</p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Seller / Sofer Entity ID
                </label>
                <select
                  value={coiSellerId}
                  onChange={(e) => setCoiSellerId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-mono-code"
                  dir="ltr"
                >
                  <option value="store-1">store-1 (Rabbi Mordechai Cohen)</option>
                  <option value="sofer-geo-303">sofer-geo-303 (Rabbi Menachem D.)</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Assigned Independent Magiah ID
                </label>
                <select
                  value={coiInspectorId}
                  onChange={(e) => setCoiInspectorId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-mono-code"
                  dir="ltr"
                >
                  <option value="store-1">store-1 (Same as Seller — Blocked!)</option>
                  <option value="magiah-201">magiah-201 (Rabbi Elazar Klein — Independent)</option>
                  <option value="spec-silversmith-2">spec-silversmith-2 (Independent Workshop)</option>
                </select>
              </div>
            </div>

            {coiResult.allowed ? (
              <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>
                  Inspector Assignment Permitted: Independent verification confirmed ({coiSellerId} ≠ {coiInspectorId}).
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-2 rounded-2xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-900">
                <ShieldAlert className="h-4 w-4 shrink-0 text-rose-700" />
                <span>{coiResult.reason}</span>
              </div>
            )}
          </div>

          {/* Passports & Side-by-Side Handwriting Specimens */}
          <div className="grid gap-4 lg:grid-cols-3">
            {passports.map((psp) => {
              const badgeClass =
                psp.status === 'active'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : psp.status === 'expiring_soon'
                    ? 'border-amber-300 bg-amber-50 text-amber-900'
                    : 'border-rose-300 bg-rose-50 text-rose-800';
              return (
                <article
                  key={psp.id}
                  className="rounded-3xl border border-slate-200 bg-white p-5 space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-mono-code text-[11px] font-bold text-indigo-700" dir="ltr">
                          {psp.id} · {psp.role}
                        </span>
                        <h3 className="mt-0.5 text-base font-bold text-slate-950">{psp.fullName}</h3>
                        <p className="text-xs text-slate-600">{psp.issuingAuthority}</p>
                      </div>
                      <span className={`rounded-lg border px-2 py-0.5 text-[10px] font-bold uppercase ${badgeClass}`}>
                        {psp.status.replace('_', ' ')}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-2.5 text-[11px]">
                      <div>
                        <span className="text-slate-500">Issued</span>
                        <div className="font-mono-code font-semibold text-slate-900" dir="ltr">
                          {psp.issuedDate}
                        </div>
                      </div>
                      <div>
                        <span className="text-slate-500">Expires</span>
                        <div className="font-mono-code font-semibold text-slate-900" dir="ltr">
                          {psp.expiresDate}
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-slate-600">{psp.verificationNote}</p>

                    <div className="flex flex-wrap gap-1.5">
                      {psp.specialties.map((sp) => (
                        <span
                          key={sp}
                          className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                        >
                          {sp}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Handwriting Specimen Box */}
                  <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-3.5 space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-amber-950">
                      <span className="flex items-center gap-1">
                        <Award className="h-3.5 w-3.5 text-amber-700" />
                        <span>{psp.specimenScript}</span>
                      </span>
                      <span>Specimen</span>
                    </div>
                    <div
                      dir="rtl"
                      className="flex flex-wrap justify-center gap-3 rounded-xl border border-amber-200/80 bg-[#fcf6e8] py-3 px-2 font-serif text-xl font-bold text-slate-950"
                    >
                      {psp.specimenSampleLetters.map((word) => (
                        <span key={`${psp.id}-${word}`}>{word}</span>
                      ))}
                    </div>
                    <p className="text-[11px] text-slate-600">{psp.specimenTitle}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. Stolen / Missing / Duplicate Scroll Registry */}
      {subTab === 'stolen' && (
        <div className="space-y-5">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-slate-950">
                  Pre-Escrow SHA-256 Duplicate & Stolen Fingerprint Scanner
                </h2>
                <p className="text-xs text-slate-600">
                  Catalog items automatically scanned against missing/stolen alerts: {catalogCollisions.length} collision(s) found.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowReportForm((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{t.trustReportStolenBtn}</span>
              </button>
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute start-3.5 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={hashProbe}
                onChange={(e) => setHashProbe(e.target.value)}
                placeholder="Paste SHA-256 fingerprint to check (e.g. 0x77ab9104e239...)"
                className="w-full rounded-xl border border-slate-200 py-2 ps-10 pe-3 text-xs font-mono-code"
                dir="ltr"
              />
            </div>

            {hashProbe.trim() && (
              <div
                className={`rounded-2xl border p-4 text-xs ${
                  probeMatch
                    ? 'border-rose-300 bg-rose-50 text-rose-950'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-900'
                }`}
              >
                {probeMatch ? (
                  <div className="flex items-start gap-2">
                    <AlertOctagon className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" />
                    <div>
                      <strong>DUPLICATE / STOLEN ALERT MATCH ({probeMatch.id}):</strong>{' '}
                      {probeMatch.itemTitle} — Reported {probeMatch.reportedDate} ({probeMatch.city}). Escrow blocked!
                    </div>
                  </div>
                ) : (
                  <span>No active missing/stolen alerts matched that SHA-256 fingerprint.</span>
                )}
              </div>
            )}

            {showReportForm && (
              <form
                onSubmit={handleReportStolen}
                className="grid gap-3 rounded-2xl border border-rose-200 bg-rose-50/50 p-4 sm:grid-cols-2"
              >
                <input
                  type="text"
                  required
                  value={reportTitle}
                  onChange={(e) => setReportTitle(e.target.value)}
                  placeholder="Missing Scroll / Judaica Title"
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  required
                  value={reportHash}
                  onChange={(e) => setReportHash(e.target.value)}
                  placeholder="SHA-256 Fingerprint (0x...)"
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-mono-code"
                  dir="ltr"
                />
                <input
                  type="text"
                  value={reportCity}
                  onChange={(e) => setReportCity(e.target.value)}
                  placeholder="City / Transit Location"
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  value={reportNotes}
                  onChange={(e) => setReportNotes(e.target.value)}
                  placeholder="Identifying marks / Police ref"
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                />
                <div className="sm:col-span-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowReportForm(false)}
                    className="rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-600"
                  >
                    {t.cancel}
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-rose-600 px-4 py-1.5 text-xs font-semibold text-white"
                  >
                    Publish Community Alert
                  </button>
                </div>
              </form>
            )}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {stolenAlerts.map((alert) => (
              <div
                key={alert.id}
                className="rounded-2xl border border-rose-200 bg-white p-5 space-y-2 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono-code font-bold text-rose-700" dir="ltr">
                    {alert.id} · {alert.category}
                  </span>
                  <span className="rounded-lg bg-rose-100 px-2 py-0.5 font-semibold text-rose-800">
                    {alert.status.replace('_', ' ')}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-950">{alert.itemTitle}</h3>
                <p className="text-slate-600">{alert.notes}</p>
                <code className="block break-all rounded-xl bg-slate-100 p-2 font-mono-code text-[11px] text-slate-800" dir="ltr">
                  {alert.sha256Fingerprint}
                </code>
                <div className="text-slate-500">
                  {alert.city} · {alert.reportedDate} · {alert.maskedReporterContact}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. Protected In-App Chat (Masks contact details until Escrow release) */}
      {subTab === 'chat' && (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-950">
              <MessageSquareLock className="h-4 w-4 text-indigo-600" />
              <span>{t.trustChatTab}</span>
            </div>
            <select
              value={selectedDealId}
              onChange={(e) => setSelectedDealId(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold"
            >
              {deals.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.id} ({d.status}) · {d.itemTitle.slice(0, 32)}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-950">
            <EyeOff className="h-4 w-4 shrink-0 text-amber-700" />
            <span>
              {chatUnmasked
                ? `Escrow ${selectedDealId} is Completed — direct contact details unmasked.`
                : t.trustChatMaskedNotice}
            </span>
          </div>

          <div className="space-y-2.5 max-h-72 overflow-y-auto rounded-2xl border border-slate-100 bg-slate-50 p-4">
            {dealChatMessages.length === 0 ? (
              <p className="text-xs text-slate-500">No messages for {selectedDealId} yet.</p>
            ) : (
              dealChatMessages.map((msg) => {
                const { displayText, maskedCount } = maskContactInfoInChat(
                  msg.rawBody,
                  chatUnmasked
                );
                return (
                  <div
                    key={msg.id}
                    className={`rounded-2xl border p-3 text-xs ${
                      msg.senderRole === 'buyer'
                        ? 'border-indigo-200 bg-white'
                        : 'border-slate-200 bg-slate-100/80'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <strong className="text-slate-900">
                        {msg.senderName} ({msg.senderRole})
                      </strong>
                      <span className="font-mono-code" dir="ltr">
                        {msg.timestamp.slice(0, 16).replace('T', ' ')}
                      </span>
                    </div>
                    <p className="mt-1 text-slate-800">{displayText}</p>
                    {maskedCount > 0 && (
                      <p className="mt-1 text-[10px] font-semibold text-amber-700">
                        Shielded {maskedCount} off-platform contact token(s).
                      </p>
                    )}
                  </div>
                );
              })
            )}
          </div>

          <form onSubmit={handleSendChat} className="flex flex-wrap gap-2">
            <select
              value={chatSender}
              onChange={(e) => setChatSender(e.target.value as 'buyer' | 'seller')}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
            >
              <option value="buyer">Buyer</option>
              <option value="seller">Seller / Sofer</option>
            </select>
            <input
              type="text"
              value={chatDraft}
              onChange={(e) => setChatDraft(e.target.value)}
              placeholder="Try typing a phone number (+972-50-555-1212) or email to see anti-fraud masking..."
              className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              Send
            </button>
          </form>
        </div>
      )}

      {/* 4. Scheduled Live Video Inspection */}
      {subTab === 'video' && (
        <div className="space-y-4">
          <form
            onSubmit={handleScheduleVideo}
            className="rounded-3xl border border-slate-200 bg-white p-6 space-y-3"
          >
            <h2 className="flex items-center gap-2 text-sm font-bold text-slate-950">
              <Video className="h-4 w-4 text-indigo-600" />
              <span>{t.trustScheduleVideoBtn}</span>
            </h2>
            <div className="grid gap-3 sm:grid-cols-4">
              <select
                value={selectedDealId}
                onChange={(e) => setSelectedDealId(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              >
                {deals.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.id} · {d.itemId}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={videoSofer}
                onChange={(e) => setVideoSofer(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
              <input
                type="date"
                value={videoDate}
                onChange={(e) => setVideoDate(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  value={videoTimeUtc}
                  onChange={(e) => setVideoTimeUtc(e.target.value)}
                  className="w-28 rounded-xl border border-slate-200 px-2.5 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-slate-950 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  Schedule
                </button>
              </div>
            </div>
          </form>

          <div className="grid gap-4 md:grid-cols-2">
            {inspectionSlots.map((slot) => (
              <div
                key={slot.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2.5 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono-code font-bold text-indigo-700" dir="ltr">
                    {slot.id} · {slot.dealId}
                  </span>
                  <span
                    className={`rounded-lg px-2.5 py-0.5 font-semibold ${
                      slot.status === 'completed'
                        ? 'bg-emerald-50 text-emerald-800'
                        : 'bg-amber-50 text-amber-800'
                    }`}
                  >
                    {slot.status}
                  </span>
                </div>
                <div className="font-semibold text-slate-950">
                  {slot.soferName} ↔ {slot.buyerName}
                </div>
                <div className="font-mono-code text-slate-600" dir="ltr">
                  {slot.scheduledDate} · {slot.timeSlotUTC} · Room {slot.videoRoomCode}
                </div>
                {slot.inspectionNote && <p className="text-slate-600">{slot.inspectionNote}</p>}
                {slot.status === 'scheduled' && (
                  <button
                    type="button"
                    onClick={() => {
                      onCompleteInspectionSlot(
                        slot.id,
                        'Live macro camera inspection confirmed margins, stitching, and script uniformity.'
                      );
                      onNotify(t.toastSaved, 'success');
                    }}
                    className="rounded-xl bg-emerald-600 px-3.5 py-1.5 font-semibold text-white hover:bg-emerald-700"
                  >
                    Mark Live Inspection Verified
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
