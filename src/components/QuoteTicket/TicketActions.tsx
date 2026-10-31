import React from 'react';
import { Copy, Check, RefreshCw, CheckCircle, XCircle, Lock } from 'lucide-react';
import { RfqQuote, UserRole } from '../../domain/types';

interface TicketActionsProps {
  quote: RfqQuote;
  userRole: UserRole;
  copyFeedback: string | null;
  onCopyQuote: () => void;
  onRefreshRate: () => void;
  onLockFirm: () => void;
  onMarkAccepted: () => void;
  onCancel: () => void;
}

export const TicketActions: React.FC<TicketActionsProps> = ({
  quote, userRole, copyFeedback, onCopyQuote, onRefreshRate, onLockFirm, onMarkAccepted, onCancel
}) => {
  const isTrader = userRole === 'TRADER' || userRole === 'ADMIN';
  const isFirm = quote.status === 'FIRM';
  const isAccepted = quote.status === 'ACCEPTED';
  const isExpired = quote.status === 'EXPIRED';

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
      <button
        type="button"
        onClick={onCopyQuote}
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '11px', background: copyFeedback ? 'var(--emerald)' : 'var(--blue)', color: '#FFF', border: 'none', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer' }}
      >
        {copyFeedback ? <Check size={16} /> : <Copy size={16} />}
        {copyFeedback ? 'Quote Copied!' : 'Copy Quote (WhatsApp)'}
      </button>

      <button
        type="button"
        onClick={onRefreshRate}
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '11px', background: 'var(--vault-4)', color: 'var(--chalk)', border: '1px solid var(--line)', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' }}
      >
        <RefreshCw size={15} color="var(--emerald)" />
        Refresh Rates
      </button>

      {isFirm ? (
        <button
          type="button"
          onClick={onMarkAccepted}
          style={{ gridColumn: 'span 2', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '12px', background: 'var(--emerald)', color: '#FFF', border: 'none', borderRadius: '8px', fontSize: '0.85rem', fontWeight: 800, cursor: 'pointer', boxShadow: '0 0 15px rgba(48,164,108,0.4)' }}
        >
          <CheckCircle size={16} />
          EXECUTE & ACCEPT FIRM QUOTE
        </button>
      ) : isAccepted ? (
        <div style={{ gridColumn: 'span 2', padding: '10px', background: 'rgba(48,164,108,0.15)', border: '1px solid var(--emerald)', borderRadius: '8px', textAlign: 'center', color: 'var(--emerald)', fontSize: '0.82rem', fontWeight: 700 }}>
          ✓ Trade Accepted. Dispatched to Settlement Desk.
        </div>
      ) : (
        <button
          type="button"
          onClick={onLockFirm}
          disabled={!isTrader || isExpired}
          style={{ gridColumn: 'span 2', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '11px', background: isTrader && !isExpired ? 'linear-gradient(135deg, #E2B866 0%, #B8934B 100%)' : 'var(--vault-4)', color: isTrader && !isExpired ? '#000' : 'var(--dim)', border: 'none', borderRadius: '8px', fontSize: '0.82rem', fontWeight: 800, cursor: isTrader && !isExpired ? 'pointer' : 'not-allowed' }}
        >
          <Lock size={15} />
          {isTrader ? 'LOCK FIRM PRICE (30s Guarantee)' : 'LOCKED (Trader Role Required)'}
        </button>
      )}

      {isFirm && (
        <button
          type="button"
          onClick={onCancel}
          style={{ gridColumn: 'span 2', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '8px', background: 'transparent', color: '#FF7070', border: '1px solid rgba(255,80,80,0.3)', borderRadius: '8px', fontSize: '0.75rem', cursor: 'pointer' }}
        >
          <XCircle size={14} />
          Cancel Firm Quote
        </button>
      )}
    </div>
  );
};
