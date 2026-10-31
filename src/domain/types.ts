export type UserRole = 'TRADER' | 'SALES' | 'COMPLIANCE' | 'ADMIN';

export type KycStatus = 'VERIFIED' | 'PENDING' | 'ENHANCED_DUE_DILIGENCE' | 'REJECTED' | 'EXPIRED';
export type KybStatus = 'VERIFIED' | 'IN_REVIEW' | 'ACTION_REQUIRED' | 'EXEMPT' | 'NOT_SUBMITTED';
export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'PROHIBITED';

export type FlowType = 'fiat_to_crypto' | 'crypto_to_fiat' | 'crypto_to_crypto' | 'fiat_to_fiat';

export type QuoteStatus = 
  | 'DRAFT'
  | 'INDICATIVE'
  | 'SENT'
  | 'FIRM'
  | 'ACCEPTED'
  | 'SETTLING'
  | 'COMPLETED'
  | 'EXPIRED'
  | 'CANCELLED';

export type RateSourceType = 
  | 'FRANKFURTER'
  | 'COINGECKO'
  | 'LP_OVERRIDE'
  | 'MANUAL_OVERRIDE'
  | 'BENCHMARK_ECB';

export type LiquidityClass = 'Major' | 'Liquid' | 'Emerging' | 'Restricted';

export type VolumeTierIndex = 0 | 1 | 2 | 3 | 4;

export interface CountryConfig {
  country: string;
  code: string;
  class: LiquidityClass;
  perUsd: number | null;
  perEur: number | null;
  fiatToCryptoTiers: [number, number, number, number, number];
  cryptoToFiatTiers: [number, number, number, number, number];
  fiatToFiatTiers: [number, number, number, number, number];
  rail: string;
  settlementTime: string;
  notes: string;
  flag?: string;
  defaultLpRate?: number;
}

export interface CryptoAsset {
  symbol: string;
  name: string;
  usdRate: number;
  decimals: number;
}

export interface VolumeTierDef {
  id: string;
  index?: VolumeTierIndex;
  tierIndex: number;
  label: string;
  minUsd: number;
  maxUsd: number;
  defaultSpreadBps: number;
}

export interface PricingQuote {
  flow: FlowType;
  sourceAmount: number;
  sourceCurrency: string;
  targetCurrency: string;
  sourceCountry?: CountryConfig;
  targetCountry?: CountryConfig;
  sourceRateUsd: number;
  targetRateUsd: number;
  notionalUsd: number;
  tierIndex: VolumeTierIndex;
  tierLabel: string;
  baseFeePercent: number;
  basisPointsAdj: number;
  effectiveFeePercent: number;
  midExchangeRate: number;
  effectiveExchangeRate: number;
  grossTargetAmount: number;
  feeAmountTarget: number;
  feeAmountUsd: number;
  netTargetAmount: number;
  rail: string;
  settlementTime: string;
  notes: string;
  governingClass: LiquidityClass;
  nextTier?: {
    label: string;
    thresholdUsd: number;
    amountNeededUsd: number;
    potentialFeePercent: number;
  };
}

export interface ClientProfile {
  id: string;
  clientCode: string;
  name: string;
  entityType: 'Institutional Fund' | 'Corporate Treasury' | 'Family Office' | 'High-Net-Worth' | 'Payment Provider';
  jurisdiction: string;
  kycStatus: KycStatus;
  kybStatus: KybStatus;
  riskLevel: RiskLevel;
  maxTicketUsd: number;
  contactEmail: string;
  telegramHandle: string;
  notes?: string;
}


export interface SettlementRailOption {
  id: string;
  code: string;
  name: string;
  currency: string;
  countryCode: string;
  railType: 'Local Clearing' | 'RTGS' | 'Instant' | 'Blockchain Network';
  cutoffTimeUtc?: string;
  settlementSpeed: string;
  feeFixedUsd: number;
  feeBps: number;
}

export interface RateSnapshot {
  sourceCurrency: string;
  targetCurrency: string;
  sourceUsdRate: number; // 1 source = X USD (or units per USD)
  targetUsdRate: number; // 1 target = Y USD
  midMarketRate: number; // 1 source = Z target
  rateSource: RateSourceType;
  fetchedAt: Date;
  expiresAt: Date;
  isStale: boolean;
  staleWarning: string | null;
  frankfurterTimestamp?: string;
  coingeckoTimestamp?: string;
}

export interface ComplianceFlag {
  code: 'RESTRICTED_CURRENCY' | 'MISSING_KYB' | 'HIGH_RISK_JURISDICTION' | 'LARGE_TICKET_APPROVAL' | 'EXCEEDS_CLIENT_LIMIT';
  severity: 'WARNING' | 'BLOCKING';
  message: string;
}

export interface AuditLogEntry {
  id: string;
  quoteId: string;
  userRole: UserRole;
  userName: string;
  action: 'CREATED' | 'STATUS_CHANGE' | 'SPREAD_ADJUSTED' | 'MARGIN_ADJUSTED' | 'LP_OVERRIDE' | 'MANAGER_APPROVED' | 'FIRM_LOCKED' | 'ACCEPTED' | 'CANCELLED';
  details: string;
  timestamp: string;
  metadata?: Record<string, unknown>;
}

export interface RfqQuote {
  id: string; // CC-YYYYMMDD-XXXXXX
  clientId: string;
  client: ClientProfile;
  flow: FlowType;
  pair: string; // e.g. "PLN / USDT"
  side: 'BUY' | 'SELL';
  sourceCurrency: string;
  targetCurrency: string;
  sourceAmount: number;
  targetAmount: number;
  notionalUsd: number;
  
  // Tiers and pricing waterfall
  tier: VolumeTierDef;
  midMarketRate: number;
  deskSpreadBps: number;
  traderMarginBps: number;
  railFeeUsd: number;
  railFeePercent: number;
  allInFeePercent: number;
  finalClientRate: number;
  clientNetPayout: number;
  deskExpectedRevUsd: number;
  
  // Lifecycle & timing
  status: QuoteStatus;
  createdAt: string;
  expiresAt: string | null;
  secondsRemaining: number | null;
  rateSource: RateSourceType;
  rateTimestamp: string;
  isRateStale: boolean;
  staleWarning: string | null;
  
  // Settlement & Compliance
  rail: SettlementRailOption;
  deliveryEstimate: string;
  complianceFlags: ComplianceFlag[];
  requiresManagerApproval: boolean;
  managerApproved: boolean;
  
  // Actors
  createdByRole: UserRole;
  createdByName: string;
}
