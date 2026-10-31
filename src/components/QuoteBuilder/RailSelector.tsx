import React from 'react';
import { Landmark, Clock } from 'lucide-react';
import { SettlementRailOption } from '../../domain/types';

interface RailSelectorProps {
  availableRails: SettlementRailOption[];
  selectedRail: SettlementRailOption;
  onSelectRail: (r: SettlementRailOption) => void;
}

export const RailSelector: React.FC<RailSelectorProps> = ({ availableRails, selectedRail, onSelectRail }) => {
  return (
    <div className="glass-panel" style={{ padding: '14px 16px', marginBottom: '14px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Landmark size={15} color="#7090FF" />
          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--dim)', textTransform: 'uppercase' }}>
            Settlement Rail & Banking Route
          </span>
        </div>
        <div style={{ fontSize: '0.7rem', color: 'var(--dim)' }}>
          Speed: <strong style={{ color: 'var(--emerald)' }}>{selectedRail.settlementSpeed}</strong>
        </div>
      </div>

      <select
        value={selectedRail.id}
        onChange={e => {
          const found = availableRails.find(r => r.id === e.target.value);
          if (found) onSelectRail(found);
        }}
        style={{ width: '100%', height: '42px', padding: '0 12px', background: 'var(--vault-3)', border: '1px solid var(--line-strong)', borderRadius: '8px', color: '#FFF', fontWeight: 600, fontSize: '0.85rem', outline: 'none', marginBottom: '8px' }}
      >
        {availableRails.map(r => (
          <option key={r.id} value={r.id} style={{ background: '#111' }}>
            {r.name} [{r.currency}] — {r.railType} ({r.feeFixedUsd > 0 ? `$${r.feeFixedUsd} Fee` : 'Zero Rail Fee'})
          </option>
        ))}
      </select>

      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.72rem', color: 'var(--dim)' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <Clock size={12} color="var(--gold)" />
          Cutoff: <strong style={{ color: '#FFF' }}>{selectedRail.cutoffTimeUtc || '24/7 Available'}</strong>
        </span>
        <span>•</span>
        <span>Fee: <strong className="font-mono" style={{ color: '#FFF' }}>{selectedRail.feeFixedUsd > 0 ? `$${selectedRail.feeFixedUsd} USD` : 'Included in quote'}</strong></span>
      </div>
    </div>
  );
};
