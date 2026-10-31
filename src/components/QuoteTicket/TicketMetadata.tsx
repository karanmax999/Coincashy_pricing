import React from 'react';
import { Landmark, Clock, ShieldCheck, AlertTriangle } from 'lucide-react';
import { RfqQuote } from '../../domain/types';

interface TicketMetadataProps {
  quote: RfqQuote;
}

export const TicketMetadata: React.FC<TicketMetadataProps> = ({ quote }) => {
  const hasBlocking = quote.complianceFlags.some(f => f.severity === 'BLOCKING');

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px', marginBottom: '14px' }}>
      <div style={{ background: 'var(--vault-3)', border: '1px solid var(--line)', borderRadius: '8px', padding: '10px 12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.68rem', color: 'var(--dim)', textTransform: 'uppercase', marginBottom: '2px' }}>
          <Landmark size={13} color="#7090FF" />
          <span>Settlement Rail</span>
        </div>
        <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#FFF' }}>{quote.rail.name}</div>
        <div style={{ fontSize: '0.7rem', color: 'var(--dim)', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
          <Clock size={11} color="var(--emerald)" />
          <span>{quote.deliveryEstimate}</span>
        </div>
      </div>

      <div style={{ background: 'var(--vault-3)', border: '1px solid var(--line)', borderRadius: '8px', padding: '10px 12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.68rem', color: 'var(--dim)', textTransform: 'uppercase', marginBottom: '2px' }}>
          {hasBlocking ? <AlertTriangle size={13} color="#FF7070" /> : <ShieldCheck size={13} color="var(--emerald)" />}
          <span>Compliance Status</span>
        </div>
        <div style={{ fontSize: '0.8rem', fontWeight: 700, color: hasBlocking ? '#FF7070' : 'var(--emerald)' }}>
          {hasBlocking ? 'Action Required (Sign-off)' : 'Pre-Cleared / Low Risk'}
        </div>
        <div style={{ fontSize: '0.7rem', color: 'var(--dim)', marginTop: '2px' }}>
          KYC: {quote.client.kycStatus} • KYB: {quote.client.kybStatus}
        </div>
      </div>
    </div>
  );
};
