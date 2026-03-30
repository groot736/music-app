function PlayerCard({
  currentTrack,
  currentTrackEmbedUrl,
  embedReloadKey,
  iframeRef,
  onEmbedLoaded,
  onPlayRealTrack,
  progress,
}) {
  return (
    <article className="player-card">
      <p className="now-playing">Now Playing</p>
      <h3>{currentTrack.title}</h3>
      <p>{currentTrack.artist}</p>
      <p className="helper-copy">Playback controls are pinned on the left panel.</p>

      <div className="youtube-embed-wrap">
        <iframe
          key={`${currentTrack.id}-${embedReloadKey}`}
          ref={iframeRef}
          className="youtube-embed"
          src={currentTrackEmbedUrl}
          title={`YouTube player for ${currentTrack.title}`}
          onLoad={onEmbedLoaded}
          loading="eager"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      </div>

      <button type="button" className="control-btn real-play player-open-btn" onClick={() => onPlayRealTrack(currentTrack)}>
        Play In App
      </button>

      <div className="progress-wrap" role="progressbar" aria-valuenow={progress}>
        <span className="progress-fill" style={{ width: `${progress}%` }} />
      </div>
    </article>
  )
}

export default PlayerCard
