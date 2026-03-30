import { useEffect } from 'react'

function useKeyboardShortcuts({
  currentTrackId,
  onPlayPause,
  onSeekBy,
  onNextTrack,
  onPreviousTrack,
  onToggleLike,
  onToggleShuffle,
  onCycleRepeat,
  onOpenShortcuts,
  onCloseShortcuts,
  setStatusText,
}) {
  useEffect(() => {
    const shouldIgnoreShortcut = (event) => {
      const tagName = event.target?.tagName
      const isEditable = event.target?.isContentEditable
      return isEditable || tagName === 'INPUT' || tagName === 'TEXTAREA' || tagName === 'SELECT'
    }

    const handleKeyDown = (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey || shouldIgnoreShortcut(event)) {
        return
      }

      if (event.key === ' ' || event.code === 'Space') {
        event.preventDefault()
        onPlayPause()
        return
      }

      if (event.key === 'ArrowRight') {
        event.preventDefault()
        if (event.shiftKey) {
          onSeekBy(10)
          setStatusText('Skipped forward by 10 seconds.')
          return
        }
        onNextTrack()
        return
      }

      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        if (event.shiftKey) {
          onSeekBy(-10)
          setStatusText('Skipped backward by 10 seconds.')
          return
        }
        onPreviousTrack()
        return
      }

      if (event.key.toLowerCase() === 'l') {
        event.preventDefault()
        onToggleLike(currentTrackId)
        return
      }

      if (event.key.toLowerCase() === 's') {
        event.preventDefault()
        onToggleShuffle()
        return
      }

      if (event.key.toLowerCase() === 'r') {
        event.preventDefault()
        onCycleRepeat()
        return
      }

      if (event.key === '?' || (event.key === '/' && event.shiftKey)) {
        event.preventDefault()
        onOpenShortcuts()
        return
      }

      if (event.key === 'Escape') {
        onCloseShortcuts()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [
    currentTrackId,
    onCloseShortcuts,
    onCycleRepeat,
    onNextTrack,
    onOpenShortcuts,
    onPlayPause,
    onPreviousTrack,
    onSeekBy,
    onToggleLike,
    onToggleShuffle,
    setStatusText,
  ])
}

export default useKeyboardShortcuts
