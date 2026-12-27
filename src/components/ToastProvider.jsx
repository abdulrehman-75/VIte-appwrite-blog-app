import { useCallback, useEffect, useRef, useState } from "react"
import { AlertTriangle, CheckCircle2, X, XCircle } from "lucide-react"
import { ToastContext } from "./ToastContext"
const toastKinds = {
  success: { label: "Updated", icon: CheckCircle2 },
  warning: { label: "Needs attention", icon: AlertTriangle },
  danger: { label: "Action completed", icon: XCircle },
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const timers = useRef(new Map())

  const dismissToast = useCallback((id) => {
    window.clearTimeout(timers.current.get(id))
    timers.current.delete(id)
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const showToast = useCallback((message, type = "success", action = null) => {
    const id = `${Date.now()}-${Math.random()}`
    setToasts((current) => [...current.slice(-3), { id, message, type, action }])
    timers.current.set(id, window.setTimeout(() => dismissToast(id), 7000))
  }, [dismissToast])

  useEffect(() => () => {
    timers.current.forEach((timer) => window.clearTimeout(timer))
    timers.current.clear()
  }, [])

  return <ToastContext.Provider value={showToast}>
    {children}
    <div className="toast-region" aria-label="Notifications">
      {toasts.map((toast) => {
        const kind = toastKinds[toast.type] || toastKinds.success
        const Icon = kind.icon
        return <div key={toast.id} className={`toast toast-${toast.type}`} role={toast.type === "danger" ? "alert" : "status"} aria-live={toast.type === "danger" ? "assertive" : "polite"}>
          <Icon className="toast-icon" size={21} aria-hidden="true" />
          <div className="toast-copy"><strong>{kind.label}</strong><span>{toast.message}</span>{toast.action && <button className="toast-action" type="button" onClick={() => { toast.action.onClick(); dismissToast(toast.id) }}>{toast.action.label}</button>}</div>
          <button className="toast-dismiss" type="button" onClick={() => dismissToast(toast.id)} aria-label="Dismiss notification"><X size={17} /></button>
        </div>
      })}
    </div>
  </ToastContext.Provider>
}

