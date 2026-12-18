import { SEED_HOLIDAYS } from '../data/seedData';
import type {
  HolidayEvent,
  HolidayKey,
  MarketItem,
  ObservanceRegion,
  StoreSeasonalBanner,
} from '../types';

export interface HolidayWithStatus {
  holiday: HolidayEvent;
  effectiveStartISO: string;
  effectiveEndISO: string;
  daysUntil: number;
  isInProgress: boolean;
  rolledOverToNextCycle: boolean;
  orderByAdvisory: 'urgent' | 'soon' | 'plenty';
}

const MS_PER_DAY = 1000 * 60 * 60 * 24;
const ONE_DAY_MS = MS_PER_DAY;
// Average Hebrew lunar year length used strictly for graceful post-Dec-2027 rollover demo display
const HEBREW_CYCLE_FALLBACK_DAYS = 354;

function getEffectiveEndISO(holiday: HolidayEvent, region: ObservanceRegion): string {
  if (
    region === 'israel' &&
    (holiday.key === 'pesach' ||
      holiday.key === 'shavuot' ||
      holiday.key === 'sukkot' ||
      holiday.key === 'shemini_atzeret_simchat_torah')
  ) {
    // Israel observes 1 fewer Yom Tov day at conclusion of these festivals
    const endDate = new Date(holiday.endsAtISO);
    return new Date(endDate.getTime() - ONE_DAY_MS).toISOString();
  }
  return holiday.endsAtISO;
}

export function getUpcomingHolidays(
  now: Date = new Date(),
  region: ObservanceRegion = 'diaspora'
): HolidayWithStatus[] {
  const nowMs = now.getTime();

  const evaluated: HolidayWithStatus[] = SEED_HOLIDAYS.map((holiday) => {
    let startMs = new Date(holiday.startsAtISO).getTime();
    let endMs = new Date(getEffectiveEndISO(holiday, region)).getTime();
    let rolledOver = false;

    // Rollover guard: if system clock advances past December 2027, roll dates forward so countdowns never go negative
    while (nowMs > endMs) {
      startMs += HEBREW_CYCLE_FALLBACK_DAYS * MS_PER_DAY;
      endMs += HEBREW_CYCLE_FALLBACK_DAYS * MS_PER_DAY;
      rolledOver = true;
    }

    const isInProgress = nowMs >= startMs && nowMs <= endMs;
    const rawDaysUntil = isInProgress
      ? 0
      : Math.max(0, Math.ceil((startMs - nowMs) / MS_PER_DAY));

    const orderByAdvisory: 'urgent' | 'soon' | 'plenty' =
      rawDaysUntil <= 21 ? 'urgent' : rawDaysUntil <= 55 ? 'soon' : 'plenty';

    return {
      holiday,
      effectiveStartISO: new Date(startMs).toISOString(),
      effectiveEndISO: new Date(endMs).toISOString(),
      daysUntil: rawDaysUntil,
      isInProgress,
      rolledOverToNextCycle: rolledOver,
      orderByAdvisory,
    };
  });

  return evaluated.sort((a, b) => a.daysUntil - b.daysUntil);
}

export function getActiveSeasonalBanner(params: {
  banners: StoreSeasonalBanner[];
  region: ObservanceRegion;
  now?: Date;
  previewBannerId?: string | null;
}): { banner: StoreSeasonalBanner; holidayStatus: HolidayWithStatus } | null {
  const { banners, region, now = new Date(), previewBannerId } = params;
  const upcoming = getUpcomingHolidays(now, region);

  if (previewBannerId) {
    const chosen = banners.find((b) => b.id === previewBannerId);
    if (chosen) {
      const status =
        upcoming.find((u) => u.holiday.key === chosen.holidayKey) ?? upcoming[0];
      if (status) return { banner: chosen, holidayStatus: status };
    }
  }

  const enabledBanners = banners.filter((b) => b.enabled);
  if (enabledBanners.length === 0) return null;

  const matchedWithinLead: { banner: StoreSeasonalBanner; holidayStatus: HolidayWithStatus }[] = [];

  for (const banner of enabledBanners) {
    const holidayStatus = upcoming.find((u) => u.holiday.key === banner.holidayKey);
    if (!holidayStatus) continue;
    if (holidayStatus.isInProgress || holidayStatus.daysUntil <= banner.leadDaysBefore) {
      matchedWithinLead.push({ banner, holidayStatus });
    }
  }

  if (matchedWithinLead.length > 0) {
    matchedWithinLead.sort((a, b) => {
      if (a.holidayStatus.isInProgress !== b.holidayStatus.isInProgress) {
        return a.holidayStatus.isInProgress ? -1 : 1;
      }
      if (a.holidayStatus.daysUntil !== b.holidayStatus.daysUntil) {
        return a.holidayStatus.daysUntil - b.holidayStatus.daysUntil;
      }
      return a.holidayStatus.holiday.bannerPriority - b.holidayStatus.holiday.bannerPriority;
    });
    return matchedWithinLead[0];
  }

  // Fallback to the closest upcoming enabled holiday banner so stores always see an active seasonal storefront
  const upcomingEnabled = enabledBanners
    .map((banner) => ({
      banner,
      holidayStatus: upcoming.find((u) => u.holiday.key === banner.holidayKey),
    }))
    .filter(
      (entry): entry is { banner: StoreSeasonalBanner; holidayStatus: HolidayWithStatus } =>
        Boolean(entry.holidayStatus)
    )
    .sort((a, b) => a.holidayStatus.daysUntil - b.holidayStatus.daysUntil);

  return upcomingEnabled[0] ?? null;
}

export function getHolidayMatchingProducts(
  holiday: HolidayEvent,
  items: MarketItem[]
): MarketItem[] {
  const stamSet = new Set<string>(holiday.recommendedStamCategories);
  const judaicaSet = new Set<string>(holiday.recommendedJudaicaCategories);

  return items.filter((item) => {
    if (item.status === 'draft' || item.status === 'sold') return false;
    if (item.department === 'stam' && stamSet.has(item.category)) return true;
    if (item.department === 'judaica' && judaicaSet.has(item.category)) return true;
    if (item.judaicaMeta?.seasonalTag === holiday.key) return true;
    return false;
  });
}

export function getHolidayByKey(key: HolidayKey): HolidayEvent | undefined {
  return SEED_HOLIDAYS.find((h) => h.key === key);
}
