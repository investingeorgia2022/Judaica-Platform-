import type {
  CharityAppeal,
  Currency,
  HolidayEvent,
  Language,
  MarketItem,
  MarketingCampaign,
  ObservanceRegion,
  TorahCampaign,
  TorahEventProvider,
} from '../types';
import { formatMoneyFromUSD } from '../utils/currency';

export interface GenerateMarketingParams {
  sourceType:
    | 'stam_item'
    | 'judaica_item'
    | 'holiday_promo'
    | 'torah_campaign'
    | 'charity_appeal'
    | 'event_service'
    | 'custom';
  item?: MarketItem;
  holiday?: HolidayEvent;
  torahCampaign?: TorahCampaign;
  charityAppeal?: CharityAppeal;
  eventProvider?: TorahEventProvider;
  holidayDisplayName?: string;
  holidayFocus?: string;
  observanceRegion?: ObservanceRegion;
  customPrompt?: string;
  channel: MarketingCampaign['channel'];
  language: Language;
  tone: MarketingCampaign['tone'];
  currency: Currency;
  includeCoupon: boolean;
  couponCode?: string;
}

export async function generateMarketingCopy(
  params: GenerateMarketingParams
): Promise<{ text: string; mode: 'local_template' | 'live_api' }> {
  const proxyUrl = import.meta.env.VITE_MARKETING_API_URL as string | undefined;

  if (proxyUrl) {
    try {
      const response = await fetch(proxyUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceType: params.sourceType,
          itemTitle: params.item?.title,
          itemId: params.item?.id,
          holidayKey: params.holiday?.key,
          torahCampaignTitle: params.torahCampaign?.title,
          charityAppealTitle: params.charityAppeal?.title,
          eventProviderName: params.eventProvider?.businessName,
          holidayDisplayName: params.holidayDisplayName,
          priceFormatted: params.item ? formatMoneyFromUSD(params.item.priceUSD, params.currency) : undefined,
          channel: params.channel,
          language: params.language,
          tone: params.tone,
          customPrompt: params.customPrompt,
          couponCode: params.includeCoupon ? params.couponCode || 'VAULT10' : undefined,
        }),
      });
      if (response.ok) {
        const data = (await response.json()) as { text?: string };
        if (data.text) {
          return { text: data.text, mode: 'live_api' };
        }
      }
    } catch {
      // Fallback smoothly to deterministic multi-lingual generator
    }
  }

  return {
    text: buildDeterministicTemplate(params),
    mode: 'local_template',
  };
}

