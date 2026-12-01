import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ShieldCheck, X, CheckCircle2 } from 'lucide-react';
import { TERMS_METADATA, TERMS_SECTIONS } from '../../data/termsAndConditions';

export default function TermsAndConditionsModal({
  isOpen,
  isDark = false,
  onClose,
  onAccept,
  accepted = false,
}) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const palette = {
    backdrop: 'rgba(15, 23, 42, 0.58)',
    surface: isDark ? '#1f1f23' : '#ffffff',
    subSurface: isDark ? '#27272d' : '#f8fafc',
    border: isDark ? '#3f3f46' : '#e2e8f0',
    title: isDark ? '#f4f4f5' : '#0f172a',
    text: isDark ? '#d4d4d8' : '#334155',
    muted: isDark ? '#a1a1aa' : '#64748b',
    badgeBg: isDark ? 'rgba(16, 185, 129, 0.14)' : '#ecfdf5',
    badgeBorder: isDark ? 'rgba(16, 185, 129, 0.35)' : '#a7f3d0',
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="verity-terms-title"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 100000,
            backgroundColor: palette.backdrop,
            backdropFilter: 'blur(6px)',
            WebkitBackdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
            boxSizing: 'border-box',
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '720px',
              maxHeight: '86vh',
              display: 'flex',
              flexDirection: 'column',
              backgroundColor: palette.surface,
              border: `1px solid ${palette.border}`,
              borderRadius: '22px',
              boxShadow: isDark
                ? '0 24px 60px rgba(0, 0, 0, 0.6)'
                : '0 24px 60px rgba(15, 23, 42, 0.22)',
              overflow: 'hidden',
              fontFamily: 'Inter, Arial, Helvetica, sans-serif',
            }}
          >
            {/* Header */}
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: '14px',
                padding: '20px 24px',
                borderBottom: `1px solid ${palette.border}`,
                backgroundColor: palette.subSurface,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', minWidth: 0 }}>
                <div
                  style={{
                    width: '42px',
                    height: '42px',
                    borderRadius: '12px',
                    backgroundColor: palette.badgeBg,
                    border: `1px solid ${palette.badgeBorder}`,
                    color: '#10b981',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <ShieldCheck size={22} />
                </div>
                <div style={{ minWidth: 0 }}>
                  <h2
                    id="verity-terms-title"
                    style={{
                      margin: 0,
                      fontSize: '1.15rem',
                      fontWeight: 700,
                      color: palette.title,
                      lineHeight: 1.3,
                    }}
                  >
                    {TERMS_METADATA.title}
                  </h2>
                  <p
                    style={{
                      margin: '3px 0 0 0',
                      fontSize: '0.8rem',
                      color: palette.muted,
                      lineHeight: 1.4,
                    }}
                  >
                    {TERMS_METADATA.platform} &bull; {TERMS_METADATA.institution}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close Terms and Conditions"
                style={{
                  background: 'none',
                  border: `1px solid ${palette.border}`,
                  borderRadius: '10px',
                  width: '34px',
                  height: '34px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  color: palette.muted,
                  flexShrink: 0,
                }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Scrollable Body */}
            <div
              style={{
                flex: 1,
                overflowY: 'auto',
                padding: '20px 24px',
                display: 'flex',
                flexDirection: 'column',
                gap: '18px',
              }}
            >
              {TERMS_SECTIONS.map((section) => (
                <section
                  key={section.id}
                  style={{
                    padding: '14px 16px',
                    borderRadius: '14px',
                    backgroundColor: palette.subSurface,
                    border: `1px solid ${palette.border}`,
                  }}
                >
                  <h3
                    style={{
                      margin: '0 0 8px 0',
                      fontSize: '0.94rem',
                      fontWeight: 700,
                      color: palette.title,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                    }}
                  >
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        minWidth: '22px',
                        height: '22px',
                        padding: '0 6px',
                        borderRadius: '7px',
                        backgroundColor: palette.badgeBg,
                        color: '#10b981',
                        fontSize: '0.76rem',
                        fontWeight: 700,
                      }}
                    >
                      {section.number}
                    </span>
                    <span>{section.title}</span>
                  </h3>

                  {section.paragraphs?.map((paragraph, idx) => (
                    <p
                      key={idx}
                      style={{
                        margin: idx === 0 ? '0 0 8px 0' : '8px 0',
                        fontSize: '0.84rem',
                        lineHeight: 1.58,
                        color: palette.text,
                      }}
                    >
                      {paragraph}
                    </p>
                  ))}

                  {section.bullets && (
                    <ul
                      style={{
                        margin: '4px 0 0 0',
                        paddingLeft: '18px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '6px',
                      }}
                    >
                      {section.bullets.map((bullet, idx) => (
                        <li
                          key={idx}
                          style={{
                            fontSize: '0.83rem',
                            lineHeight: 1.55,
                            color: palette.text,
                          }}
                        >
                          {bullet}
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
            </div>

            {/* Footer */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '12px',
                padding: '16px 24px',
                borderTop: `1px solid ${palette.border}`,
                backgroundColor: palette.subSurface,
              }}
            >
              <span style={{ fontSize: '0.76rem', color: palette.muted }}>
                Governing Law: {TERMS_METADATA.governingLaw}
              </span>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginLeft: 'auto' }}>
                <button
                  type="button"
                  onClick={onClose}
                  style={{
                    padding: '9px 16px',
                    borderRadius: '10px',
                    border: `1px solid ${palette.border}`,
                    backgroundColor: 'transparent',
                    color: palette.text,
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Close
                </button>

                {onAccept && (
                  <button
                    type="button"
                    onClick={() => {
                      onAccept();
                      onClose?.();
                    }}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '9px 18px',
                      borderRadius: '10px',
                      border: 'none',
                      backgroundColor: '#10b981',
                      color: '#ffffff',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      boxShadow: '0 4px 10px rgba(16, 185, 129, 0.25)',
                    }}
                  >
                    <CheckCircle2 size={16} />
                    {accepted ? 'Accepted' : 'I Accept & Continue'}
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
