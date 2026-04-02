import { useState, useCallback } from 'react'

// Global dialog state - import and use this hook anywhere
let _setDialog = null

export function useDialog() {
  const [dialog, setDialog] = useState(null)
  _setDialog = setDialog

  const closeDialog = useCallback(() => setDialog(null), [])

  return { dialog, closeDialog }
}

// Call these from any page/component
export function showConfirm({ title, message, confirmLabel = 'Confirmer', cancelLabel = 'Annuler', danger = false, onConfirm, onCancel }) {
  _setDialog?.({ type: 'confirm', title, message, confirmLabel, cancelLabel, danger, onConfirm, onCancel })
}

export function showToast({ message, type = 'success', duration = 3000 }) {
  _setDialog?.({ type: 'toast', message, toastType: type, duration })
  setTimeout(() => _setDialog?.(null), duration)
}

export function showAlert({ title, message, label = 'OK' }) {
  _setDialog?.({ type: 'alert', title, message, label })
}
