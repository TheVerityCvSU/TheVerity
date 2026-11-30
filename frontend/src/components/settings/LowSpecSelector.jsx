import { Gauge } from 'lucide-react';
import { useLowSpecMode } from '../../hooks/useLowSpecMode';

const OPTIONS = [
  { id: 'auto', label: 'Auto' },
  { id: 'on', label: 'Always On' },
  { id: 'off', label: 'Off' },
];

export default function LowSpecSelector({ isDark = false, accentColor = '#10b981', cardStyle = {} }) {
  const { preference, isLowSpec, autoDetected, totalMemGb, cpuCores, setPreference } = useLowSpecMode();
  const isElectron = typeof window !== 'undefined' && Boolean(window.electronAPI);

  const hwSummary = totalMemGb || cpuCores
    ? `${totalMemGb ? `${totalMemGb} GB RAM` : ''}${totalMemGb && cpuCores ? ', ' : ''}${cpuCores ? `${cpuCores} cores` : ''}`
    : '';

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        padding: '14px 18px',
        borderRadius: '14px',
        border: isDark ? '1px solid #4D4D4D' : '1px solid #e2e8f0',
        backgroundColor: isDark ? '#3A3A3A' : '#f8fafc',
        gridColumn: '1 / -1',
        ...cardStyle,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0, flex: 1 }}>
          <Gauge size={20} color={isLowSpec ? accentColor : (isDark ? '#9AA0A6' : '#64748b')} style={{ flexShrink: 0 }} />
          <div>
            <span style={{ fontSize: '0.9rem', fontWeight: '700', color: isDark ? '#E8EAED' : '#1e293b', display: 'block' }}>
              Low-Spec Performance Mode ({isLowSpec ? 'Active' : 'Standard'})
            </span>
            <span style={{ fontSize: '0.78rem', color: isDark ? '#9AA0A6' : '#64748b', display: 'block', marginTop: '2px' }}>
              Disables heavy blur/animations and reduces editor & compiler CPU/RAM load on older laptops
              {hwSummary ? ` (${hwSummary} — Auto: ${autoDetected ? 'On' : 'Off'})` : ''}.
              {isElectron ? ' Restart app if switching Chromium memory limits.' : ''}
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
          {OPTIONS.map((opt) => {
            const active = preference === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPreference(opt.id)}
                style={{
                  padding: '6px 12px',
                  borderRadius: '8px',
                  fontSize: '0.78rem',
                  fontWeight: '700',
                  cursor: 'pointer',
                  border: active
                    ? `1.5px solid ${accentColor}`
                    : (isDark ? '1px solid #525252' : '1px solid #cbd5e1'),
                  backgroundColor: active
                    ? (isDark ? 'rgba(16, 185, 129, 0.18)' : 'rgba(16, 185, 129, 0.12)')
                    : (isDark ? '#2d2d2d' : '#ffffff'),
                  color: active ? accentColor : (isDark ? '#d1d5db' : '#475569'),
                }}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
