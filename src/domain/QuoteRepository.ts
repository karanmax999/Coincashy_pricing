import { ClientProfile, VolumeTierDef, SettlementRailOption, RfqQuote, AuditLogEntry, UserRole } from './types';

export const SEED_CLIENTS: ClientProfile[] = [
  {
    id: 'cl-001',
    clientCode: 'ALPHA-CORP-PL',
    name: 'Alpha Capital Sp. z o.o.',
    entityType: 'Institutional Fund',
    jurisdiction: 'Poland (EU)',
    kycStatus: 'VERIFIED',
    kybStatus: 'VERIFIED',
    riskLevel: 'LOW',
    maxTicketUsd: 5_000_000,
    contactEmail: 'otc@alphacapital.pl',
    telegramHandle: '@alpha_treasury_desk',
    notes: 'Primary Polish institutional trading counterparty'
  },
  {
    id: 'cl-002',
    clientCode: 'BERLIN-PAY-DE',
    name: 'FinTech Direct GmbH',
    entityType: 'Payment Provider',
    jurisdiction: 'Germany (EU)',
    kycStatus: 'VERIFIED',
    kybStatus: 'VERIFIED',
    riskLevel: 'LOW',
    maxTicketUsd: 10_000_000,
    contactEmail: 'settlement@fintechdirect.de',
    telegramHandle: '@fintech_berlin_settle'
  },
  {
    id: 'cl-003',
    clientCode: 'OASIS-FAMILY-AE',
    name: 'Oasis Wealth Capital Ltd',
    entityType: 'Family Office',
    jurisdiction: 'United Arab Emirates',
    kycStatus: 'VERIFIED',
    kybStatus: 'IN_REVIEW',
    riskLevel: 'MEDIUM',
    maxTicketUsd: 2_500_000,
    contactEmail: 'desk@oasiswealth.ae',
    telegramHandle: '@oasis_family_office',
    notes: 'KYB annual re-verification in progress'
  },
  {
    id: 'cl-004',
    clientCode: 'ANDES-MINING-AR',
    name: 'Andes Minerals & Energy SA',
    entityType: 'Corporate Treasury',
    jurisdiction: 'Argentina',
    kycStatus: 'PENDING',
    kybStatus: 'ACTION_REQUIRED',
    riskLevel: 'HIGH',
    maxTicketUsd: 500_000,
    contactEmail: 'fx@andesenergy.com.ar',
    telegramHandle: '@andes_minerals_otc',
    notes: 'Restricted jurisdiction parallel-market settlement'
  },
  {
    id: 'cl-005',
    clientCode: 'VIP-INDIVIDUAL-UK',
    name: 'Lord Arthur Vance',
    entityType: 'High-Net-Worth',
    jurisdiction: 'United Kingdom',
    kycStatus: 'ENHANCED_DUE_DILIGENCE',
    kybStatus: 'EXEMPT',
    riskLevel: 'MEDIUM',
    maxTicketUsd: 1_000_000,
    contactEmail: 'vance.holdings@mayfairtrust.co.uk',
    telegramHandle: '@avance_private'
  }
];

export const DEFAULT_VOLUME_TIERS: VolumeTierDef[] = [
  { id: 'tier-1', tierIndex: 0, label: 'Below $100K', minUsd: 0, maxUsd: 100_000, defaultSpreadBps: 40 },
  { id: 'tier-2', tierIndex: 1, label: '$100K–$500K', minUsd: 100_000, maxUsd: 500_000, defaultSpreadBps: 25 },
  { id: 'tier-3', tierIndex: 2, label: '$500K–$1M', minUsd: 500_000, maxUsd: 1_000_000, defaultSpreadBps: 20 },
  { id: 'tier-4', tierIndex: 3, label: '$1M–$10M', minUsd: 1_000_000, maxUsd: 10_000_000, defaultSpreadBps: 15 },
  { id: 'tier-5', tierIndex: 4, label: 'Above $10M', minUsd: 10_000_000, maxUsd: Infinity, defaultSpreadBps: 10 }
];

