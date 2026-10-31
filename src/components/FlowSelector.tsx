import React from 'react';
import { ArrowRightLeft, ArrowDownRight, ArrowUpRight, Coins } from 'lucide-react';
import { FlowType } from '../domain/types';

interface FlowSelectorProps {
  flow: FlowType;
  onSelect: (flow: FlowType) => void;
}

export const FlowSelector: React.FC<FlowSelectorProps> = ({ flow, onSelect }) => {
  const options = [
    { id: 'fiat_to_crypto' as FlowType, label: 'Fiat → Crypto', desc: 'On-ramp fiat to USDT / BTC', icon: ArrowUpRight, color: '#3E63DD' },
    { id: 'crypto_to_fiat' as FlowType, label: 'Crypto → Fiat', desc: 'Off-ramp crypto to bank rails', icon: ArrowDownRight, color: 'var(--emerald)' },
    { id: 'crypto_to_crypto' as FlowType, label: 'Crypto → Crypto', desc: 'Direct OTC crypto cross & swap', icon: Coins, color: 'var(--purple)' },
    { id: 'fiat_to_fiat' as FlowType, label: 'Fiat → Fiat', desc: 'Cross-border FX corridors', icon: ArrowRightLeft, color: 'var(--gold)' }
  ];

  return (
    <div className="flow-grid">
      {options.map(opt => {
        const isSelected = flow === opt.id;
        const IconComponent = opt.icon;
        return (
          <button
            key={opt.id}
            onClick={() => onSelect(opt.id)}
            className="glass-panel"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '12px 14px',
              border: isSelected ? `1.5px solid ${opt.color}` : '1px solid var(--line)',
              background: isSelected ? 'rgba(255, 255, 255, 0.05)' : 'var(--vault-2)',
              cursor: 'pointer',
              textAlign: 'left',
              boxShadow: isSelected ? `0 0 20px -5px ${opt.color}40` : 'none',
              transition: 'all 0.15s ease'
            }}
          >
            <div style={{ width: '34px', height: '34px', borderRadius: '8px', background: `${opt.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <IconComponent size={18} color={opt.color} />
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '0.9rem', fontWeight: 700, color: isSelected ? '#FFFFFF' : 'var(--chalk)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {opt.label}
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--dim)', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {opt.desc}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
};
