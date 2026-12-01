import { useRef, useState } from 'react'

/**
 * Tracks whether an async action is running. `run(task)` ignores a second call while the first
 * is still going, so a double-click cannot submit twice. Use `busy` to disable buttons.
 */
export default function useBusy() {
  const [busy, setBusy] = useState(false)
  const running = useRef(false)

  const run = async (task) => {
    if (running.current) return undefined
    running.current = true
    setBusy(true)
    try {
      return await task()
    } finally {
      running.current = false
      setBusy(false)
    }
  }

  return [busy, run]
}