export const SETTLEMENT_RAILS_CATALOG: SettlementRailOption[] = [
  { id: 'rail-elixir', code: 'EXPRESS_ELIXIR', name: 'Express Elixir / KIR', currency: 'PLN', countryCode: 'PL', railType: 'Instant', settlementSpeed: 'Instant 24/7 (seconds)', feeFixedUsd: 5, feeBps: 0 },
  { id: 'rail-sepa-inst', code: 'SEPA_INSTANT', name: 'SEPA Instant Credit Transfer', currency: 'EUR', countryCode: 'EU', railType: 'Instant', cutoffTimeUtc: '24/7', settlementSpeed: 'Instant (~10 sec)', feeFixedUsd: 3, feeBps: 0 },
  { id: 'rail-sepa-std', code: 'SEPA_STD', name: 'SEPA Regular Clearing', currency: 'EUR', countryCode: 'EU', railType: 'Local Clearing', cutoffTimeUtc: '14:30 UTC', settlementSpeed: 'Same business day', feeFixedUsd: 0, feeBps: 0 },
  { id: 'rail-fedwire', code: 'FEDWIRE', name: 'Fedwire Funds Service', currency: 'USD', countryCode: 'US', railType: 'RTGS', cutoffTimeUtc: '21:00 UTC', settlementSpeed: 'Same day (1–2 hrs)', feeFixedUsd: 25, feeBps: 0 },
  { id: 'rail-ach', code: 'ACH_SAME_DAY', name: 'Same Day ACH', currency: 'USD', countryCode: 'US', railType: 'Local Clearing', cutoffTimeUtc: '17:00 UTC', settlementSpeed: 'Same day', feeFixedUsd: 2, feeBps: 0 },
  { id: 'rail-faster-pay', code: 'FASTER_PAYMENTS', name: 'UK Faster Payments', currency: 'GBP', countryCode: 'GB', railType: 'Instant', settlementSpeed: 'Instant (~15 sec)', feeFixedUsd: 2, feeBps: 0 },
  { id: 'rail-chaps', code: 'CHAPS', name: 'CHAPS Sterling RTGS', currency: 'GBP', countryCode: 'GB', railType: 'RTGS', cutoffTimeUtc: '15:00 UTC', settlementSpeed: 'Same day', feeFixedUsd: 20, feeBps: 0 },
  { id: 'rail-uaefts', code: 'UAEFTS', name: 'UAEFTS Central Bank Rail', currency: 'AED', countryCode: 'AE', railType: 'RTGS', cutoffTimeUtc: '14:00 UTC', settlementSpeed: 'Same day', feeFixedUsd: 10, feeBps: 0 },
  { id: 'rail-pix', code: 'PIX_BACEN', name: 'PIX Central Bank Rail', currency: 'BRL', countryCode: 'BR', railType: 'Instant', settlementSpeed: 'Instant 24/7', feeFixedUsd: 1, feeBps: 0 },
  { id: 'rail-crypto-trc20', code: 'TRON_TRC20', name: 'Tron Network (TRC20)', currency: 'USDT', countryCode: 'CRYPTO', railType: 'Blockchain Network', settlementSpeed: 'Instant (1–3 min)', feeFixedUsd: 2, feeBps: 0 },
  { id: 'rail-crypto-erc20', code: 'ETH_ERC20', name: 'Ethereum Mainnet (ERC20)', currency: 'USDT', countryCode: 'CRYPTO', railType: 'Blockchain Network', settlementSpeed: '2–5 mins (12 confirmations)', feeFixedUsd: 15, feeBps: 0 },
  { id: 'rail-crypto-btc', code: 'BTC_NATIVE', name: 'Bitcoin Native (SegWit)', currency: 'BTC', countryCode: 'CRYPTO', railType: 'Blockchain Network', settlementSpeed: '10–30 mins (2 confirmations)', feeFixedUsd: 10, feeBps: 0 },
  { id: 'rail-crypto-internal', code: 'INTERNAL_BOOK', name: 'Coincashy Internal Ledger Transfer', currency: 'ALL', countryCode: 'CRYPTO', railType: 'Instant', settlementSpeed: 'Immediate (0 sec)', feeFixedUsd: 0, feeBps: 0 }
];

