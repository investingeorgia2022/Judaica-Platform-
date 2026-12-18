import { useEffect, useState } from 'react';
import { Minus, Plus, ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import type {
  Currency,
  InsuranceQuote,
  JudaicaCartItem,
  MarketItem,
  MediaAsset,
  ShippingRegion,
  StoreCoupon,
} from '../types';
import type { TranslationDict } from '../i18n/translations';
import { formatMoneyFromUSD } from '../utils/currency';
import { validateAndComputeCoupon } from '../services/storeService';
import { ItemVisualFrame } from './ArtworkRenderer';
import { InsuranceCalculator } from './InsuranceCalculator';

interface JudaicaCartDrawerProps {
  open: boolean;
  onClose: () => void;
  t: TranslationDict;
  currency: Currency;
  defaultRegion?: ShippingRegion;
  cart: JudaicaCartItem[];
  items: MarketItem[];
  mediaAssets: MediaAsset[];
  coupons: StoreCoupon[];
  onUpdateQty: (cartLineId: string, delta: number) => void;
  onRemoveLine: (cartLineId: string) => void;
  onCheckoutEscrow: (params: {
    buyerName: string;
    couponCode?: string;
    discountUSD: number;
    insuranceQuote?: InsuranceQuote;
  }) => void;
}

export function JudaicaCartDrawer({
  open,
  onClose,
  t,
  currency,
  defaultRegion = 'israel_georgia',
  cart,
  items,
  mediaAssets,
  coupons,
  onUpdateQty,
  onRemoveLine,
  onCheckoutEscrow,
}: JudaicaCartDrawerProps) {
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<StoreCoupon | null>(null);
  const [couponStatusMsg, setCouponStatusMsg] = useState<string | null>(null);
  const [buyerName, setBuyerName] = useState('Davit M.');
  const [selectedQuote, setSelectedQuote] = useState<InsuranceQuote | undefined>(undefined);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const subtotalUSD = cart.reduce((acc, line) => acc + line.lineTotalUSD, 0);
  const couponResult = appliedCoupon
    ? validateAndComputeCoupon(coupons, appliedCoupon.code, subtotalUSD)
    : null;
  const discountUSD = couponResult?.valid ? couponResult.discountUSD : 0;
  const totalUSD = Math.max(0, subtotalUSD - discountUSD);

  const qtyByItemId = new Map<string, number>();
  for (const line of cart) {
    qtyByItemId.set(line.itemId, (qtyByItemId.get(line.itemId) || 0) + line.quantity);
  }
  const hasStockConflict = cart.some((line) => {
    const src = items.find((i) => i.id === line.itemId);
    const totalReq = qtyByItemId.get(line.itemId) || 0;
    return (
      !src ||
      src.status === 'reserved' ||
      src.status === 'sold' ||
      src.status === 'draft' ||
      totalReq > src.stockQty
    );
  });

  function handleApplyCoupon() {
    const res = validateAndComputeCoupon(coupons, couponInput, subtotalUSD);
    if (res.valid && res.coupon) {
      setAppliedCoupon(res.coupon);
      setCouponStatusMsg(`${t.couponAppliedMsg}: ${res.coupon.code}`);
    } else if (res.errorType === 'min_order') {
      setAppliedCoupon(null);
      setCouponStatusMsg(t.couponMinOrderMsg);
    } else {
      setAppliedCoupon(null);
      setCouponStatusMsg(t.couponInvalidMsg);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/55 backdrop-blur-sm"
      onClick={onClose}
    >
      <aside
        role="dialog"
        aria-modal="true"
        className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-indigo-600" />
            <h2 className="text-base font-semibold text-slate-950">{t.cartTitle}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label={t.close}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <ShoppingBag className="mb-3 h-10 w-10 text-slate-300" />
              <p className="text-sm font-semibold text-slate-900">{t.cartEmptyTitle}</p>
              <p className="mt-1 max-w-xs text-xs text-slate-500">{t.cartEmptyHint}</p>
            </div>
          ) : (
            cart.map((line) => {
              const sourceItem = items.find((i) => i.id === line.itemId);
              const itemTotalQtyInCart = qtyByItemId.get(line.itemId) || 0;
              const canIncrease = Boolean(
                sourceItem &&
                  sourceItem.status !== 'reserved' &&
                  sourceItem.status !== 'sold' &&
                  sourceItem.status !== 'draft' &&
                  itemTotalQtyInCart < sourceItem.stockQty
              );
              return (
                <div
                  key={line.cartLineId}
                  className="rounded-2xl border border-slate-200 bg-white p-3.5 space-y-2.5"
                >
                  <div className="flex gap-3">
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-slate-200">
                      {sourceItem && (
                        <ItemVisualFrame
                          item={sourceItem}
                          mediaAssets={mediaAssets}
                          className="h-16 w-16"
                        />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-semibold text-slate-900">{line.title}</h3>
                      <p className="mt-0.5 text-xs text-slate-500 tabular-nums" dir="ltr">
                        {formatMoneyFromUSD(line.unitPriceUSD, currency)} × {line.quantity}
                      </p>
                      <p className="mt-1 text-sm font-bold text-slate-950 tabular-nums" dir="ltr">
                        {formatMoneyFromUSD(line.lineTotalUSD, currency)}
                      </p>
                    </div>
                  </div>

                  {line.customSpec && (
                    <div className="rounded-xl bg-slate-50 p-2.5 text-xs text-slate-600 space-y-0.5">
                      <p className="font-semibold text-slate-800">{t.cartCustomSpecSummary}</p>
                      {line.customSpec.dedicationText && (
                        <p>
                          {line.customSpec.mode === 'embroidery'
                            ? t.studioEmbroideryMode
                            : t.studioEngravingMode}
                          : {line.customSpec.dedicationText}
                        </p>
                      )}
                      {line.customSpec.giftWrap && (
                        <p>
                          {t.giftWrapLabel}
                          {line.customSpec.giftCardMessage
                            ? `: "${line.customSpec.giftCardMessage}"`
                            : ''}
                        </p>
                      )}
                    </div>
                  )}

                  <div className="flex items-center justify-between border-t border-slate-100 pt-2">
                    <div className="inline-flex items-center rounded-xl border border-slate-200">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(line.cartLineId, -1)}
                        className="p-1.5 text-slate-600 hover:bg-slate-50"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="px-2.5 text-xs font-semibold tabular-nums" dir="ltr">
                        {line.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={!canIncrease}
                        onClick={() => onUpdateQty(line.cartLineId, 1)}
                        className="p-1.5 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-35"
                        aria-label="Increase quantity"
                        title={
                          sourceItem
                            ? `Available stock: ${sourceItem.stockQty}`
                            : 'Unavailable'
                        }
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveLine(line.cartLineId)}
                      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>{t.cartRemoveItem}</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Checkout */}
        {cart.length > 0 && (
          <div className="border-t border-slate-200 bg-slate-50 p-5 space-y-3">
            {/* Coupon Input */}
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="pointer-events-none absolute start-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder={t.promoCodePlaceholder}
                  className="w-full rounded-xl border border-slate-200 bg-white py-2 ps-9 pe-3 text-xs uppercase text-slate-900 focus:border-indigo-500 focus:outline-none"
                  dir="ltr"
                />
              </div>
              <button
                type="button"
                onClick={handleApplyCoupon}
                className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100"
              >
                {t.applyCouponBtn}
              </button>
            </div>

            {couponStatusMsg && (
              <p
                className={`text-xs font-medium ${
                  couponResult?.valid ? 'text-emerald-700' : 'text-amber-700'
                }`}
              >
                {couponStatusMsg}
              </p>
            )}

            <input
              type="text"
              value={buyerName}
              onChange={(e) => setBuyerName(e.target.value)}
              placeholder={t.buyerNamePlaceholder}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
            />

            <InsuranceCalculator
              t={t}
              currency={currency}
              declaredValueUSD={totalUSD}
              defaultRegion={defaultRegion}
              seedRef={cart[0]?.itemId || 'CART'}
              compact
              onQuoteChange={setSelectedQuote}
            />

            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>{t.cartSubtotal}</span>
                <span className="tabular-nums" dir="ltr">
                  {formatMoneyFromUSD(subtotalUSD, currency)}
                </span>
              </div>
              {discountUSD > 0 && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>{t.cartDiscount}</span>
                  <span className="tabular-nums" dir="ltr">
                    -{formatMoneyFromUSD(discountUSD, currency)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-slate-500">
                <span>{t.insPremium}</span>
                <span className="tabular-nums" dir="ltr">
                  {selectedQuote
                    ? formatMoneyFromUSD(selectedQuote.premiumUSD, currency)
                    : t.cartShippingEstimateValue}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-bold text-slate-950">
                <span>{t.cartTotal}</span>
                <span className="tabular-nums" dir="ltr">
                  {formatMoneyFromUSD(totalUSD, currency)}
                </span>
              </div>
            </div>

            {hasStockConflict && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800">
                One or more items exceed available stock or are already reserved. Reduce quantity or remove unavailable items to checkout.
              </div>
            )}

            <button
              type="button"
              disabled={hasStockConflict}
              onClick={() => {
                onCheckoutEscrow({
                  buyerName,
                  couponCode: couponResult?.valid ? appliedCoupon?.code : undefined,
                  discountUSD,
                  insuranceQuote: selectedQuote,
                });
                onClose();
              }}
              className="w-full rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600"
            >
              {t.cartCheckoutEscrowBtn}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
