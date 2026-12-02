import { useEffect, useRef, useState } from 'react'
import './LaunchOverlay.css'

const pendingPhases = ['checking', 'ready', 'waiting', 'unavailable']

export default function LaunchOverlay({ lang }) {
  const [phase, setPhase] = useState('checking')
  const [code, setCode] = useState('')
  const [invalid, setInvalid] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [seconds, setSeconds] = useState(10)
  const dialog = useRef(null)
  const revealAt = useRef(0)
  const t = (en, ne) => lang ? ne : en

  useEffect(() => {
    const modal = dialog.current
    modal.showModal()
    return () => modal.close()
  }, [])

  const checkingStatus = pendingPhases.includes(phase)

  useEffect(() => {
    if (!checkingStatus) return
    const controller = new AbortController()
    let timer

    async function checkStatus() {
      let retryIn = 2500
      try {
        const response = await fetch('/api/launch', { signal: controller.signal, cache: 'no-store' })
        if (!response.ok) throw new Error()
        const { remainingMs } = await response.json()
        if (controller.signal.aborted) return
        if (remainingMs !== null && !Number.isFinite(remainingMs)) throw new Error()
        const next = remainingMs === null ? 'ready' : remainingMs > 0 ? 'waiting' : 'open'
        setPhase((current) => {
          if (!pendingPhases.includes(current) || (current === 'waiting' && next === 'ready')) return current
          return next
        })
        if (next === 'open') return
        if (next === 'waiting') retryIn = Math.min(Math.max(remainingMs, 100), retryIn)
      } catch {
        if (controller.signal.aborted) return
        setPhase((current) => current === 'checking' ? 'unavailable' : current)
        retryIn = 5000
      }
      timer = window.setTimeout(checkStatus, retryIn)
    }

    checkStatus()
    return () => {
      controller.abort()
      window.clearTimeout(timer)
    }
  }, [checkingStatus])

  useEffect(() => {
    if (phase !== 'countdown' && phase !== 'celebrate') return
    if (phase === 'celebrate') {
      const done = window.setTimeout(() => setPhase('open'), 1200)
      return () => window.clearTimeout(done)
    }

    const tick = window.setInterval(() => {
      const left = Math.ceil((revealAt.current - Date.now()) / 1000)
      if (left <= 0) setPhase('celebrate')
      else setSeconds(left)
    }, 80)
    return () => window.clearInterval(tick)
  }, [phase])

  async function launch(event) {
    event.preventDefault()
    if (submitting || phase !== 'ready') return
    setSubmitting(true)
    setInvalid(false)
    try {
      const response = await fetch('/api/launch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      })
      if (response.status === 409) {
        setPhase('waiting')
        return
      }
      if (response.status === 401) {
        setInvalid(true)
        return
      }
      if (!response.ok) throw new Error()
      const { remainingMs } = await response.json()
      if (!Number.isFinite(remainingMs)) throw new Error()
      revealAt.current = Date.now() + remainingMs
      setSeconds(Math.max(1, Math.ceil(remainingMs / 1000)))
      setPhase(remainingMs > 0 ? 'countdown' : 'celebrate')
    } catch {
      setPhase((current) => current === 'ready' ? 'unavailable' : current)
    } finally {
      setCode('')
      setSubmitting(false)
    }
  }

  if (phase === 'open') return null

  return (
    <dialog ref={dialog} className="launch-dialog" aria-labelledby="launch-title" onCancel={(event) => event.preventDefault()}>
      <div className="launch-panel">
        <h2 id="launch-title">{phase === 'celebrate'
          ? t('The website is live!', 'वेबसाइट सुरु भयो!')
          : t('School Website Launch', 'विद्यालयको वेबसाइट शुभारम्भ')}</h2>
        {phase === 'ready' && (
          <form onSubmit={launch}>
            <label htmlFor="launch-code">{t('Launch code', 'शुभारम्भ कोड')}</label>
            <input
              id="launch-code"
              type="password"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              autoComplete="off"
              maxLength={256}
              required
            />
            {invalid && <p role="alert">{t('Incorrect launch code.', 'शुभारम्भ कोड मिलेन।')}</p>}
            <button type="submit" disabled={submitting}>
              {submitting ? t('Verifying…', 'जाँच हुँदै छ…') : t('Launch Website', 'वेबसाइट सुरु गर्नुहोस्')}
            </button>
          </form>
        )}
        {phase === 'countdown' && <p className="launch-countdown" role="timer">{seconds}</p>}
        {phase === 'waiting' && <p role="status">{t('The website is launching shortly.', 'वेबसाइट केही क्षणमा सुरु हुँदै छ।')}</p>}
        {phase === 'checking' && <p role="status">{t('Checking launch status…', 'शुभारम्भको स्थिति जाँच हुँदै छ…')}</p>}
        {phase === 'unavailable' && <p role="status">{t('Launch service unavailable. Retrying…', 'शुभारम्भ सेवा उपलब्ध छैन। फेरि प्रयास हुँदै छ…')}</p>}
      </div>
    </dialog>
  )
}
