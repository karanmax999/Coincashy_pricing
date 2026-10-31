import React from 'react';
import { RfqQuote } from '../../domain/types';

interface TicketPayoutDisplayProps {
  quote: RfqQuote;
}

export const TicketPayoutDisplay: React.FC<TicketPayoutDisplayProps> = ({ quote }) => {
  const isTargetCoin = ['BTC', 'ETH', 'SOL'].includes(quote.targetCurrency);
  const maxDecimals = isTargetCoin ? 6 : 4;

  return (
    <div style={{ padding: '16px', background: 'radial-gradient(circle at top left, rgba(62,99,221,0.12) 0%, rgba(13,15,20,0.8) 70%)', border: '1px solid var(--line-strong)', borderRadius: '12px', marginBottom: '14px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
        <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--gold)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
          Client Net Settlement Payout
        </span>
        <span style={{ fontSize: '0.68rem', padding: '2px 6px', borderRadius: '4px', background: quote.side === 'BUY' ? 'rgba(48,164,108,0.2)' : 'rgba(62,99,221,0.2)', color: quote.side === 'BUY' ? 'var(--emerald)' : '#7090FF', fontWeight: 700 }}>
          {quote.side} {quote.targetCurrency}
        </span>
      </div>

      <div className="font-mono" style={{ fontSize: 'clamp(1.8rem, 3.8vw, 2.4rem)', fontWeight: 800, color: '#FFFFFF', letterSpacing: '-0.02em', lineHeight: 1.1, wordBreak: 'break-word', marginBottom: '8px' }}>
        {quote.clientNetPayout.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: maxDecimals })}
        <span style={{ fontSize: 'clamp(1rem, 2.2vw, 1.3rem)', color: 'var(--dim)', marginLeft: '8px' }}>
          {quote.targetCurrency}
        </span>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '10px', borderTop: '1px solid var(--line)', flexWrap: 'wrap', gap: '6px', fontSize: '0.78rem' }}>
        <div>
          <span style={{ color: 'var(--dim)' }}>All-In Client Rate: </span>
          <strong className="font-mono" style={{ color: '#FFFFFF', fontSize: '0.85rem' }}>
            1 {quote.sourceCurrency} = {quote.finalClientRate.toFixed(maxDecimals)} {quote.targetCurrency}
          </strong>
        </div>
        <div>
          <span style={{ color: 'var(--dim)' }}>You Send: </span>
          <strong className="font-mono" style={{ color: '#FFFFFF' }}>
            {quote.sourceAmount.toLocaleString()} {quote.sourceCurrency}
          </strong>
        </div>
      </div>
    </div>
  );
};
