import React from 'react';
import { AlertCircle, ShieldAlert } from 'lucide-react';
import { ComplianceFlag } from '../../domain/types';

interface ComplianceWarningsProps {
  flags: ComplianceFlag[];
}

export const ComplianceWarnings: React.FC<ComplianceWarningsProps> = ({ flags }) => {
  if (flags.length === 0) return null;

  return (
    <div style={{ marginBottom: '14px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
      {flags.map((f, i) => {
        const isBlock = f.severity === 'BLOCKING';
        return (
          <div
            key={i}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 12px',
              borderRadius: '8px',
              background: isBlock ? 'rgba(235, 70, 70, 0.12)' : 'rgba(247, 107, 21, 0.12)',
              border: `1px solid ${isBlock ? 'rgba(235, 70, 70, 0.3)' : 'rgba(247, 107, 21, 0.3)'}`,
              color: isBlock ? '#FF8888' : '#FFAA7A',
              fontSize: '0.73rem',
              fontWeight: 500
            }}
          >
            {isBlock ? <ShieldAlert size={15} style={{ flexShrink: 0 }} /> : <AlertCircle size={15} style={{ flexShrink: 0 }} />}
            <span style={{ lineHeight: 1.4 }}>
              <strong>[{f.code}]:</strong> {f.message}
            </span>
          </div>
        );
      })}
    </div>
  );
};
