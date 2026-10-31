import React from 'react';
import { Copy, Check, Send } from 'lucide-react';
import { PricingQuote } from '../domain/types';

interface QuoteDisplayProps {
  quote: PricingQuote;
  copyFeedback: string | null;
  onCopyQuote: () => void;
  onOpenModal: () => void;
}

export const QuoteDisplay: React.FC<QuoteDisplayProps> = ({ quote, copyFeedback, onCopyQuote, onOpenModal }) => {
  const isTargetCoin = ['BTC', 'ETH', 'SOL'].includes(quote.targetCurrency);
  const maxDecimals = isTargetCoin ? 6 : 4;

  return (
    <div className="glass-panel" style={{ padding: '20px', marginBottom: '20px', border: '1px solid rgba(226,184,102,0.3)', background: 'radial-gradient(ellipse at top, rgba(226,184,102,0.08) 0%, var(--vault-2) 70%)' }}>
      <div className="quote-top-row">
        <div>
          <span style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--gold)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
            Client Net Payout
          </span>
          <div className="font-mono" style={{ fontSize: 'clamp(1.5rem, 5.5vw, 2.2rem)', fontWeight: 700, color: '#FFFFFF', marginTop: '4px', letterSpacing: '-0.02em', wordBreak: 'break-word' }}>
            {quote.netTargetAmount.toLocaleString(undefined, { maximumFractionDigits: maxDecimals })}
            <span style={{ fontSize: 'clamp(1rem, 3.5vw, 1.2rem)', color: 'var(--dim)', marginLeft: '8px' }}>{quote.targetCurrency}</span>
          </div>
        </div>

        <div className="quote-top-actions">
          <button
            onClick={onCopyQuote}
            style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 14px', background: copyFeedback ? 'var(--emerald)' : 'var(--blue)', color: '#FFFFFF', border: 'none', borderRadius: '10px', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s ease' }}
          >
            {copyFeedback ? <Check size={16} /> : <Copy size={16} />}
            {copyFeedback ? 'Copied!' : 'Copy Quote'}
          </button>
          <button
            onClick={onOpenModal}
            style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 12px', background: 'var(--vault-4)', color: 'var(--chalk)', border: '1px solid var(--line)', borderRadius: '10px', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' }}
          >
            <Send size={15} />
            Details
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '10px', paddingTop: '14px', borderTop: '1px solid var(--line)' }}>
        <div>
          <div style={{ fontSize: '0.7rem', color: 'var(--dim)', textTransform: 'uppercase' }}>Effective Rate</div>
          <div className="font-mono" style={{ fontSize: '0.88rem', fontWeight: 600, color: '#FFFFFF' }}>
            1 {quote.sourceCurrency} = {quote.effectiveExchangeRate.toFixed(maxDecimals)} {quote.targetCurrency}
          </div>
        </div>
        <div>
          <div style={{ fontSize: '0.7rem', color: 'var(--dim)', textTransform: 'uppercase' }}>Mid Reference</div>
          <div className="font-mono" style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--dim)' }}>
            1 {quote.sourceCurrency} = {quote.midExchangeRate.toFixed(maxDecimals)} {quote.targetCurrency}
          </div>
        </div>
        <div>
          <div style={{ fontSize: '0.7rem', color: 'var(--dim)', textTransform: 'uppercase' }}>Spread Fee</div>
          <div className="font-mono" style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--gold)' }}>
            {quote.feeAmountTarget.toLocaleString(undefined, { maximumFractionDigits: maxDecimals })} {quote.targetCurrency} (${Math.round(quote.feeAmountUsd).toLocaleString()})
          </div>
        </div>
      </div>
    </div>
  );
};
