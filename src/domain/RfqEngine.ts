import { ClientProfile, FlowType, RateSnapshot, SettlementRailOption, RfqQuote, VolumeTierDef, ComplianceFlag, UserRole } from './types';
import { QuoteRepository } from './QuoteRepository';
import { COUNTRIES } from '../data/countryData';

export interface RfqCalculationParams {
  quoteId?: string;
  client: ClientProfile;
  flow: FlowType;
  sourceCurrency: string;
  targetCurrency: string;
  sourceAmount: number;
  rateSnapshot: RateSnapshot;
  rail: SettlementRailOption;
  customDeskSpreadBps?: number;
  traderMarginBps: number;
  userRole: UserRole;
  userName: string;
  status?: RfqQuote['status'];
  expiresAt?: string | null;
}

export class RfqEngine {
  public static calculateRfq(params: RfqCalculationParams): RfqQuote {
    const {
      quoteId = QuoteRepository.generateQuoteId(),
      client,
      flow,
      sourceCurrency,
      targetCurrency,
      sourceAmount,
      rateSnapshot,
      rail,
      traderMarginBps,
      userRole,
      userName,
      status = 'INDICATIVE',
      expiresAt = null
    } = params;

    // Calculate USD notional
    const notionalUsd = sourceAmount * rateSnapshot.sourceUsdRate;

    // Resolve volume tier
    const tiers = QuoteRepository.getVolumeTiers();
    const activeTier = this.resolveVolumeTier(notionalUsd, tiers);

    // Spread determination
    const deskSpreadBps = params.customDeskSpreadBps !== undefined
      ? params.customDeskSpreadBps
      : this.resolveDefaultSpreadBps(flow, sourceCurrency, targetCurrency, activeTier);

    const totalFeeBps = deskSpreadBps + traderMarginBps;
    const allInFeePercent = Math.max(0, totalFeeBps / 100);

    // Rail fee
    const railFeeUsd = rail.feeFixedUsd;
    const railFeeTarget = rateSnapshot.targetUsdRate > 0 ? railFeeUsd / rateSnapshot.targetUsdRate : 0;
    const railFeePercent = notionalUsd > 0 ? (railFeeUsd / notionalUsd) * 100 : 0;

    // Conversion math
    const grossTargetAmount = sourceAmount * rateSnapshot.midMarketRate;
    const feeAmountTarget = grossTargetAmount * (allInFeePercent / 100);
    const clientNetPayout = Math.max(0, grossTargetAmount - feeAmountTarget - railFeeTarget);
    const finalClientRate = sourceAmount > 0 ? clientNetPayout / sourceAmount : 0;

    // Desk expected revenue
    const spreadRevenueUsd = notionalUsd * (allInFeePercent / 100);
    const deskExpectedRevUsd = spreadRevenueUsd;

    // Compliance evaluation
    const complianceFlags = this.evaluateCompliance(client, sourceCurrency, targetCurrency, notionalUsd);
    const requiresManagerApproval = traderMarginBps < -25 || notionalUsd >= 1_000_000;

    // Expiry calculation
    const now = new Date();
    let computedExpiresAt = expiresAt;
    let secondsRemaining: number | null = null;

    if (status === 'FIRM') {
      if (!computedExpiresAt) {
        computedExpiresAt = new Date(now.getTime() + 30_000).toISOString();
      }
      const expDate = new Date(computedExpiresAt);
      secondsRemaining = Math.max(0, Math.ceil((expDate.getTime() - now.getTime()) / 1000));
    } else if (status === 'INDICATIVE' && !computedExpiresAt) {
      computedExpiresAt = new Date(now.getTime() + 900_000).toISOString(); // 15 min
    }

    const pair = `${sourceCurrency} / ${targetCurrency}`;
    const side = flow === 'crypto_to_fiat' ? 'SELL' : 'BUY';

    return {
      id: quoteId,
      clientId: client.id,
      client,
      flow,
      pair,
      side,
      sourceCurrency,
      targetCurrency,
      sourceAmount,
      targetAmount: grossTargetAmount,
      notionalUsd,
      tier: activeTier,
      midMarketRate: rateSnapshot.midMarketRate,
      deskSpreadBps,
      traderMarginBps,
      railFeeUsd,
      railFeePercent,
      allInFeePercent,
      finalClientRate,
      clientNetPayout,
      deskExpectedRevUsd,
      status: secondsRemaining === 0 && status === 'FIRM' ? 'EXPIRED' : status,
      createdAt: now.toISOString(),
      expiresAt: computedExpiresAt,
      secondsRemaining,
      rateSource: rateSnapshot.rateSource,
      rateTimestamp: rateSnapshot.fetchedAt.toISOString(),
      isRateStale: rateSnapshot.isStale,
      staleWarning: rateSnapshot.staleWarning,
      rail,
      deliveryEstimate: rail.settlementSpeed,
      complianceFlags,
      requiresManagerApproval,
      managerApproved: false,
      createdByRole: userRole,
      createdByName: userName
    };
  }