export class QuoteRepository {
  private static quotes: RfqQuote[] = [];
  private static auditLogs: AuditLogEntry[] = [];
  private static tiers: VolumeTierDef[] = [...DEFAULT_VOLUME_TIERS];
  private static clients: ClientProfile[] = [...SEED_CLIENTS];
  private static rails: SettlementRailOption[] = [...SETTLEMENT_RAILS_CATALOG];
  private static isInitialized = false;

  public static initialize(): void {
    if (this.isInitialized) return;
    try {
      const storedQuotes = localStorage.getItem('coincashy_quotes');
      if (storedQuotes) this.quotes = JSON.parse(storedQuotes);

      const storedLogs = localStorage.getItem('coincashy_audit_logs');
      if (storedLogs) this.auditLogs = JSON.parse(storedLogs);

      const storedTiers = localStorage.getItem('coincashy_tiers');
      if (storedTiers) this.tiers = JSON.parse(storedTiers);
    } catch (e) {
      console.warn('Storage read failed, using memory state:', e);
    }
    this.isInitialized = true;
  }

  public static generateQuoteId(): string {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const rnd = Math.floor(100000 + Math.random() * 900000);
    return `CC-${yyyy}${mm}${dd}-${rnd}`;
  }

  public static getAllQuotes(): RfqQuote[] {
    this.initialize();
    return [...this.quotes];
  }

  public static saveQuote(quote: RfqQuote, action: AuditLogEntry['action'], userRole: UserRole, userName: string, note?: string): void {
    this.initialize();
    const idx = this.quotes.findIndex(q => q.id === quote.id);
    if (idx >= 0) {
      this.quotes[idx] = quote;
    } else {
      this.quotes.unshift(quote);
    }

    this.addAuditLog({
      id: 'log-' + Math.random().toString(36).substring(2, 9),
      quoteId: quote.id,
      userRole,
      userName,
      action,
      details: note || `Quote ${quote.id} updated to status ${quote.status}`,
      timestamp: new Date().toISOString()
    });

    this.persist();
  }

  public static addAuditLog(entry: AuditLogEntry): void {
    this.initialize();
    this.auditLogs.unshift(entry);
    this.persist();
  }

  public static getAuditLogs(quoteId?: string): AuditLogEntry[] {
    this.initialize();
    if (!quoteId) return [...this.auditLogs];
    return this.auditLogs.filter(l => l.quoteId === quoteId);
  }

  public static getClients(): ClientProfile[] {
    return [...this.clients];
  }

  public static getVolumeTiers(): VolumeTierDef[] {
    this.initialize();
    return [...this.tiers];
  }

  public static updateTierSpread(tierId: string, newSpreadBps: number, userRole: UserRole, userName: string): void {
    this.initialize();
    const t = this.tiers.find(x => x.id === tierId);
    if (t) {
      const oldBps = t.defaultSpreadBps;
      t.defaultSpreadBps = newSpreadBps;
      this.addAuditLog({
        id: 'log-' + Math.random().toString(36).substring(2, 9),
        quoteId: 'GLOBAL_CONFIG',
        userRole,
        userName,
        action: 'SPREAD_ADJUSTED',
        details: `Default spread for tier "${t.label}" adjusted from ${oldBps} bps to ${newSpreadBps} bps`,
        timestamp: new Date().toISOString()
      });
      this.persist();
    }
  }

  public static getRailsForCurrency(currency: string): SettlementRailOption[] {
    const matched = this.rails.filter(r => r.currency === currency || r.currency === 'ALL');
    return matched.length > 0 ? matched : this.rails;
  }

  private static persist(): void {
    try {
      localStorage.setItem('coincashy_quotes', JSON.stringify(this.quotes.slice(0, 100)));
      localStorage.setItem('coincashy_audit_logs', JSON.stringify(this.auditLogs.slice(0, 200)));
      localStorage.setItem('coincashy_tiers', JSON.stringify(this.tiers));
    } catch (e) {
      console.warn('Storage persist error:', e);
    }
  }
}
