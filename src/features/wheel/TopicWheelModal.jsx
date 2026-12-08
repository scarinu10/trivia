import { useEffect, useRef } from 'react'
import TopicWheelPage from './TopicWheelPage'
import './wheel.css'

export default function TopicWheelModal({ onClose }) {
  const closeButtonRef = useRef(null)

  useEffect(() => {
    const previousFocus = document.activeElement
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeButtonRef.current?.focus()

    function onKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
      if (event.key === 'Tab') {
        const dialog = closeButtonRef.current?.closest('[role="dialog"]')
        const focusables = dialog?.querySelectorAll(
          'button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href]'
        )
        if (!focusables?.length) return
        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
      previousFocus?.focus?.()
    }
  }, [onClose])

  return (
    <div
      className="topic-wheel-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section className="topic-wheel-modal" role="dialog" aria-modal="true" aria-labelledby="topic-wheel-modal-title">
        <header className="topic-wheel-modal-header">
          <h2 id="topic-wheel-modal-title">🎡 Topic Wheel</h2>
          <button
            ref={closeButtonRef}
            className="button button-secondary topic-wheel-modal-close"
            type="button"
            onClick={onClose}
            aria-label="Close topic wheel"
          >
            ✕ Close
          </button>
        </header>
        <TopicWheelPage embedded />
      </section>
    </div>
  )
}
