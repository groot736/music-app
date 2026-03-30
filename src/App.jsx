import { useEffect, useMemo, useRef, useState } from 'react'
import './App.css'
import HeroPanel from './components/HeroPanel'
import PlaylistPanel from './components/PlaylistPanel'
import { demoAudioUrls as musicDemoAudioUrls, tracks as musicTracks } from './data/musicData'
import useKeyboardShortcuts from './hooks/useKeyboardShortcuts'
import usePlayerPersistence from './hooks/usePlayerPersistence'

function App() {
  const [activeTrack, setActiveTrack] = useState(0)
  const [likedTracks, setLikedTracks] = useState([])
  const [isPlaying, setIsPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [libraryMode, setLibraryMode] = useState('trending')
  const [searchTerm, setSearchTerm] = useState('')
  const [artistFilter, setArtistFilter] = useState('all')
  const [queuedTrackIds, setQueuedTrackIds] = useState([])
  const [isShuffle, setIsShuffle] = useState(false)
  const [repeatMode, setRepeatMode] = useState('off')
  const [playbackSource, setPlaybackSource] = useState('original')
  const [statusText, setStatusText] = useState('Pick a track to start your vibe.')
  const [toastText, setToastText] = useState('')
  const [isToastVisible, setIsToastVisible] = useState(false)
  const [isShortcutsModalOpen, setIsShortcutsModalOpen] = useState(false)
  const audioRef = useRef(new Audio())
  const iframeRef = useRef(null)
  const quickControlsRef = useRef(null)

  const tracks = musicTracks
  const demoAudioUrls = musicDemoAudioUrls

  const currentTrack = tracks[activeTrack]
  const artistOptions = useMemo(
    () => ['all', ...new Set(tracks.map((track) => track.artist))],
    [tracks],
  )

  const buildYoutubeEmbedUrl = (track, autoplay = false) => {
    const query = `${track.title} ${track.artist} official audio`
    const autoplayParam = autoplay ? '&autoplay=1' : ''
    const originParam =
      typeof window !== 'undefined' ? `&origin=${encodeURIComponent(window.location.origin)}` : ''
    return `https://www.youtube-nocookie.com/embed?listType=search&list=${encodeURIComponent(query)}${autoplayParam}&playsinline=1&rel=0&modestbranding=1&enablejsapi=1&controls=1${originParam}`
  }

  const formatTime = (seconds) => {
    if (!seconds || Number.isNaN(seconds)) return '0:00'
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${String(secs).padStart(2, '0')}`
  }

  const toggleLike = (id) => {
    setLikedTracks((currentLikes) =>
      currentLikes.includes(id)
        ? currentLikes.filter((likedId) => likedId !== id)
        : [...currentLikes, id],
    )

    const track = tracks.find((item) => item.id === id)
    const isNowLiked = !likedTracks.includes(id)
    setStatusText(
      isNowLiked
        ? `${track.title} added to favorites.`
        : `${track.title} removed from favorites.`,
    )
  }

  usePlayerPersistence({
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
  })

  useEffect(() => {
    if (!statusText) return

    setToastText(statusText)
    setIsToastVisible(true)

    const hideTimer = window.setTimeout(() => {
      setIsToastVisible(false)
    }, 1800)

    return () => window.clearTimeout(hideTimer)
  }, [statusText])

  useEffect(() => {
    const audio = audioRef.current

    const handleTimeUpdate = () => {
      if (!audio.duration || Number.isNaN(audio.duration)) return
      setCurrentTime(audio.currentTime)
      setProgress((audio.currentTime / audio.duration) * 100)
    }

    const handleMetadataLoaded = () => {
      setDuration(audio.duration || 0)
      setCurrentTime(audio.currentTime || 0)
    }

    const handleEnded = () => {
      const movedToNext = playNextTrack(true)
      if (!movedToNext) {
        setIsPlaying(false)
        setStatusText('Playback finished. Queue is empty and repeat is off.')
      }
    }

    const handleAudioError = () => {
      setIsPlaying(false)
      setStatusText('Audio source failed to load. Please retry Play.')
    }

    audio.addEventListener('timeupdate', handleTimeUpdate)
    audio.addEventListener('loadedmetadata', handleMetadataLoaded)
    audio.addEventListener('ended', handleEnded)
    audio.addEventListener('error', handleAudioError)

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate)
      audio.removeEventListener('loadedmetadata', handleMetadataLoaded)
      audio.removeEventListener('ended', handleEnded)
      audio.removeEventListener('error', handleAudioError)
    }
  }, [
    activeTrack,
    isShuffle,
    playbackSource,
    queuedTrackIds,
    repeatMode,
    tracks,
  ])

  useEffect(() => {
    if (playbackSource !== 'demo') {
      const audio = audioRef.current
      audio.pause()
      setIsPlaying(false)
      setProgress(0)
      setCurrentTime(0)
      setDuration(0)
      return
    }

    const audio = audioRef.current
    const sourceUrl = demoAudioUrls[activeTrack % demoAudioUrls.length]

    if (audio.src !== sourceUrl) {
      audio.src = sourceUrl
      audio.load()
    }

    setProgress(0)
    setCurrentTime(0)
    setDuration(0)

    if (isPlaying) {
      audio.play().catch(() => {
        setIsPlaying(false)
        setStatusText('Tap Play once to allow audio in browser.')
      })
    }
  }, [activeTrack, demoAudioUrls, isPlaying, playbackSource])

  const baseTracks =
    libraryMode === 'favorites'
      ? tracks.filter((track) => likedTracks.includes(track.id))
      : tracks

  const normalizedSearchTerm = searchTerm.trim().toLowerCase()

  const visibleTracks = baseTracks.filter((track) => {
    const searchableText = `${track.title} ${track.artist}`.toLowerCase()
    const matchesSearch = !normalizedSearchTerm || searchableText.includes(normalizedSearchTerm)
    const matchesArtist = artistFilter === 'all' || track.artist === artistFilter
    return matchesSearch && matchesArtist
  })

  const queuedTracks = queuedTrackIds
    .map((trackId) => tracks.find((track) => track.id === trackId))
    .filter(Boolean)

  const switchTrack = (nextIndex, customStatus) => {
    setActiveTrack(nextIndex)
    setStatusText(
      customStatus ?? `Now focused: ${tracks[nextIndex].title} by ${tracks[nextIndex].artist}.`,
    )
  }

  const getRandomTrackIndex = () => {
    if (tracks.length <= 1) return activeTrack

    let randomIndex = activeTrack
    while (randomIndex === activeTrack) {
      randomIndex = Math.floor(Math.random() * tracks.length)
    }

    return randomIndex
  }

  const playNextTrack = (fromEnded = false) => {
    if (queuedTrackIds.length > 0) {
      const queuedTrackId = queuedTrackIds[0]
      const queuedIndex = tracks.findIndex((track) => track.id === queuedTrackId)

      setQueuedTrackIds((currentQueue) => currentQueue.slice(1))

      if (queuedIndex >= 0) {
        switchTrack(queuedIndex, `Playing from queue: ${tracks[queuedIndex].title}.`)
        return true
      }
    }

    if (fromEnded && repeatMode === 'one') {
      if (playbackSource === 'demo') {
        const audio = audioRef.current
        audio.currentTime = 0
        audio.play().catch(() => {
          setIsPlaying(false)
        })
        setIsPlaying(true)
        setStatusText('Repeat One is ON. Replaying current track.')
        return true
      }

      handlePlayRealTrack(currentTrack)
      setStatusText('Repeat One is ON. Replaying current track in original mode.')
      return true
    }

    const nextIndex = isShuffle
      ? getRandomTrackIndex()
      : activeTrack + 1 < tracks.length
        ? activeTrack + 1
        : repeatMode === 'all'
          ? 0
          : null

    if (nextIndex === null) {
      return false
    }

    switchTrack(nextIndex, `Auto switched to: ${tracks[nextIndex].title}.`)
    return true
  }

  const handleStartListening = () => {
    if (playbackSource === 'original') {
      handlePlayRealTrack(tracks[activeTrack])
      return
    }

    const audio = audioRef.current

    setIsPlaying(true)
    audio.play()
      .then(() => {
        setStatusText(`Playing ${tracks[activeTrack].title}. Enjoy the beat.`)
      })
      .catch(() => {
        setIsPlaying(false)
        setStatusText('Browser blocked autoplay. Press Play in controls.')
      })
  }

  const handleExploreLibrary = () => {
    const newMode = libraryMode === 'trending' ? 'favorites' : 'trending'
    setLibraryMode(newMode)
    setStatusText(
      newMode === 'favorites'
        ? 'Showing your liked tracks only.'
        : 'Showing full trending library.',
    )
  }

  const handlePreviousTrack = () => {
    const previousIndex = isShuffle
      ? getRandomTrackIndex()
      : activeTrack === 0
        ? tracks.length - 1
        : activeTrack - 1
    switchTrack(previousIndex)
  }

  const handleNextTrack = () => {
    const movedToNext = playNextTrack(false)
    if (!movedToNext) {
      setStatusText('No next track available. Enable Repeat All or add songs to queue.')
    }
  }

  const handleAddToQueue = (trackId) => {
    if (trackId === currentTrack.id) {
      setStatusText('Current track is already playing.')
      return
    }

    setQueuedTrackIds((currentQueue) => {
      if (currentQueue.includes(trackId)) {
        setStatusText('Track already in queue.')
        return currentQueue
      }

      const nextQueue = [...currentQueue, trackId]
      const queuedTrack = tracks.find((track) => track.id === trackId)
      if (queuedTrack) {
        setStatusText(`Queued: ${queuedTrack.title}.`)
      }
      return nextQueue
    })
  }

  const handleRemoveFromQueue = (trackId) => {
    setQueuedTrackIds((currentQueue) => currentQueue.filter((id) => id !== trackId))
    setStatusText('Removed track from queue.')
  }

  const handleClearQueue = () => {
    setQueuedTrackIds([])
    setStatusText('Queue cleared.')
  }

  const handleToggleShuffle = () => {
    setIsShuffle((current) => {
      const nextState = !current
      setStatusText(nextState ? 'Shuffle enabled.' : 'Shuffle disabled.')
      return nextState
    })
  }

  const handleCycleRepeat = () => {
    setRepeatMode((current) => {
      const nextMode = current === 'off' ? 'all' : current === 'all' ? 'one' : 'off'
      setStatusText(
        nextMode === 'off'
          ? 'Repeat is OFF.'
          : nextMode === 'all'
            ? 'Repeat All enabled.'
            : 'Repeat One enabled.',
      )
      return nextMode
    })
  }

  const handlePlayPause = () => {
    if (playbackSource === 'original') {
      handlePlayRealTrack(tracks[activeTrack])
      return
    }

    const audio = audioRef.current

    if (isPlaying) {
      audio.pause()
      setIsPlaying(false)
      setStatusText('Playback paused.')
      return
    }

    audio.play()
      .then(() => {
        setIsPlaying(true)
        setStatusText('Playback resumed.')
      })
      .catch(() => {
        setIsPlaying(false)
        setStatusText('Unable to play audio. Try again.')
      })
  }

  const handleViewAll = () => {
    setLibraryMode('trending')
    setSearchTerm('')
    setArtistFilter('all')
    setStatusText('All trending tracks are visible now. Filters reset.')
  }

  const [embedReloadKey, setEmbedReloadKey] = useState(0)
  const [shouldAutoplayEmbed, setShouldAutoplayEmbed] = useState(false)

  const postYoutubeCommand = (command) => {
    const iframeWindow = iframeRef.current?.contentWindow
    if (!iframeWindow) return false

    iframeWindow.postMessage(
      JSON.stringify({
        event: 'command',
        func: command,
        args: [],
      }),
      '*',
    )

    return true
  }

  const queueYoutubePlayAttempt = () => {
    ;[150, 450, 900].forEach((delay) => {
      window.setTimeout(() => {
        postYoutubeCommand('playVideo')
      }, delay)
    })
  }

  const handlePlayRealTrack = (track) => {
    if (playbackSource !== 'original') {
      setPlaybackSource('original')
    }

    const audio = audioRef.current
    audio.pause()
    setIsPlaying(false)

    const sourceIndex = tracks.findIndex((item) => item.id === track.id)
    if (sourceIndex >= 0 && sourceIndex !== activeTrack) {
      setActiveTrack(sourceIndex)
    }

    if (sourceIndex >= 0 && sourceIndex === activeTrack) {
      queueYoutubePlayAttempt()
    }

    setShouldAutoplayEmbed(true)
    setEmbedReloadKey((current) => current + 1)
    setStatusText(`Loaded original source in app for ${track.title}. If autoplay blocks, press play on embedded player.`)
  }

  const handleUseDemoAudio = () => {
    setPlaybackSource('demo')
    setStatusText('Switched to demo in-app audio playback.')
  }

  const handleUseOriginalSource = () => {
    setPlaybackSource('original')
    setStatusText('Switched to original source playback via YouTube.')
  }

  const currentTrackEmbedUrl = buildYoutubeEmbedUrl(currentTrack, shouldAutoplayEmbed)

  useEffect(() => {
    if (!shouldAutoplayEmbed) return
    const timeout = window.setTimeout(() => {
      setShouldAutoplayEmbed(false)
    }, 300)

    return () => window.clearTimeout(timeout)
  }, [shouldAutoplayEmbed])

  const handleEmbedLoaded = () => {
    if (!shouldAutoplayEmbed) return
    queueYoutubePlayAttempt()
  }

  const handleSeekChange = (event) => {
    const audio = audioRef.current
    const nextProgress = Number(event.target.value)
    const safeDuration = audio.duration || duration

    if (!safeDuration || Number.isNaN(safeDuration)) return

    const nextTime = (nextProgress / 100) * safeDuration
    audio.currentTime = nextTime
    setProgress(nextProgress)
    setCurrentTime(nextTime)
  }

  const handleSeekBy = (seconds) => {
    const audio = audioRef.current
    const safeDuration = audio.duration || duration

    if (!safeDuration || Number.isNaN(safeDuration)) return

    const nextTime = Math.min(safeDuration, Math.max(0, audio.currentTime + seconds))
    audio.currentTime = nextTime
    setCurrentTime(nextTime)
    setProgress((nextTime / safeDuration) * 100)
  }

  const handleFocusControls = () => {
    quickControlsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    setStatusText('Focused quick controls panel.')
  }

  useKeyboardShortcuts({
    currentTrackId: currentTrack.id,
    onPlayPause: handlePlayPause,
    onSeekBy: handleSeekBy,
    onNextTrack: handleNextTrack,
    onPreviousTrack: handlePreviousTrack,
    onToggleLike: toggleLike,
    onToggleShuffle: handleToggleShuffle,
    onCycleRepeat: handleCycleRepeat,
    onOpenShortcuts: () => setIsShortcutsModalOpen(true),
    onCloseShortcuts: () => setIsShortcutsModalOpen(false),
    setStatusText,
  })

  return (
    <>
      <main className="app-shell">
        <HeroPanel
          playbackSource={playbackSource}
          libraryMode={libraryMode}
          statusText={statusText}
          currentTrack={currentTrack}
          progress={progress}
          currentTime={currentTime}
          duration={duration}
          isPlaying={isPlaying}
          isShuffle={isShuffle}
          repeatMode={repeatMode}
          tracksLength={tracks.length}
          quickControlsRef={quickControlsRef}
          formatTime={formatTime}
          onStartListening={handleStartListening}
          onExploreLibrary={handleExploreLibrary}
          onUseOriginalSource={handleUseOriginalSource}
          onUseDemoAudio={handleUseDemoAudio}
          onOpenShortcuts={() => setIsShortcutsModalOpen(true)}
          onSeekChange={handleSeekChange}
          onSeekBy={handleSeekBy}
          onPlayRealTrack={handlePlayRealTrack}
          onPreviousTrack={handlePreviousTrack}
          onPlayPause={handlePlayPause}
          onNextTrack={handleNextTrack}
          onToggleShuffle={handleToggleShuffle}
          onCycleRepeat={handleCycleRepeat}
        />

        <PlaylistPanel
          libraryMode={libraryMode}
          searchTerm={searchTerm}
          artistFilter={artistFilter}
          artistOptions={artistOptions}
          visibleTracks={visibleTracks}
          likedTracks={likedTracks}
          activeTrack={activeTrack}
          tracks={tracks}
          queuedTrackIds={queuedTrackIds}
          queuedTracks={queuedTracks}
          currentTrack={currentTrack}
          currentTrackEmbedUrl={currentTrackEmbedUrl}
          embedReloadKey={embedReloadKey}
          iframeRef={iframeRef}
          progress={progress}
          onViewAll={handleViewAll}
          onSearchChange={(event) => setSearchTerm(event.target.value)}
          onArtistFilterChange={(event) => setArtistFilter(event.target.value)}
          onSwitchTrack={switchTrack}
          onToggleLike={toggleLike}
          onPlayRealTrack={handlePlayRealTrack}
          onAddToQueue={handleAddToQueue}
          onClearQueue={handleClearQueue}
          onRemoveFromQueue={handleRemoveFromQueue}
          onEmbedLoaded={handleEmbedLoaded}
        />
      </main>

      <div className={`toast ${isToastVisible ? 'show' : ''}`} role="status" aria-live="polite">
        {toastText}
      </div>

      <button type="button" className="mini-player" onClick={handleFocusControls}>
        <div className="mini-track-meta">
          <strong>{currentTrack.title}</strong>
          <span>{currentTrack.artist}</span>
        </div>
        <div className="mini-actions">
          <span className="mini-chip">{isPlaying ? 'Playing' : 'Paused'}</span>
          <span className="mini-chip">{queuedTracks.length} queued</span>
        </div>
      </button>

      {isShortcutsModalOpen ? (
        <div className="shortcuts-modal-backdrop" onClick={() => setIsShortcutsModalOpen(false)}>
          <section
            className="shortcuts-modal"
            onClick={(event) => event.stopPropagation()}
            aria-label="Keyboard shortcuts help"
          >
            <div className="shortcuts-modal-header">
              <h3>Keyboard Shortcuts</h3>
              <button
                type="button"
                className="control-btn"
                onClick={() => setIsShortcutsModalOpen(false)}
              >
                Close
              </button>
            </div>
            <ul className="shortcuts-list">
              <li><span>Space</span><strong>Play / Pause</strong></li>
              <li><span>Arrow Left / Arrow Right</span><strong>Previous / Next track</strong></li>
              <li><span>Shift + Arrow Left / Right</span><strong>Seek -10s / +10s</strong></li>
              <li><span>L</span><strong>Like current track</strong></li>
              <li><span>S</span><strong>Toggle shuffle</strong></li>
              <li><span>R</span><strong>Cycle repeat mode</strong></li>
              <li><span>?</span><strong>Open this shortcuts help</strong></li>
              <li><span>Esc</span><strong>Close shortcuts help</strong></li>
            </ul>
          </section>
        </div>
      ) : null}
    </>
  )
}

export default App