  private static resolveVolumeTier(notionalUsd: number, tiers: VolumeTierDef[]): VolumeTierDef {
    for (let i = tiers.length - 1; i >= 0; i--) {
      if (notionalUsd >= tiers[i].minUsd) {
        return tiers[i];
      }
    }
    return tiers[0];
  }

  private static resolveDefaultSpreadBps(
    flow: FlowType,
    sourceCurrency: string,
    targetCurrency: string,
    tier: VolumeTierDef
  ): number {
    const sourceCountry = COUNTRIES.find(c => c.code === sourceCurrency);
    const targetCountry = COUNTRIES.find(c => c.code === targetCurrency);

    if (flow === 'fiat_to_crypto' && sourceCountry) {
      return Math.round(sourceCountry.fiatToCryptoTiers[tier.tierIndex] * 100);
    }
    if (flow === 'crypto_to_fiat' && targetCountry) {
      return Math.round(targetCountry.cryptoToFiatTiers[tier.tierIndex] * 100);
    }
    if (flow === 'crypto_to_crypto') {
      const isBothStable = (sourceCurrency === 'USDT' || sourceCurrency === 'USDC') &&
                           (targetCurrency === 'USDT' || targetCurrency === 'USDC');
      return isBothStable ? [15, 10, 8, 5, 3][tier.tierIndex] : [35, 25, 20, 15, 10][tier.tierIndex];
    }
    if (flow === 'fiat_to_fiat') {
      const feeA = sourceCountry ? sourceCountry.fiatToFiatTiers[tier.tierIndex] : 0.40;
      const feeB = targetCountry ? targetCountry.fiatToFiatTiers[tier.tierIndex] : 0.40;
      return Math.round(Math.max(feeA, feeB) * 100);
    }

    return tier.defaultSpreadBps;
  }

  private static evaluateCompliance(
    client: ClientProfile,
    sourceCurrency: string,
    targetCurrency: string,
    notionalUsd: number
  ): ComplianceFlag[] {
    const flags: ComplianceFlag[] = [];
    const restrictedCodes = ['ARS', 'NGN', 'KES', 'EGP', 'VND', 'PKR'];

    if (restrictedCodes.includes(sourceCurrency) || restrictedCodes.includes(targetCurrency)) {
      flags.push({
        code: 'RESTRICTED_CURRENCY',
        severity: 'WARNING',
        message: 'Restricted currency corridor subject to local central bank capital controls.'
      });
    }

    if (client.kybStatus !== 'VERIFIED') {
      flags.push({
        code: 'MISSING_KYB',
        severity: client.kybStatus === 'ACTION_REQUIRED' ? 'BLOCKING' : 'WARNING',
        message: `Counterparty KYB status is ${client.kybStatus}. Operations review required before settlement.`
      });
    }

    if (client.riskLevel === 'HIGH' || client.riskLevel === 'PROHIBITED') {
      flags.push({
        code: 'HIGH_RISK_JURISDICTION',
        severity: 'BLOCKING',
        message: `High risk jurisdiction classification (${client.jurisdiction}). Compliance sign-off required.`
      });
    }

    if (notionalUsd > client.maxTicketUsd) {
      flags.push({
        code: 'EXCEEDS_CLIENT_LIMIT',
        severity: 'BLOCKING',
        message: `Trade notional ($${Math.round(notionalUsd).toLocaleString()}) exceeds counterparty single-ticket limit ($${client.maxTicketUsd.toLocaleString()}).`
      });
    } else if (notionalUsd >= 1_000_000) {
      flags.push({
        code: 'LARGE_TICKET_APPROVAL',
        severity: 'WARNING',
        message: 'Large ticket exceeding $1,000,000 USD notional. Head of Desk approval required.'
      });
    }

    return flags;
  }
}
