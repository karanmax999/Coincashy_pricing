import React from 'react';
import { History, X } from 'lucide-react';
import { QuoteRepository } from '../../domain/QuoteRepository';

interface AuditLogModalProps {
  quoteId: string | null;
  onClose: () => void;
}

export const AuditLogModal: React.FC<AuditLogModalProps> = ({ quoteId, onClose }) => {
  if (!quoteId) return null;
  const logs = QuoteRepository.getAuditLogs(quoteId === 'ALL' ? undefined : quoteId);

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 120, padding: '16px' }}>
      <div className="glass-panel" style={{ width: '100%', maxWidth: '640px', maxHeight: '85vh', display: 'flex', flexDirection: 'column', background: 'var(--vault-2)', border: '1px solid var(--line-strong)', padding: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', borderBottom: '1px solid var(--line)', paddingBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <History size={18} color="var(--gold)" />
            <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#FFF' }}>
              Institutional Audit Trail {quoteId !== 'ALL' ? `— ${quoteId}` : '(Global)'}
            </h3>
          </div>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: 'var(--dim)', cursor: 'pointer' }}>
            <X size={18} />
          </button>
        </div>

        <div style={{ overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {logs.length === 0 ? (
            <div style={{ padding: '24px', textAlign: 'center', color: 'var(--dim)', fontSize: '0.85rem' }}>
              No audit logs recorded for this trade ticket yet.
            </div>
          ) : (
            logs.map(log => (
              <div key={log.id} style={{ background: 'var(--vault-3)', border: '1px solid var(--line)', borderRadius: '8px', padding: '10px 12px', fontSize: '0.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ padding: '2px 6px', borderRadius: '4px', background: 'rgba(62,99,221,0.2)', color: '#7090FF', fontWeight: 700, fontSize: '0.68rem' }}>
                      {log.action}
                    </span>
                    <strong style={{ color: '#FFF' }}>{log.userName}</strong>
                    <span style={{ color: 'var(--dim)' }}>({log.userRole})</span>
                  </div>
                  <span className="font-mono" style={{ color: 'var(--dim)', fontSize: '0.7rem' }}>
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </span>
                </div>
                <div style={{ color: 'var(--chalk)', marginTop: '2px' }}>{log.details}</div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
