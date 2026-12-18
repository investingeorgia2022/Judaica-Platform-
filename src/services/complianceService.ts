import type { CustomsCorridor, TaxReceiptDraft, TaxReceiptJurisdiction } from '../types';

import { convertFromUSD } from '../utils/currency';

export const IL_SEC46_2026_MIN_ILS = 207;
export const IL_SEC46_2026_MAX_ILS = 10_354_816;
export const IL_SEC46_INDIVIDUAL_RATE = 0.35;
export const IL_SEC46_CORPORATE_RATE = 0.23;
export const IL_SEC46_INCOME_CAP_PERCENT = 30;

export type Sec46DonorType = 'individual' | 'corporate';

export interface IsraelSec46Evaluation {
  amountUSD: number;
  amountILS: number;
  ilsRate: number;
  donorType: Sec46DonorType;
  creditRate: number;
  eligible: boolean;
  reason?: 'below_min' | 'above_max';
  estimatedCreditUSD: number;
  estimatedCreditILS: number;
  incomeCapAdvisory: string;
}

export function isAnonymousOrBlankDonor(donorName: string, donorIdOrCompanyNumber: string): boolean {
  const cleanName = donorName.trim().toLowerCase();
  const cleanId = donorIdOrCompanyNumber.trim().toLowerCase();
  if (!cleanName || !cleanId) return true;
  const blockedTokens = new Set(['anonymous', 'anon', 'אנונימי', 'n/a', 'none', 'unknown']);
  return blockedTokens.has(cleanName) || blockedTokens.has(cleanId);
}

export function evaluateIsraelSec46Credit(
  amountUSD: number,
  donorType: Sec46DonorType = 'individual'
): IsraelSec46Evaluation {
  const safeUSD = Math.max(0, Number.isFinite(amountUSD) ? amountUSD : 0);
  const ilsRate = Math.max(0.01, convertFromUSD(1, 'ILS'));
  const amountILS = Math.round(safeUSD * ilsRate * 100) / 100;
  const creditRate =
    donorType === 'corporate' ? IL_SEC46_CORPORATE_RATE : IL_SEC46_INDIVIDUAL_RATE;

  let reason: IsraelSec46Evaluation['reason'];
  if (amountILS < IL_SEC46_2026_MIN_ILS) {
    reason = 'below_min';
  } else if (amountILS > IL_SEC46_2026_MAX_ILS) {
    reason = 'above_max';
  }

  const eligible = !reason;
  const estimatedCreditUSD = eligible ? Math.round(safeUSD * creditRate * 100) / 100 : 0;
  const estimatedCreditILS = eligible ? Math.round(amountILS * creditRate * 100) / 100 : 0;

  return {
    amountUSD: safeUSD,
    amountILS,
    ilsRate,
    donorType,
    creditRate,
    eligible,
    reason,
    estimatedCreditUSD,
    estimatedCreditILS,
    incomeCapAdvisory: `Israeli Sec. 46 tax credit is capped at ${IL_SEC46_INCOME_CAP_PERCENT}% of annual taxable income (excess carries forward up to 3 tax years).`,
  };
}

export function computeIsraelSec46TaxCreditUSD(
  amountUSD: number,
  donorType: Sec46DonorType = 'individual'
): number {
  return evaluateIsraelSec46Credit(amountUSD, donorType).estimatedCreditUSD;
}

export function createTaxReceiptDraft(params: {
  jurisdiction: TaxReceiptJurisdiction;
  organizationName: string;
  organizationRegOrEin: string;
  donorName: string;
  donorIdOrCompanyNumber: string;
  donorType?: Sec46DonorType;
  amountUSD: number;
  paymentMethod: TaxReceiptDraft['paymentMethod'];
  postDatedCheckDue?: string;
  postDatedCheckBankRef?: string;
  noGoodsServicesProvided: boolean;
  nonCashDescription?: string;
}): TaxReceiptDraft {
  const now = new Date();
  const isIsrael = params.jurisdiction === 'il_sec46_2026';
  const donorType = params.donorType ?? 'individual';

  if (isIsrael) {
    if (isAnonymousOrBlankDonor(params.donorName, params.donorIdOrCompanyNumber)) {
      throw new Error('SEC46_DONOR_IDENTITY_REQUIRED');
    }
    const sec46Eval = evaluateIsraelSec46Credit(params.amountUSD, donorType);
    if (!sec46Eval.eligible) {
      throw new Error(
        sec46Eval.reason === 'below_min' ? 'SEC46_BELOW_MINIMUM_ILS' : 'SEC46_ABOVE_MAXIMUM_ILS'
      );
    }
  }

  const seq = Math.floor(1000 + Math.random() * 8999);
  return {
    id: `TAX-DRAFT-${Date.now().toString().slice(-5)}`,
    jurisdiction: params.jurisdiction,
    organizationName: params.organizationName.trim(),
    organizationRegOrEin: params.organizationRegOrEin.trim(),
    donorName: params.donorName.trim(),
    donorIdOrCompanyNumber: params.donorIdOrCompanyNumber.trim(),
    receiptNumber: isIsrael ? `KV-SEC46-2026-${seq}` : `US-501C3-2026-${seq}`,
    donationDate: now.toISOString().slice(0, 10),
    amountUSD: params.amountUSD,
    paymentMethod: params.paymentMethod,
    postDatedCheckDue:
      params.paymentMethod === 'check_postdated' ? params.postDatedCheckDue : undefined,
    postDatedCheckBankRef:
      params.paymentMethod === 'check_postdated' ? params.postDatedCheckBankRef : undefined,
    taxAuthorityAllocationPlaceholder: isIsrael
      ? `מספר רישום · ITA-2026-PENDING-${seq} (${donorType === 'corporate' ? '23% ח"פ' : '35% יחיד'})`
      : `IRS-501c3-SUBSTANTIATION-${seq}`,
    noGoodsServicesProvided: params.noGoodsServicesProvided,
    nonCashDescription: params.nonCashDescription?.trim() || undefined,
    estimatedCreditUSD: isIsrael ? computeIsraelSec46TaxCreditUSD(params.amountUSD, donorType) : 0,
    createdAt: now.toISOString(),
  };
}

