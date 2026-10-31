import { RateSourceType, RateSnapshot } from './types';
import { COUNTRIES } from '../data/countryData';

export interface LiveRatesCache {
  fiatPerEur: Record<string, number>;
  fiatPerUsd: Record<string, number>;
  cryptoInUsd: Record<string, number>;
  fetchedAt: Date;
  expiresAt: Date;
  frankfurterDate?: string;
  isStale: boolean;
  staleReason?: string;
}

const CACHE_TTL_MS = 30_000; // 30 seconds cache

// Reliable benchmark fallbacks (ECB 27 Oct 2026 + Hard Pegs)
const FALLBACK_FIAT_PER_USD: Record<string, number> = {
  USD: 1.0,
  EUR: 0.8969,
  GBP: 0.7503,
  CHF: 0.8286,
  PLN: 3.9480,
  CZK: 21.8368,
  HUF: 329.5785,
  RON: 4.7971,
  SEK: 9.9368,
  NOK: 9.3170,
  DKK: 6.7033,
  ISK: 122.3318,
  TRY: 49.7874,
  CAD: 1.4023,
  AUD: 1.4221,
  NZD: 1.7535,
  JPY: 157.8206,
  SGD: 1.2812,
  HKD: 7.8445,
  KRW: 1327.75,
  CNY: 6.6675,
  INR: 95.1242,
  IDR: 18138.60,
  PHP: 63.9937,
  THB: 33.7704,
  MYR: 4.0890,
  ILS: 3.0496,
  MXN: 18.6368,
  BRL: 5.3474,
  ZAR: 16.6487,
  AED: 3.6725,
  SAR: 3.7500,
  QAR: 3.6400,
  BHD: 0.3760,
  OMR: 0.3845,
  KWD: 0.3072,
  ARS: 1220.0,
  NGN: 1650.0,
  KES: 129.5,
  EGP: 48.9,
  VND: 25420.0,
  PKR: 278.5
};

const FALLBACK_CRYPTO_USD: Record<string, number> = {
  USDT: 1.0,
  USDC: 1.0,
  BTC: 84297.67,
  ETH: 2640.35,
  SOL: 154.20
};

export class PriceFeedService {
  private static cachedData: LiveRatesCache | null = null;
  private static fetchPromise: Promise<LiveRatesCache> | null = null;

  public static async getLiveRates(forceRefresh = false): Promise<LiveRatesCache> {
    const now = new Date();

    if (!forceRefresh && this.cachedData && now < this.cachedData.expiresAt) {
      return this.cachedData;
    }

    if (this.fetchPromise) {
      return this.fetchPromise;
    }

    this.fetchPromise = this.fetchFromApis()
      .then(res => {
        this.cachedData = res;
        this.fetchPromise = null;
        return res;
      })
      .catch(err => {
        this.fetchPromise = null;
        console.warn('Live API fetch failed, serving stale or benchmark rate:', err);
        if (this.cachedData) {
          this.cachedData.isStale = true;
          this.cachedData.staleReason = `API rate-limited or unreachable. Serving cached rate from ${this.cachedData.fetchedAt.toLocaleTimeString()}.`;
          return this.cachedData;
        }

        // Return fallback snapshot
        const fallback: LiveRatesCache = {
          fiatPerEur: {},
          fiatPerUsd: { ...FALLBACK_FIAT_PER_USD },
          cryptoInUsd: { ...FALLBACK_CRYPTO_USD },
          fetchedAt: new Date(),
          expiresAt: new Date(Date.now() + CACHE_TTL_MS),
          isStale: true,
          staleReason: 'Offline/Network error. Serving official ECB & LP fallback benchmarks.'
        };
        this.cachedData = fallback;
        return fallback;
      });

    return this.fetchPromise;
  }

