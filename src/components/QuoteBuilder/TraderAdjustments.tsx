import React from 'react';
import { Sliders, AlertTriangle } from 'lucide-react';
import { UserRole } from '../../domain/types';

interface TraderAdjustmentsProps {
  userRole: UserRole;
  deskSpreadBps: number;
  traderMarginBps: number;
  onMarginChange: (m: number) => void;
  requiresManagerApproval: boolean;
}

export const TraderAdjustments: React.FC<TraderAdjustmentsProps> = ({
  userRole, deskSpreadBps, traderMarginBps, onMarginChange, requiresManagerApproval
}) => {
  const isTrader = userRole === 'TRADER' || userRole === 'ADMIN';

  return (
    <div className="glass-panel" style={{ padding: '14px 16px', marginBottom: '14px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Sliders size={15} color="var(--gold)" />
          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--dim)', textTransform: 'uppercase' }}>
            Desk Margin & Spread Tweaker
          </span>
        </div>
        <span style={{ fontSize: '0.7rem', color: isTrader ? 'var(--emerald)' : 'var(--amber)', fontWeight: 600 }}>
          {isTrader ? 'Full Trader Control' : 'Sales View (Locked)'}
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', alignItems: 'center', marginBottom: '8px' }}>
        <div>
          <span style={{ display: 'block', fontSize: '0.7rem', color: 'var(--dim)' }}>Base Tier Spread:</span>
          <strong className="font-mono" style={{ fontSize: '0.9rem', color: 'var(--gold)' }}>
            {deskSpreadBps} bps ({(deskSpreadBps / 100).toFixed(2)}%)
          </strong>
        </div>
        <div>
          <span style={{ display: 'block', fontSize: '0.7rem', color: 'var(--dim)' }}>Trader Margin Adjustment:</span>
          <strong className="font-mono" style={{ fontSize: '0.9rem', color: traderMarginBps === 0 ? '#FFF' : traderMarginBps > 0 ? '#FFAA7A' : 'var(--emerald)' }}>
            {traderMarginBps > 0 ? `+${traderMarginBps}` : traderMarginBps} bps
          </strong>
        </div>
      </div>

      <input
        type="range"
        min="-40"
        max="50"
        step="1"
        disabled={!isTrader}
        value={traderMarginBps}
        onChange={e => onMarginChange(parseInt(e.target.value) || 0)}
        style={{ width: '100%', height: '32px', accentColor: 'var(--gold)', cursor: isTrader ? 'pointer' : 'not-allowed', opacity: isTrader ? 1 : 0.6 }}
      />

      {requiresManagerApproval && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.72rem', color: 'var(--amber)', background: 'rgba(247,107,21,0.1)', padding: '6px 8px', borderRadius: '6px', marginTop: '6px' }}>
          <AlertTriangle size={13} style={{ flexShrink: 0 }} />
          <span>Discount exceeds 25 bps or $1M notional. Requires Desk Head approval.</span>
        </div>
      )}
    </div>
  );
};