function buildDeterministicTemplate(params: GenerateMarketingParams): string {
  const {
    sourceType,
    item,
    holiday,
    torahCampaign,
    charityAppeal,
    eventProvider,
    holidayDisplayName,
    holidayFocus,
    customPrompt,
    language,
    tone,
    currency,
    includeCoupon,
    couponCode,
  } = params;
  const promo = includeCoupon ? couponCode || holiday?.recommendedCouponCode || 'VAULT10' : null;

  if (sourceType === 'torah_campaign' && torahCampaign) {
    const raised = formatMoneyFromUSD(torahCampaign.raisedUSD, currency);
    const target = formatMoneyFromUSD(torahCampaign.targetUSD, currency);
    const letterPrice = formatMoneyFromUSD(18, currency);
    if (language === 'ka') {
      return [
        `📜 KedushaVault — სეფერ თორის დაფინანსება`,
        `✨ ${torahCampaign.title}`,
        `💰 შეგროვებულია ${raised} / ${target}`,
        `✍️ მიუძღვენით ასო (${letterPrice}-დან), სიტყვა, პასუკი ან პარშა ეტაპობრივი ესქროუ დაცვით.`,
        `🏅 თითოეული შემომწირველი იღებს SHA-256 მიძღვნის სერტიფიკატს.`,
        `🌐 https://kedushavault.app/torah/${torahCampaign.id}`,
      ].join('\n');
    }
    if (language === 'he') {
      return [
        `📜 KedushaVault — זכות שותפות בכתיבת ספר תורה`,
        `✨ ${torahCampaign.title}`,
        `💰 גויסו ${raised} מתוך ${target}`,
        `✍️ הקדישו אות (החל מ-${letterPrice}), מילה, פסוק או פרשה בהגנת אסקרו.`,
        `🏅 כל תורם מקבל תעודת הקדשה מאומתת בחתימת SHA-256.`,
        `🌐 https://kedushavault.app/torah/${torahCampaign.id}`,
      ].join('\n');
    }
    return [
      `📜 KedushaVault — Sefer Torah Unity Campaign`,
      `✨ ${torahCampaign.title}`,
      `💰 Raised ${raised} of ${target}`,
      `✍️ Dedicate a letter (from ${letterPrice}), word, verse, or Parasha with Escrow-Protected Milestones.`,
      `🏅 Every sponsor receives a verifiable SHA-256 Dedication Certificate.`,
      `🌐 https://kedushavault.app/torah/${torahCampaign.id}`,
    ].join('\n');
  }

  if (sourceType === 'charity_appeal' && charityAppeal) {
    const title =
      charityAppeal.privacyMasked && charityAppeal.maskedDisplayTitle
        ? charityAppeal.maskedDisplayTitle
        : charityAppeal.title;
    const goal = formatMoneyFromUSD(charityAppeal.goalUSD, currency);
    const raised = formatMoneyFromUSD(charityAppeal.raisedUSD, currency);
    if (language === 'ka') {
      return [
        `🤝 KedushaVault — თემის ცედაკას მოწოდება`,
        `💛 ${title}`,
        `📍 ${charityAppeal.location}`,
        `📊 შეგროვებულია ${raised} / ${goal} (შესაძლებელია მაასერით გადახდა)`,
        `🔗 https://kedushavault.app/appeals/${charityAppeal.id}`,
      ].join('\n');
    }
    if (language === 'he') {
      return [
        `🤝 KedushaVault — מגבית צדקה וחסד קהילתית`,
        `💛 ${title}`,
        `📍 ${charityAppeal.location}`,
        `📊 גויסו ${raised} מתוך ${goal} (ניתן להפריש מיתרת מעשר כספים)`,
        `🔗 https://kedushavault.app/appeals/${charityAppeal.id}`,
      ].join('\n');
    }
    return [
      `🤝 KedushaVault — Community Tzedakah Appeal`,
      `💛 ${title}`,
      `📍 ${charityAppeal.location}`,
      `📊 Raised ${raised} of ${goal} (Maaser-eligible transfer supported)`,
      `🔗 https://kedushavault.app/appeals/${charityAppeal.id}`,
    ].join('\n');
  }

  if (sourceType === 'event_service' && eventProvider) {
    const basePkg = eventProvider.packages[0];
    const fromPrice = basePkg ? formatMoneyFromUSD(basePkg.priceUSD, currency) : '';
    if (language === 'ka') {
      return [
        `🎺 KedushaVault — ჰახნასათ სეფერ თორის სერვისი`,
        `✨ ${eventProvider.businessName}`,
        `📍 ქალაქები: ${eventProvider.serviceCities.join(', ')}`,
        fromPrice ? `💼 პაკეტები ${fromPrice}-დან (ესქროუ დაცვით)` : null,
        `🔗 https://kedushavault.app/events/${eventProvider.id}`,
      ]
        .filter(Boolean)
        .join('\n');
    }
    if (language === 'he') {
      return [
        `🎺 KedushaVault — הפקה ושירותים להכנסת ספר תורה`,
        `✨ ${eventProvider.businessName}`,
        `📍 אזורי שירות: ${eventProvider.serviceCities.join(', ')}`,
        fromPrice ? `💼 חבילות החל מ-${fromPrice} בהגנת אסקרו` : null,
        `🔗 https://kedushavault.app/events/${eventProvider.id}`,
      ]
        .filter(Boolean)
        .join('\n');
    }
    return [
      `🎺 KedushaVault — Hachnasat Sefer Torah Ceremony Services`,
      `✨ ${eventProvider.businessName}`,
      `📍 Serving: ${eventProvider.serviceCities.join(', ')}`,
      fromPrice ? `💼 Packages starting at ${fromPrice} with Escrow Protection` : null,
      `🔗 https://kedushavault.app/events/${eventProvider.id}`,
    ]
      .filter(Boolean)
      .join('\n');
  }

  if (sourceType === 'holiday_promo' && holiday) {
    const title = holidayDisplayName || holiday.key;
    const dateRange = `${holiday.hebrewDateLabel} · ${holiday.startsAtISO.slice(0, 10)}`;
    const extraPrompt = customPrompt?.trim();

    if (language === 'ka') {
      return [
        `✨ KedushaVault — სადღესასწაულო კოლექცია: ${title}`,
        `📅 ${dateRange}`,
        holidayFocus ? `📜 ${holidayFocus}` : null,
        extraPrompt ? `💬 ${extraPrompt}` : null,
        `🪡 შეუკვეთეთ ინდივიდუალური ქარგვა/გრავირება და სტამის შემოწმება დროულად.`,
        `🔐 თითოეული შეკვეთა დაცულია ესქროუთი და SHA-256 პროვენანსით.`,
        promo ? `💳 სადღესასწაულო პრომო კოდი: ${promo}` : null,
        `🌐 https://kedushavault.app`,
      ]
        .filter(Boolean)
        .join('\n');
    }

    if (language === 'he') {
      return [
        `✨ KedushaVault — היערכות לחג: ${title}`,
        `📅 ${dateRange}`,
        holidayFocus ? `📜 ${holidayFocus}` : null,
        extraPrompt ? `💬 ${extraPrompt}` : null,
        `🪡 הזמינו מראש רקמה, חריטה ובדיקת סת״ם לקראת החג.`,
        `🔐 כל עסקה מוגנת בנאמנות אסקרו ובתיעוד SHA-256.`,
        promo ? `💳 קוד קופון לחג: ${promo}` : null,
        `🌐 https://kedushavault.app`,
      ]
        .filter(Boolean)
        .join('\n');
    }

    return [
      `✨ KedushaVault — Seasonal Collection: ${title}`,
      `📅 ${dateRange}`,
      holidayFocus ? `📜 ${holidayFocus}` : null,
      extraPrompt ? `💬 ${extraPrompt}` : null,
      `🪡 Reserve bespoke embroidery, silver engraving, and certified STaM ahead of the holiday.`,
      `🔐 Protected by structured escrow & SHA-256 registry provenance.`,
      promo ? `💳 Holiday Promo Code: ${promo}` : null,
      `🌐 https://kedushavault.app`,
    ]
      .filter(Boolean)
      .join('\n');
  }

  if (sourceType === 'custom' || !item) {
    const topic = customPrompt?.trim() || 'KedushaVault VIP Collection';
    if (language === 'ka') {
      return [
        `🛡️ KedushaVault — პრემიუმ განცხადება`,
        ``,
        `✨ ${topic}`,
        `🔐 თითოეულ ნივთს ახლავს SHA-256 პროვენანსი და ესქროუ დაცვა.`,
        promo ? `💳 სპეციალური პრომო კოდი: ${promo}` : null,
        `🌐 https://kedushavault.app`,
      ]
        .filter(Boolean)
        .join('\n');
    }
    if (language === 'he') {
      return [
        `🛡️ KedushaVault — הודעה מיוחדת`,
        ``,
        `✨ ${topic}`,
        `🔐 כל פריט מוגן בחתימת SHA-256 ובנאמנות אסקרו מלאה.`,
        promo ? `💳 קוד קופון פעיל: ${promo}` : null,
        `🌐 https://kedushavault.app`,
      ]
        .filter(Boolean)
        .join('\n');
    }
    return [
      `🛡️ KedushaVault — Curated Announcement`,
      ``,
      `✨ ${topic}`,
      `🔐 Protected with SHA-256 provenance and structured escrow.`,
      promo ? `💳 Active Promo Code: ${promo}` : null,
      `🌐 https://kedushavault.app`,
    ]
      .filter(Boolean)
      .join('\n');
  }

  const price = formatMoneyFromUSD(item.priceUSD, currency);
  const url = `https://kedushavault.app/item/${item.id}`;
  const isStam = item.department === 'stam';

  if (language === 'ka') {
    if (tone === 'concise') {
      return [
        `🛡️ ${item.title} (${price})`,
        `${isStam ? '📜 სტამის კაშრუთი' : '✨ იუდაიკა · ოსტატის პროვენანსი'} · ${item.shortHash}`,
        promo ? `🎁 პრომო: ${promo}` : null,
        `🔗 ${url}`,
      ]
        .filter(Boolean)
        .join('\n');
    }
    return [
      `🛡️ KedushaVault — ${isStam ? 'სერტიფიცირებული სტამი' : 'იუდაიკას ბუტიკი'}`,
      ``,
      `${isStam ? '📜' : '✨'} ${item.title}`,
      `💰 ფასი: ${price}`,
      `✅ ${isStam ? 'კაშრუთი' : 'ოსტატი / პრობა'}: ${item.certifierName}`,
      tone === 'professional' ? `📐 მახასიათებელი: ${item.dimensions}` : null,
      !isStam && item.judaicaMeta?.customizationAllowed !== 'none'
        ? `🪡 ხელმისაწვდომია ინდივიდუალური ქარგვა / გრავირება`
        : null,
      `🔐 რეესტრის ჰეში: ${item.shortHash}`,
      `💼 ესქროუ დაცვა: თანხა იბლოკება მიწოდებისა და შემოწმების დადასტურებამდე`,
      promo ? `💳 პრომო კოდი: ${promo}` : null,
      ``,
      `🔗 ${url}`,
      isStam ? `#KedushaVault #სტამი #ესქროუ` : `#KedushaVault #იუდაიკა #ხელნაკეთი`,
    ]
      .filter(Boolean)
      .join('\n');
  }

  if (language === 'he') {
    if (tone === 'concise') {
      return [
        `🛡️ ${item.title} (${price})`,
        `${isStam ? '📜 כשרות סת״ם מאומתת' : '✨ יודאיקה · חותמת אומן'} · ${item.shortHash}`,
        promo ? `🎁 קופון: ${promo}` : null,
        `🔗 ${url}`,
      ]
        .filter(Boolean)
        .join('\n');
    }
    return [
      `🛡️ KedushaVault — ${isStam ? 'סת״ם מוסמך' : 'בוטיק יודאיקה יוקרתי'}`,
      ``,
      `${isStam ? '📜' : '✨'} ${item.title}`,
      `💰 מחיר: ${price}`,
      `✅ ${isStam ? 'הסמכה' : 'מקוריות אומן'}: ${item.certifierName}`,
      tone === 'professional' ? `📐 מידות ומפרט: ${item.dimensions}` : null,
      !isStam && item.judaicaMeta?.customizationAllowed !== 'none'
        ? `🪡 אפשרות להקדשה אישית (רקמה / חריטה)`
        : null,
      `🔐 חתימת מרשם: ${item.shortHash}`,
      `💼 הגנת אסקרו: התשלום נעול בנאמנות עד אישור הבדיקה`,
      promo ? `💳 קוד קופון: ${promo}` : null,
      ``,
      `🔗 ${url}`,
      isStam ? `#KedushaVault #סתם #כשרות` : `#KedushaVault #יודאיקה #מורשת`,
    ]
      .filter(Boolean)
      .join('\n');
  }

  if (tone === 'concise') {
    return [
      `🛡️ ${item.title} (${price})`,
      `${isStam ? '📜 Verified STaM' : '✨ Artisan Judaica'} · ${item.shortHash}`,
      promo ? `🎁 Promo: ${promo}` : null,
      `🔗 ${url}`,
    ]
      .filter(Boolean)
      .join('\n');
  }

  return [
    `🛡️ KedushaVault — ${isStam ? 'Verified STaM Vault' : 'Luxury Judaica Boutique'}`,
    ``,
    `${isStam ? '📜' : '✨'} ${item.title}`,
    `💰 Price: ${price}`,
    `✅ ${isStam ? 'Certifier' : 'Artisan Provenance'}: ${item.certifierName}`,
    tone === 'professional' ? `📐 Specs: ${item.dimensions}` : null,
    !isStam && item.judaicaMeta?.customizationAllowed !== 'none'
      ? `🪡 Bespoke Embroidery / Engraving Studio available`
      : null,
    `🔐 Registry Digest: ${item.shortHash}`,
    `💼 Escrow Protection: Funds held safely until inspection confirmation`,
    promo ? `💳 Promo Code: ${promo}` : null,
    ``,
    `🔗 ${url}`,
    isStam ? `#KedushaVault #STaM #EscrowVault` : `#KedushaVault #Judaica #CeremonialArt`,
  ]
    .filter(Boolean)
    .join('\n');
}

function escapeTelegramHtml(raw: string): string {
  return raw.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function buildTelegramPayloadPreview(text: string, itemId?: string) {
  const parseMode = 'HTML';
  return {
    method: 'sendMessage',
    chat_id: '@kedushavault_channel',
    text: parseMode === 'HTML' ? escapeTelegramHtml(text) : text,
    parse_mode: parseMode,
    reply_markup: {
      inline_keyboard: [
        [
          {
            text: 'Open in KedushaVault',
            url: itemId ? `https://kedushavault.app/item/${itemId}` : 'https://kedushavault.app',
          },
        ],
      ],
    },
  };
}
