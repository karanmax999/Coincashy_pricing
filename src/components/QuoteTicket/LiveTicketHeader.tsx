import React from 'react';
import { Timer, AlertOctagon, ShieldCheck } from 'lucide-react';
import { RfqQuote } from '../../domain/types';

interface TicketHeaderProps {
  quote: RfqQuote;
}

export const LiveTicketHeader: React.FC<TicketHeaderProps> = ({ quote }) => {
  const getStatusBadge = () => {
    switch (quote.status) {
      case 'FIRM':
        return { bg: 'rgba(226,184,102,0.18)', border: 'var(--gold)', color: 'var(--gold)', label: `FIRM LOCKED (${quote.secondsRemaining ?? 30}s)` };
      case 'ACCEPTED':
        return { bg: 'rgba(48,164,108,0.2)', border: 'var(--emerald)', color: 'var(--emerald)', label: 'ACCEPTED / IN SETTLEMENT' };
      case 'EXPIRED':
        return { bg: 'rgba(235,70,70,0.2)', border: '#FF5050', color: '#FF7070', label: 'EXPIRED (REQUOTE NEEDED)' };
      case 'DRAFT':
        return { bg: 'rgba(255,255,255,0.08)', border: 'var(--line)', color: 'var(--dim)', label: 'DRAFT' };
      case 'CANCELLED':
        return { bg: 'rgba(235,70,70,0.12)', border: '#FF5050', color: '#FF7070', label: 'CANCELLED' };
      default:
        return { bg: 'rgba(62,99,221,0.18)', border: 'var(--blue)', color: '#7090FF', label: 'INDICATIVE QUOTE' };
    }
  };

  const badge = getStatusBadge();

  return (
    <div style={{ paddingBottom: '14px', borderBottom: '1px solid var(--line)', marginBottom: '14px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '6px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span className="font-mono" style={{ fontSize: '1.05rem', fontWeight: 800, color: '#FFFFFF', letterSpacing: '-0.01em' }}>
            {quote.id}
          </span>
          <span style={{ fontSize: '0.68rem', padding: '3px 8px', borderRadius: '4px', background: badge.bg, border: `1px solid ${badge.border}`, color: badge.color, fontWeight: 700, letterSpacing: '0.04em' }}>
            {badge.label}
          </span>
        </div>

        {quote.status === 'FIRM' && quote.secondsRemaining !== null && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.78rem', color: quote.secondsRemaining <= 10 ? '#FF5050' : 'var(--gold)', fontWeight: 700 }}>
            <Timer size={14} className={quote.secondsRemaining <= 10 ? 'animate-pulse' : ''} />
            <span>Firm Window: <strong className="font-mono">{quote.secondsRemaining}s</strong></span>
          </div>
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.72rem', color: 'var(--dim)', flexWrap: 'wrap', gap: '6px' }}>
        <span>Client: <strong style={{ color: '#FFF' }}>{quote.client.name}</strong></span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          {quote.isRateStale ? <AlertOctagon size={12} color="var(--amber)" /> : <ShieldCheck size={12} color="var(--emerald)" />}
          <span>Source: <strong style={{ color: quote.isRateStale ? 'var(--amber)' : '#FFF' }}>{quote.rateSource}</strong></span>
        </div>
      </div>
    </div>
  );
};
