import type {
  Currency,
  EscrowDeal,
  EventPackageTier,
  EventServiceCategory,
  TorahEventProvider,
} from '../types';
import { deterministicFallbackHex } from '../utils/crypto';

export function createEscrowBookingForCeremony(params: {
  provider: TorahEventProvider;
  pkg: EventPackageTier;
  ceremonyDate: string;
  venueNote: string;
  guestCount: number;
  buyerName: string;
  currency: Currency;
}): EscrowDeal {
  const now = new Date().toISOString();
  const id = `ESC-${Math.floor(1000 + Math.random() * 8999)}`;
  const digest = deterministicFallbackHex(`${id}:${params.provider.id}:${params.pkg.id}:${now}`);

  return {
    id,
    department: 'service',
    itemId: `${params.provider.id}:${params.pkg.id}`,
    storeId: params.provider.id,
    itemTitle: `${params.provider.businessName} — ${params.pkg.tierName} (${params.ceremonyDate})`,
    buyerName: params.buyerName.trim() || 'Community Gabbai',
    sellerName: params.provider.businessName,
    amountUSD: params.pkg.priceUSD,
    currencyAtPurchase: params.currency,
    status: 'inEscrow',
    customProofStatus: 'not_required',
    hash: `0x${digest.slice(0, 4)}...${digest.slice(-4)}`,
    createdAt: now,
    updatedAt: now,
    auditLog: [
      {
        timestamp: now,
        status: 'inEscrow',
        note: `Hachnasat Sefer Torah ceremony escrow booked (Demo): ${params.pkg.tierName} · Date ${params.ceremonyDate} · Venue: ${params.venueNote || 'TBD'} · ~${params.guestCount} guests. Deposit locked → Event Completed → Balance Released.`,
        actor: 'KedushaVault Ceremony Escrow (Demo)',
      },
    ],
  };
}

export function createNewEventProvider(params: {
  businessName: string;
  category: EventServiceCategory;
  serviceCities: string[];
  description: string;
  basicPriceUSD: number;
  classicPriceUSD: number;
  vipPriceUSD: number;
  leadTimeLabel: string;
  contactWhatsapp: string;
  contactTelegram: string;
  portfolioAssetIds: string[];
}): TorahEventProvider {
  const packages: EventPackageTier[] = [
    {
      id: `pkg-${Date.now()}-a`,
      tierName: 'Basic',
      priceUSD: Math.max(100, params.basicPriceUSD || 500),
      summary: 'Standard Hachnasat Sefer Torah ceremony package.',
      durationHours: '2.5 hrs',
    },
    {
      id: `pkg-${Date.now()}-b`,
      tierName: 'Classic',
      priceUSD: Math.max(200, params.classicPriceUSD || 1100),
      summary: 'Full procession & synagogue celebration coverage.',
      durationHours: '4 hrs',
    },
  ];
  if (params.vipPriceUSD > 0) {
    packages.push({
      id: `pkg-${Date.now()}-c`,
      tierName: 'VIP Royal Procession',
      priceUSD: params.vipPriceUSD,
      summary: 'Complete royal ceremony production with extended hours.',
      durationHours: '6 hrs',
    });
  }

  return {
    id: `evt-${Date.now()}`,
    businessName: params.businessName.trim(),
    category: params.category,
    serviceCities: params.serviceCities.length > 0 ? params.serviceCities : ['Jerusalem'],
    description: params.description.trim(),
    leadTimeLabel: params.leadTimeLabel.trim() || '7–14 days',
    ratingDemo: 5.0,
    reviewsCountDemo: 1,
    availableDates: ['2027-01-15', '2027-02-10', '2027-03-05'],
    packages,
    contactWhatsapp: params.contactWhatsapp.trim() || 'https://wa.me/972500000000',
    contactTelegram: params.contactTelegram.trim() || 'https://t.me/kedushavault_demo',
    portfolioAssetIds: params.portfolioAssetIds,
    escrowEligible: true,
    verifiedDemo: false,
    createdAt: new Date().toISOString(),
  };
}
