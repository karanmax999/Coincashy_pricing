import React from 'react';
import { ArrowLeftRight } from 'lucide-react';
import { FlowType, CountryConfig, CryptoAsset } from '../domain/types';

interface CurrencyPairProps {
  flow: FlowType;
  sourceCode: string;
  targetCode: string;
  countries: CountryConfig[];
  cryptoAssets: CryptoAsset[];
  onSourceChange: (code: string) => void;
  onTargetChange: (code: string) => void;
  onSwap: () => void;
}

export const CurrencyPair: React.FC<CurrencyPairProps> = ({
  flow, sourceCode, targetCode, countries, cryptoAssets, onSourceChange, onTargetChange, onSwap
}) => {
  const isSourceCrypto = flow === 'crypto_to_fiat' || flow === 'crypto_to_crypto';
  const isTargetCrypto = flow === 'fiat_to_crypto' || flow === 'crypto_to_crypto';

  return (
    <div className="glass-panel" style={{ padding: '16px', marginBottom: '20px' }}>
      <div className="currency-grid">
        <div>
          <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 600, color: 'var(--dim)', textTransform: 'uppercase', marginBottom: '6px' }}>
            Source Currency ({isSourceCrypto ? 'Crypto' : 'Fiat / Country'})
          </label>
          <select
            value={sourceCode}
            onChange={e => onSourceChange(e.target.value)}
            style={{ width: '100%', height: '46px', padding: '0 12px', background: 'var(--vault-3)', border: '1px solid var(--line-strong)', borderRadius: '10px', color: '#FFFFFF', fontWeight: 600, outline: 'none' }}
          >
            {isSourceCrypto ? (
              cryptoAssets.map(c => <option key={c.symbol} value={c.symbol}>{c.symbol} - {c.name}</option>)
            ) : (
              countries.map(c => <option key={c.code} value={c.code}>{c.flag} {c.country} ({c.code}) - {c.class}</option>)
            )}
          </select>
        </div>

        <button
          type="button"
          onClick={onSwap}
          className="currency-swap-btn"
          title="Swap source and target"
          style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--vault-4)', border: '1px solid var(--line-strong)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all 0.15s ease' }}
        >
          <ArrowLeftRight size={16} color="var(--gold)" />
        </button>

        <div>
          <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 600, color: 'var(--dim)', textTransform: 'uppercase', marginBottom: '6px' }}>
            Target Currency ({isTargetCrypto ? 'Crypto' : 'Fiat / Country'})
          </label>
          <select
            value={targetCode}
            onChange={e => onTargetChange(e.target.value)}
            style={{ width: '100%', height: '46px', padding: '0 12px', background: 'var(--vault-3)', border: '1px solid var(--line-strong)', borderRadius: '10px', color: '#FFFFFF', fontWeight: 600, outline: 'none' }}
          >
            {isTargetCrypto ? (
              cryptoAssets.map(c => <option key={c.symbol} value={c.symbol}>{c.symbol} - {c.name}</option>)
            ) : (
              countries.map(c => <option key={c.code} value={c.code}>{c.flag} {c.country} ({c.code}) - {c.class}</option>)
            )}
          </select>
        </div>
      </div>
    </div>
  );
};
