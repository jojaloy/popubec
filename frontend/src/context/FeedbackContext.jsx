import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { Button, Modal } from '../components/ui'

const Ctx = createContext()

/**
 * Small pop-up messages (toast.success / toast.error) and an in-app confirm dialog
 * (await confirm({ title, message, confirmLabel, danger })) that replaces window.confirm.
 */
export function FeedbackProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const [asking, setAsking] = useState(null) // { options, resolve }
  const nextId = useRef(1)

  const dismiss = useCallback((id) => setToasts((all) => all.filter((t) => t.id !== id)), [])

  const show = useCallback(
    (tone, text) => {
      const id = nextId.current++
      setToasts((all) => [...all, { id, tone, text }])
      setTimeout(() => dismiss(id), tone === 'error' ? 6000 : 4000)
    },
    [dismiss],
  )

  const toast = useMemo(
    () => ({ success: (text) => show('success', text), error: (text) => show('error', text) }),
    [show],
  )

  const confirm = useCallback(
    (options) => new Promise((resolve) => setAsking({ options, resolve })),
    [],
  )

  const answer = (value) => {
    asking?.resolve(value)
    setAsking(null)
  }

  return (
    <Ctx.Provider value={{ toast, confirm }}>
      {children}

      <div
        aria-live="polite"
        className="pointer-events-none fixed right-4 bottom-4 z-[60] flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            role={t.tone === 'error' ? 'alert' : 'status'}
            className={`pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg ${
              t.tone === 'error'
                ? 'border-rose/30 bg-white text-rose'
                : 'border-emerald-200 bg-white text-emerald-900'
            }`}
          >
            <span className="flex-1">{t.text}</span>
            <button
              type="button"
              onClick={() => dismiss(t.id)}
              aria-label="Dismiss"
              className="cursor-pointer rounded p-0.5 opacity-60 transition-opacity hover:opacity-100"
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      <Modal
        open={asking !== null}
        title={asking?.options.title ?? ''}
        onClose={() => answer(false)}
      >
        {asking && (
          <div className="space-y-4">
            <p className="text-sm">{asking.options.message}</p>
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => answer(false)}>
                Keep
              </Button>
              <Button onClick={() => answer(true)}>
                {asking.options.confirmLabel ?? 'Confirm'}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </Ctx.Provider>
  )
}

export const useFeedback = () => useContext(Ctx)