export interface CustomsCorridorGuidance {
  corridor: CustomsCorridor;
  routeLabel: string;
  recommendedCourierMode: string;
  suggestedHsReviewNotes: string[];
  vatDutyNote: string;
  requiredDocs: string[];
}

export function getCustomsCorridorGuidance(corridor: CustomsCorridor): CustomsCorridorGuidance {
  switch (corridor) {
    case 'il_to_ge':
      return {
        corridor,
        routeLabel: 'Israel → Georgia (Tbilisi / Batumi)',
        recommendedCourierMode: 'Hand-Carry Courier for Scrolls · Insured DHL Express for Silver',
        suggestedHsReviewNotes: [
          'HS 4901 / 9705 review for handwritten religious parchment scrolls (verify exact tariff class with licensed broker)',
          'HS 7114.11 review for 925 sterling silver Judaica articles (Mezuzah/Megillah cases, Kiddush goblets)',
        ],
        vatDutyNote:
          'Georgian import VAT (typically 18% above de minimis threshold) applies unless qualifying institutional/charitable exemption is approved by Georgian Revenue Service.',
        requiredDocs: [
          'Commercial Invoice with itemized USD/GEL declared values',
          'Sofer Certificate of Kashrut / Artisan Origin Statement',
          'Non-Animal Wildlife / CITES note for goat/calfskin parchment or kosher shofar horn',
          'Insurance Valuation Summary (from Module G)',
        ],
      };
    case 'il_to_eu':
      return {
        corridor,
        routeLabel: 'Israel → European Union',
        recommendedCourierMode: 'Insured Express Air / Armored Hand-Carry for Sefer Torah',
        suggestedHsReviewNotes: [
          'Verify EU TARIC / HS 4901 & 7114 codes prior to export via EORI-registered customs broker',
          'Pre-register destination VAT / IOSS or institutional religious-artifact exemption forms',
        ],
        vatDutyNote:
          'EU Member State import VAT ranges ~19–25% plus applicable customs duties; synagogues should file institutional cultural/religious relief paperwork beforehand.',
        requiredDocs: [
          'Commercial Invoice + EORI Recipient Number',
          'Israel Export Certificate of Origin',
          'Craft & Hallmark Assay Declaration (925 Sterling)',
        ],
      };
    case 'il_to_us':
      return {
        corridor,
        routeLabel: 'Israel → United States',
        recommendedCourierMode: 'Hand-Carry Courier for Sefer Torah · FedEx/DHL Priority for Small Parcels',
        suggestedHsReviewNotes: [
          'Verify US HTS classification (Subheading 9810.00 religious articles / Chapter 49 manuscripts / Chapter 71 silverware)',
          'High-value shipments > $2,500 USD require Formal CBP Entry',
        ],
        vatDutyNote:
          'No federal VAT; verify state use-tax & CBP religious-institution duty relief (Form CBP 3311 / 9810.00 eligibility via licensed broker).',
        requiredDocs: [
          'Commercial Invoice + CBP Importer EIN / SSN',
          'Written Consignor Declaration confirming handcrafted ritual nature',
          'Hand-Carry Passenger Letter if escorting a Sefer Torah in cabin',
        ],
      };
    case 'ge_to_il':
      return {
        corridor,
        routeLabel: 'Georgia → Israel (Inspection / Return / Sale)',
        recommendedCourierMode: 'Temporary Export Carnet (Inspection Return) or Insured Air Courier',
        suggestedHsReviewNotes: [
          'Declare "Temporary Export for Sofer Inspection & Repair" if the scroll returns to Georgia to prevent double taxation',
          'Verify Israel Tax Authority VAT (18% standard) rules with an Israeli customs agent',
        ],
        vatDutyNote:
          'Israeli import VAT applies on permanent commercial purchases; temporary repair/inspection returns require pre-logged serial photo registry.',
        requiredDocs: [
          'Pro-Forma / Commercial Invoice stating purpose (Sale vs. Temporary Magiah Inspection)',
          'Registry SHA-256 Digest & Item Photos for Re-Entry Proof',
        ],
      };
    case 'us_eu_to_il':
      return {
        corridor,
        routeLabel: 'US / EU → Israel',
        recommendedCourierMode: 'Hand-Carry Courier for Scrolls · Insured DHL/FedEx Vault',
        suggestedHsReviewNotes: [
          'Coordinate with Israeli Meches (Customs) broker on permanent import vs. returning antique family heirloom',
        ],
        vatDutyNote:
          'Confirm current Israeli VAT & Oleh/charitable organization exemption documentation before dispatch.',
        requiredDocs: [
          'Commercial Invoice + Heirloom / Provenance Certificate',
          'Insured Courier Waybill + Registry Hash Printout',
        ],
      };
  }
}
