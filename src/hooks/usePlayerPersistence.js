import { useEffect } from 'react'

function usePlayerPersistence({
  tracks,
  likedTracks,
  activeTrack,
  libraryMode,
  queuedTrackIds,
  isShuffle,
  repeatMode,
  setLikedTracks,
  setActiveTrack,
  setLibraryMode,
  setQueuedTrackIds,
  setIsShuffle,
  setRepeatMode,
  setStatusText,
}) {
  useEffect(() => {
    if (typeof window === 'undefined') return

    try {
      const rawLikes = window.localStorage.getItem('pulseplay-liked-tracks')
      const rawActiveTrack = window.localStorage.getItem('pulseplay-active-track')
      const rawLibraryMode = window.localStorage.getItem('pulseplay-library-mode')
      const rawQueue = window.localStorage.getItem('pulseplay-queue-track-ids')
      const rawShuffle = window.localStorage.getItem('pulseplay-shuffle-enabled')
      const rawRepeatMode = window.localStorage.getItem('pulseplay-repeat-mode')

      if (rawLikes) {
        const parsedLikes = JSON.parse(rawLikes)
        if (Array.isArray(parsedLikes)) {
          const validLikes = parsedLikes.filter((id) => tracks.some((track) => track.id === id))
          setLikedTracks(validLikes)
        }
      }

      if (rawActiveTrack) {
        const parsedActiveTrack = Number(rawActiveTrack)
        if (
          Number.isInteger(parsedActiveTrack)
          && parsedActiveTrack >= 0
          && parsedActiveTrack < tracks.length
        ) {
          setActiveTrack(parsedActiveTrack)
        }
      }

      if (rawLibraryMode === 'trending' || rawLibraryMode === 'favorites') {
        setLibraryMode(rawLibraryMode)
      }

      if (rawQueue) {
        const parsedQueue = JSON.parse(rawQueue)
        if (Array.isArray(parsedQueue)) {
          const validQueue = parsedQueue.filter((id) => tracks.some((track) => track.id === id))
          setQueuedTrackIds(validQueue)
        }
      }

      if (rawShuffle === 'true' || rawShuffle === 'false') {
        setIsShuffle(rawShuffle === 'true')
      }

      if (rawRepeatMode === 'off' || rawRepeatMode === 'all' || rawRepeatMode === 'one') {
        setRepeatMode(rawRepeatMode)
      }
    } catch {
      setStatusText('Could not load saved preferences. Starting fresh.')
    }
  }, [
    tracks,
    setActiveTrack,
    setIsShuffle,
    setLibraryMode,
    setLikedTracks,
    setQueuedTrackIds,
    setRepeatMode,
    setStatusText,
  ])

  useEffect(() => {
    if (typeof window === 'undefined') return
    window.localStorage.setItem('pulseplay-liked-tracks', JSON.stringify(likedTracks))
    window.localStorage.setItem('pulseplay-active-track', String(activeTrack))
    window.localStorage.setItem('pulseplay-library-mode', libraryMode)
    window.localStorage.setItem('pulseplay-queue-track-ids', JSON.stringify(queuedTrackIds))
    window.localStorage.setItem('pulseplay-shuffle-enabled', String(isShuffle))
    window.localStorage.setItem('pulseplay-repeat-mode', repeatMode)
  }, [activeTrack, isShuffle, likedTracks, libraryMode, queuedTrackIds, repeatMode])
}

export default usePlayerPersistence
