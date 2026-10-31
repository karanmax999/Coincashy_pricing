import React from 'react';
import { Landmark, Clock, AlertCircle } from 'lucide-react';
import { PricingQuote } from '../domain/types';

interface SettlementCardProps {
  quote: PricingQuote;
}

export const SettlementCard: React.FC<SettlementCardProps> = ({ quote }) => {
  return (
    <div className="glass-panel" style={{ padding: '16px', marginBottom: '20px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(62,99,221,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Landmark size={18} color="#7090FF" />
          </div>
          <div>
            <div style={{ fontSize: '0.7rem', color: 'var(--dim)', textTransform: 'uppercase', fontWeight: 600 }}>Rail / Network</div>
            <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#FFFFFF', marginTop: '2px', wordBreak: 'break-word' }}>{quote.rail || 'Direct Bank Rails'}</div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(48,164,108,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Clock size={18} color="var(--emerald)" />
          </div>
          <div>
            <div style={{ fontSize: '0.7rem', color: 'var(--dim)', textTransform: 'uppercase', fontWeight: 600 }}>Delivery Speed</div>
            <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#FFFFFF', marginTop: '2px' }}>{quote.settlementTime || 'Same Day'}</div>
          </div>
        </div>
      </div>

      {quote.notes && (
        <div style={{ marginTop: '12px', paddingTop: '10px', borderTop: '1px solid var(--line)', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.75rem', color: 'var(--dim)' }}>
          <AlertCircle size={14} color="var(--gold)" style={{ flexShrink: 0 }} />
          <span><strong>Note:</strong> {quote.notes}</span>
        </div>
      )}
    </div>
  );
};
