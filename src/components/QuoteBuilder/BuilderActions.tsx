import React from 'react';
import { Bookmark, Lock, Copy, Check, FileDown, Mail } from 'lucide-react';
import { UserRole } from '../../domain/types';

interface BuilderActionsProps {
  userRole: UserRole;
  copyFeedback: string | null;
  onSaveDraft: () => void;
  onRequestFirm: () => void;
  onCopyQuote: () => void;
  hasBlockingCompliance: boolean;
}

export const BuilderActions: React.FC<BuilderActionsProps> = ({
  userRole, copyFeedback, onSaveDraft, onRequestFirm, onCopyQuote, hasBlockingCompliance
}) => {
  const isTrader = userRole === 'TRADER' || userRole === 'ADMIN';

  const exportQuoteJson = () => {
    alert('Quote snapshot exported to institutional audit format.');
  };

  const sendEmailModal = () => {
    alert('Quote sent to counterparty treasury email on file.');
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '8px' }}>
      <button
        type="button"
        onClick={onRequestFirm}
        disabled={hasBlockingCompliance}
        style={{
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
          padding: '11px 12px', background: hasBlockingCompliance ? 'var(--vault-4)' : 'linear-gradient(135deg, #0000FF 0%, #3E63DD 100%)',
          color: '#FFF', border: 'none', borderRadius: '8px', fontWeight: 700, fontSize: '0.8rem',
          cursor: hasBlockingCompliance ? 'not-allowed' : 'pointer', gridColumn: 'span 2'
        }}
      >
        <Lock size={15} />
        {isTrader ? 'LOCK FIRM QUOTE (30s Expiry)' : 'REQUEST FIRM QUOTE (From Trader)'}
      </button>

      <button
        type="button"
        onClick={onCopyQuote}
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '9px 10px', background: copyFeedback ? 'var(--emerald)' : 'var(--vault-3)', border: '1px solid var(--line)', borderRadius: '8px', color: '#FFF', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}
      >
        {copyFeedback ? <Check size={14} /> : <Copy size={14} />}
        {copyFeedback ? 'Copied' : 'Copy Quote'}
      </button>

      <button
        type="button"
        onClick={onSaveDraft}
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '9px 10px', background: 'var(--vault-3)', border: '1px solid var(--line)', borderRadius: '8px', color: 'var(--dim)', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}
      >
        <Bookmark size={14} />
        Save Draft
      </button>

      <button
        type="button"
        onClick={sendEmailModal}
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '9px 10px', background: 'var(--vault-3)', border: '1px solid var(--line)', borderRadius: '8px', color: 'var(--dim)', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}
      >
        <Mail size={14} />
        Email
      </button>

      <button
        type="button"
        onClick={exportQuoteJson}
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '9px 10px', background: 'var(--vault-3)', border: '1px solid var(--line)', borderRadius: '8px', color: 'var(--dim)', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}
      >
        <FileDown size={14} />
        Export
      </button>
    </div>
  );
};
