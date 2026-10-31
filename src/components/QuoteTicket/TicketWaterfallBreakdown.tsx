import React from 'react';
import { RfqQuote } from '../../domain/types';

interface WaterfallProps {
  quote: RfqQuote;
}

export const TicketWaterfallBreakdown: React.FC<WaterfallProps> = ({ quote }) => {
  const isCoin = ['BTC', 'ETH', 'SOL'].includes(quote.targetCurrency);
  const dp = isCoin ? 6 : 4;

  const rows = [
    { label: 'Raw Mid-Market Rate', value: `1 ${quote.sourceCurrency} = ${quote.midMarketRate.toFixed(dp)} ${quote.targetCurrency}`, color: '#FFFFFF' },
    { label: `Desk Spread (${quote.tier.label})`, value: `${(quote.deskSpreadBps / 100).toFixed(2)}% (${quote.deskSpreadBps} bps)`, color: 'var(--gold)' },
    { label: 'Trader Margin Adjust', value: `${(quote.traderMarginBps / 100).toFixed(2)}% (${quote.traderMarginBps} bps)`, color: quote.traderMarginBps >= 0 ? '#FFAA7A' : 'var(--emerald)' },
    { label: 'Settlement Rail Fee', value: quote.railFeeUsd > 0 ? `$${quote.railFeeUsd} USD (${quote.rail.name})` : 'Zero / Included in spread', color: '#FFFFFF' },
    { label: 'Effective Client Rate', value: `1 ${quote.sourceCurrency} = ${quote.finalClientRate.toFixed(dp)} ${quote.targetCurrency}`, color: 'var(--emerald)', bold: true },
    { label: 'Desk Expected Revenue', value: `$${Math.round(quote.deskExpectedRevUsd).toLocaleString()} USD`, color: 'var(--gold)', bold: true }
  ];

  return (
    <div style={{ background: 'var(--vault-3)', border: '1px solid var(--line)', borderRadius: '10px', padding: '12px 14px', marginBottom: '14px' }}>
      <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--dim)', textTransform: 'uppercase', marginBottom: '8px' }}>
        Institutional Waterfall Pricing Breakdown
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {rows.map((r, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.74rem', borderBottom: i < rows.length - 1 ? '1px dashed rgba(255,255,255,0.06)' : 'none', paddingBottom: '4px' }}>
            <span style={{ color: 'var(--dim)' }}>{r.label}</span>
            <span className="font-mono" style={{ color: r.color, fontWeight: r.bold ? 700 : 500 }}>
              {r.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