  private static async fetchFromApis(): Promise<LiveRatesCache> {
    const now = new Date();
    const expiresAt = new Date(now.getTime() + CACHE_TTL_MS);

    // 1. Fetch Frankfurter (Fiat FX base EUR)
    let frankfurterRates: Record<string, number> = {};
    let frankfurterDate = '';
    try {
      const fRes = await fetch('https://api.frankfurter.dev/v1/latest?base=EUR');
      if (fRes.ok) {
        const fJson = await fRes.json();
        frankfurterRates = fJson.rates || {};
        frankfurterRates['EUR'] = 1.0;
        frankfurterDate = fJson.date || '';
      }
    } catch (e) {
      console.warn('Frankfurter fetch error, using fallbacks:', e);
    }

    // 2. Fetch CoinGecko (Crypto)
    let cryptoPrices: Record<string, number> = { ...FALLBACK_CRYPTO_USD };
    try {
      const cRes = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=tether,usd-coin,bitcoin,ethereum,solana&vs_currencies=usd');
      if (cRes.ok) {
        const cJson = await cRes.json();
        if (cJson.tether?.usd) cryptoPrices['USDT'] = cJson.tether.usd;
        if (cJson['usd-coin']?.usd) cryptoPrices['USDC'] = cJson['usd-coin'].usd;
        if (cJson.bitcoin?.usd) cryptoPrices['BTC'] = cJson.bitcoin.usd;
        if (cJson.ethereum?.usd) cryptoPrices['ETH'] = cJson.ethereum.usd;
        if (cJson.solana?.usd) cryptoPrices['SOL'] = cJson.solana.usd;
      }
    } catch (e) {
      console.warn('CoinGecko fetch error, using fallbacks:', e);
    }

    // Build complete fiatPerUsd mapping
    const eurUsd = frankfurterRates['USD'] || 1.1150;
    const fiatPerUsd: Record<string, number> = { ...FALLBACK_FIAT_PER_USD };
    fiatPerUsd['USD'] = 1.0;
    fiatPerUsd['EUR'] = 1 / eurUsd;

    // Convert Frankfurter EUR rates to USD rates (units of X per 1 USD)
    for (const [code, ratePerEur] of Object.entries(frankfurterRates)) {
      if (code !== 'USD' && code !== 'EUR') {
        fiatPerUsd[code] = ratePerEur / eurUsd;
      }
    }

    // Ensure all 54 matrix countries are present with defaults
    COUNTRIES.forEach(c => {
      if (!fiatPerUsd[c.code]) {
        fiatPerUsd[c.code] = c.perUsd ?? c.defaultLpRate ?? 1.0;
      }
    });

    return {
      fiatPerEur: frankfurterRates,
      fiatPerUsd,
      cryptoInUsd: cryptoPrices,
      fetchedAt: now,
      expiresAt,
      frankfurterDate,
      isStale: false
    };
  }

  public static resolveCrossRate(
    sourceCurrency: string,
    targetCurrency: string,
    rates: LiveRatesCache,
    customOverrides: Record<string, number> = {}
  ): RateSnapshot {
    const isSourceCrypto = ['USDT', 'USDC', 'BTC', 'ETH', 'SOL'].includes(sourceCurrency);
    const isTargetCrypto = ['USDT', 'USDC', 'BTC', 'ETH', 'SOL'].includes(targetCurrency);

    // Resolve USD values
    let sourceUsdRate = 1.0;
    let targetUsdRate = 1.0;
    let sourceRateType: RateSourceType = 'FRANKFURTER';

    if (customOverrides[sourceCurrency] && customOverrides[sourceCurrency] > 0) {
      sourceUsdRate = customOverrides[sourceCurrency];
      sourceRateType = 'LP_OVERRIDE';
    } else if (isSourceCrypto) {
      sourceUsdRate = rates.cryptoInUsd[sourceCurrency] || FALLBACK_CRYPTO_USD[sourceCurrency] || 1.0;
      sourceRateType = 'COINGECKO';
    } else {
      // For fiat: units per 1 USD -> 1 unit = (1 / unitsPerUsd) USD
      const unitsPerUsd = rates.fiatPerUsd[sourceCurrency] || FALLBACK_FIAT_PER_USD[sourceCurrency] || 1.0;
      sourceUsdRate = unitsPerUsd > 0 ? 1 / unitsPerUsd : 1.0;
      sourceRateType = 'FRANKFURTER';
    }

    if (customOverrides[targetCurrency] && customOverrides[targetCurrency] > 0) {
      targetUsdRate = customOverrides[targetCurrency];
      sourceRateType = 'LP_OVERRIDE';
    } else if (isTargetCrypto) {
      targetUsdRate = rates.cryptoInUsd[targetCurrency] || FALLBACK_CRYPTO_USD[targetCurrency] || 1.0;
    } else {
      const unitsPerUsd = rates.fiatPerUsd[targetCurrency] || FALLBACK_FIAT_PER_USD[targetCurrency] || 1.0;
      targetUsdRate = unitsPerUsd > 0 ? 1 / unitsPerUsd : 1.0;
    }

    // Mid Market Rate: 1 Source = how many Target
    const midMarketRate = targetUsdRate > 0 ? sourceUsdRate / targetUsdRate : 1.0;

    return {
      sourceCurrency,
      targetCurrency,
      sourceUsdRate,
      targetUsdRate,
      midMarketRate,
      rateSource: sourceRateType,
      fetchedAt: rates.fetchedAt,
      expiresAt: rates.expiresAt,
      isStale: rates.isStale,
      staleWarning: rates.staleReason || null,
      frankfurterTimestamp: rates.frankfurterDate
    };
  }
}
