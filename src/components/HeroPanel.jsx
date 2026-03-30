function HeroPanel({
  playbackSource,
  libraryMode,
  statusText,
  currentTrack,
  progress,
  currentTime,
  duration,
  isPlaying,
  isShuffle,
  repeatMode,
  tracksLength,
  quickControlsRef,
  formatTime,
  onStartListening,
  onExploreLibrary,
  onUseOriginalSource,
  onUseDemoAudio,
  onOpenShortcuts,
  onSeekChange,
  onSeekBy,
  onPlayRealTrack,
  onPreviousTrack,
  onPlayPause,
  onNextTrack,
  onToggleShuffle,
  onCycleRepeat,
}) {
  return (
    <section className="hero-panel">
      <p className="eyebrow">Now Streaming</p>
      <h1>PulsePlay Music</h1>
      <p className="hero-copy">
        Enjoy a curated Top 100 Bollywood Hindi songs playlist with smooth controls and an immersive
        listening experience.
      </p>
      <p className="status-chip">
        {playbackSource === 'demo'
          ? 'Demo mode is ON. Switch to Original for real songs.'
          : 'Original mode is ON. Play opens the real song source on YouTube.'}
      </p>

      <div className="hero-actions">
        <button type="button" className="btn btn-primary" onClick={onStartListening}>
          {playbackSource === 'demo' ? 'Start Demo Listening' : 'Play Original Song'}
        </button>
        <button type="button" className="btn btn-ghost" onClick={onExploreLibrary}>
          {libraryMode === 'trending' ? 'Explore Favorites' : 'Explore Library'}
        </button>
        <button type="button" className="btn btn-ghost" onClick={onUseOriginalSource}>
          Original Mode
        </button>
        <button type="button" className="btn btn-ghost" onClick={onUseDemoAudio}>
          Demo Mode
        </button>
      </div>

      <p className="status-chip">{statusText}</p>

      <div className="quick-controls" aria-label="Quick player controls" ref={quickControlsRef}>
        <p className="quick-label">Quick Controls</p>
        <div className="shortcuts-row">
          <p className="shortcuts-hint">Shortcuts: Space, Left/Right, Shift+Left/Right, L, S, R</p>
          <button type="button" className="control-btn shortcut-help-btn" onClick={onOpenShortcuts}>
            Shortcuts
          </button>
        </div>

        <h3>{currentTrack.title}</h3>
        <p>{currentTrack.artist}</p>

        <div className="progress-wrap quick-progress" role="progressbar" aria-valuenow={progress}>
          <span className="progress-fill" style={{ width: `${progress}%` }} />
        </div>

        <div className="seek-row" aria-label="Seek controls">
          <span>{formatTime(currentTime)}</span>
          <input
            type="range"
            min="0"
            max="100"
            step="0.1"
            value={progress}
            onChange={onSeekChange}
            className="seek-slider"
            aria-label="Seek timeline"
          />
          <span>{formatTime(duration)}</span>
        </div>

        <div className="jump-controls">
          <button type="button" className="control-btn" onClick={() => onSeekBy(-10)}>
            -10s
          </button>
          <button type="button" className="control-btn" onClick={() => onSeekBy(10)}>
            +10s
          </button>
          <button type="button" className="control-btn real-play" onClick={() => onPlayRealTrack(currentTrack)}>
            Original
          </button>
        </div>

        <div className="player-controls left-controls">
          <button type="button" className="control-btn" onClick={onPreviousTrack}>
            Back
          </button>
          <button type="button" className="control-btn play" onClick={onPlayPause}>
            {isPlaying ? 'Pause' : 'Play'}
          </button>
          <button type="button" className="control-btn" onClick={onNextTrack}>
            Next
          </button>
        </div>

        <div className="player-controls">
          <button
            type="button"
            className={`control-btn mode-btn ${isShuffle ? 'active-mode' : ''}`}
            onClick={onToggleShuffle}
          >
            Shuffle {isShuffle ? 'On' : 'Off'}
          </button>
          <button
            type="button"
            className={`control-btn mode-btn ${repeatMode !== 'off' ? 'active-mode' : ''}`}
            onClick={onCycleRepeat}
          >
            Repeat {repeatMode === 'off' ? 'Off' : repeatMode === 'all' ? 'All' : 'One'}
          </button>
        </div>
      </div>

      <div className="stats-grid">
        <article>
          <p>Artists</p>
          <h3>1.2K+</h3>
        </article>
        <article>
          <p>Tracks</p>
          <h3>{tracksLength}</h3>
        </article>
        <article>
          <p>Playlists</p>
          <h3>540</h3>
        </article>
      </div>
    </section>
  )
}

export default HeroPanel
