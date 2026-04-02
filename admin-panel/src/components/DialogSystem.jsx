import { useEffect, useRef } from 'react'
import { useDialog } from './dialog'

const TOAST_ICONS = {
  success: { icon: '✅', color: '#10B981', bg: 'rgba(16,185,129,0.12)', border: 'rgba(16,185,129,0.3)' },
  error:   { icon: '❌', color: '#EF4444', bg: 'rgba(239,68,68,0.12)',   border: 'rgba(239,68,68,0.3)' },
  warning: { icon: '⚠️', color: '#F59E0B', bg: 'rgba(245,158,11,0.12)', border: 'rgba(245,158,11,0.3)' },
  info:    { icon: 'ℹ️',  color: '#3B82F6', bg: 'rgba(59,130,246,0.12)', border: 'rgba(59,130,246,0.3)' },
}

export default function DialogSystem() {
  const { dialog, closeDialog } = useDialog()
  const timerRef = useRef(null)

  useEffect(() => {
    return () => { if (timerRef.current) clearTimeout(timerRef.current) }
  }, [])

  if (!dialog) return null

  // ── Toast ────────────────────────────────────────────────────────────────
  if (dialog.type === 'toast') {
    const t = TOAST_ICONS[dialog.toastType] || TOAST_ICONS.success
    return (
      <div style={{
        position: 'fixed', top: 24, right: 24, zIndex: 9999,
        background: t.bg, border: `1px solid ${t.border}`,
        borderRadius: 12, padding: '14px 18px',
        display: 'flex', alignItems: 'center', gap: 12,
        minWidth: 280, maxWidth: 420,
        boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
        animation: 'slideInRight 0.3s cubic-bezier(0.16,1,0.3,1)',
      }}>
        <span style={{ fontSize: 18 }}>{t.icon}</span>
        <span style={{ fontSize: 14, color: '#F8FAFC', flex: 1, fontWeight: 500 }}>{dialog.message}</span>
        <button onClick={closeDialog} style={{ background: 'none', color: '#64748B', fontSize: 16, padding: 4 }}>✕</button>
        <style>{`@keyframes slideInRight { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }`}</style>
      </div>
    )
  }

  // ── Backdrop for modal types ──────────────────────────────────────────────
  const backdrop = {
    position: 'fixed', inset: 0, zIndex: 9000,
    background: 'rgba(0,0,0,0.65)',
    backdropFilter: 'blur(4px)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    animation: 'fadeIn 0.15s ease',
  }

  // ── Confirm ───────────────────────────────────────────────────────────────
  if (dialog.type === 'confirm') {
    return (
      <div style={backdrop} onClick={closeDialog}>
        <div onClick={e => e.stopPropagation()} style={{
          background: '#141929', border: '1px solid #1E2840',
          borderRadius: 16, padding: '28px 28px 20px', width: 420, maxWidth: '90vw',
          animation: 'scaleIn 0.2s cubic-bezier(0.16,1,0.3,1)',
        }}>
          <div style={{ marginBottom: 8, fontSize: 20 }}>{dialog.danger ? '🗑️' : '⚠️'}</div>
          <h3 style={{ fontSize: 17, fontWeight: 700, color: '#F8FAFC', marginBottom: 8 }}>{dialog.title}</h3>
          <p style={{ fontSize: 14, color: '#64748B', lineHeight: 1.6, marginBottom: 24 }}>{dialog.message}</p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <button
              style={{ padding: '9px 18px', borderRadius: 8, background: '#0B0F1A', color: '#64748B', border: '1px solid #1E2840', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
              onClick={() => { dialog.onCancel?.(); closeDialog() }}>
              {dialog.cancelLabel}
            </button>
            <button
              style={{ padding: '9px 18px', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer', border: 'none',
                background: dialog.danger ? 'rgba(239,68,68,0.15)' : '#3B82F6',
                color: dialog.danger ? '#EF4444' : '#fff',
                outline: dialog.danger ? '1px solid rgba(239,68,68,0.3)' : 'none',
              }}
              onClick={() => { dialog.onConfirm?.(); closeDialog() }}>
              {dialog.confirmLabel}
            </button>
          </div>
        </div>
        <style>{`
          @keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
          @keyframes scaleIn { from { transform: scale(0.92); opacity: 0 } to { transform: scale(1); opacity: 1 } }
        `}</style>
      </div>
    )
  }

  // ── Alert ─────────────────────────────────────────────────────────────────
  if (dialog.type === 'alert') {
    return (
      <div style={backdrop} onClick={closeDialog}>
        <div onClick={e => e.stopPropagation()} style={{
          background: '#141929', border: '1px solid #1E2840',
          borderRadius: 16, padding: '28px 28px 20px', width: 380, maxWidth: '90vw',
          animation: 'scaleIn 0.2s cubic-bezier(0.16,1,0.3,1)',
        }}>
          <h3 style={{ fontSize: 17, fontWeight: 700, color: '#F8FAFC', marginBottom: 8 }}>{dialog.title}</h3>
          <p style={{ fontSize: 14, color: '#64748B', lineHeight: 1.6, marginBottom: 24 }}>{dialog.message}</p>
          <button
            style={{ width: '100%', padding: '10px', borderRadius: 8, background: '#3B82F6', color: '#fff', border: 'none', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}
            onClick={closeDialog}>
            {dialog.label}
          </button>
        </div>
        <style>{`@keyframes scaleIn { from { transform: scale(0.92); opacity: 0 } to { transform: scale(1); opacity: 1 } }`}</style>
      </div>
    )
  }

  return null
}
