import React, { useState } from 'react';
import { SlidersHorizontal, Check, ShieldAlert } from 'lucide-react';
import { QuoteRepository } from '../../domain/QuoteRepository';
import { VolumeTierDef, UserRole } from '../../domain/types';

interface TierSettingsProps {
  userRole: UserRole;
  userName: string;
}

export const TierSettingsModal: React.FC<TierSettingsProps> = ({ userRole, userName }) => {
  const [tiers, setTiers] = useState<VolumeTierDef[]>(() => QuoteRepository.getVolumeTiers());
  const [editValues, setEditValues] = useState<Record<string, number>>(() => {
    const map: Record<string, number> = {};
    QuoteRepository.getVolumeTiers().forEach(t => { map[t.id] = t.defaultSpreadBps; });
    return map;
  });
  const [savedFeedback, setSavedFeedback] = useState<string | null>(null);

  const isAuthorized = userRole === 'TRADER' || userRole === 'ADMIN';

  const handleSave = (tierId: string) => {
    if (!isAuthorized) {
      alert('Only TRADER or ADMIN role can adjust volume tier base spreads.');
      return;
    }
    const val = editValues[tierId];
    QuoteRepository.updateTierSpread(tierId, val, userRole, userName);
    setTiers(QuoteRepository.getVolumeTiers());
    setSavedFeedback(`Spread updated for tier!`);
    setTimeout(() => setSavedFeedback(null), 3000);
  };

  return (
    <div className="glass-panel" style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid var(--line)', paddingBottom: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <SlidersHorizontal size={18} color="var(--gold)" />
          <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#FFF' }}>
            Desk Volume Tiers & Base Spreads
          </h2>
        </div>
        {!isAuthorized && (
          <span style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.72rem', color: 'var(--amber)', background: 'rgba(247,107,21,0.12)', padding: '4px 8px', borderRadius: '4px', fontWeight: 600 }}>
            <ShieldAlert size={13} />
            Read-Only (Requires Trader / Admin Role)
          </span>
        )}
      </div>

      <p style={{ fontSize: '0.8rem', color: 'var(--dim)', marginBottom: '18px' }}>
        Adjust the default institutional basis points spread per volume bracket. Changes take effect immediately across all live RFQ pricing calculations and are recorded in the audit trail without redeploying.
      </p>

      {savedFeedback && (
        <div style={{ padding: '10px 14px', borderRadius: '8px', background: 'rgba(48,164,108,0.15)', border: '1px solid var(--emerald)', color: 'var(--emerald)', fontSize: '0.8rem', fontWeight: 600, marginBottom: '14px' }}>
          ✓ {savedFeedback}
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {tiers.map(t => (
          <div
            key={t.id}
            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--vault-3)', border: '1px solid var(--line)', borderRadius: '10px', padding: '14px 16px', flexWrap: 'wrap', gap: '12px' }}
          >
            <div>
              <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#FFF' }}>{t.label}</div>
              <div style={{ fontSize: '0.74rem', color: 'var(--dim)', marginTop: '2px' }}>
                USD Notional Range: <span className="font-mono" style={{ color: 'var(--chalk)' }}>${t.minUsd.toLocaleString()} – {t.maxUsd === Infinity ? 'Uncapped' : `$${t.maxUsd.toLocaleString()}`}</span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <input
                  type="number"
                  min="1"
                  max="500"
                  disabled={!isAuthorized}
                  value={editValues[t.id] ?? t.defaultSpreadBps}
                  onChange={e => setEditValues({ ...editValues, [t.id]: parseInt(e.target.value) || 0 })}
                  className="font-mono"
                  style={{ width: '80px', height: '36px', padding: '0 8px', background: 'var(--vault-4)', border: '1px solid var(--line-strong)', borderRadius: '6px', color: '#FFF', fontSize: '0.9rem', fontWeight: 700, textAlign: 'center', outline: 'none' }}
                />
                <span style={{ fontSize: '0.78rem', color: 'var(--dim)' }}>bps</span>
                <span className="font-mono" style={{ fontSize: '0.78rem', color: 'var(--gold)' }}>
                  ({((editValues[t.id] ?? t.defaultSpreadBps) / 100).toFixed(2)}%)
                </span>
              </div>

              {isAuthorized && (
                <button
                  type="button"
                  onClick={() => handleSave(t.id)}
                  style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '8px 12px', background: 'var(--blue)', color: '#FFF', border: 'none', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}
                >
                  <Check size={14} />
                  Save
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
