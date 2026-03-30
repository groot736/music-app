import PlayerCard from './PlayerCard'

function PlaylistPanel({
  libraryMode,
  searchTerm,
  artistFilter,
  artistOptions,
  visibleTracks,
  likedTracks,
  activeTrack,
  tracks,
  queuedTrackIds,
  queuedTracks,
  currentTrack,
  currentTrackEmbedUrl,
  embedReloadKey,
  iframeRef,
  progress,
  onViewAll,
  onSearchChange,
  onArtistFilterChange,
  onSwitchTrack,
  onToggleLike,
  onPlayRealTrack,
  onAddToQueue,
  onClearQueue,
  onRemoveFromQueue,
  onEmbedLoaded,
}) {
  return (
    <section className="playlist-panel">
      <div className="panel-header">
        <h2>{libraryMode === 'trending' ? 'Trending Right Now' : 'Your Favorites'}</h2>
        <button type="button" className="btn btn-small" onClick={onViewAll}>
          View All
        </button>
      </div>

      <div className="filter-bar" aria-label="Track filters">
        <input
          type="search"
          className="filter-input"
          value={searchTerm}
          onChange={onSearchChange}
          placeholder="Search song or artist"
          aria-label="Search song or artist"
        />
        <select
          className="filter-select"
          value={artistFilter}
          onChange={onArtistFilterChange}
          aria-label="Filter by artist"
        >
          <option value="all">All Artists</option>
          {artistOptions.slice(1).map((artist) => (
            <option key={artist} value={artist}>
              {artist}
            </option>
          ))}
        </select>
        <p className="results-count">{visibleTracks.length} results</p>
      </div>

      <ul className="track-list" aria-label="Trending tracks">
        {visibleTracks.map((track) => {
          const isLiked = likedTracks.includes(track.id)
          const sourceIndex = tracks.findIndex((item) => item.id === track.id)
          const isActive = activeTrack === sourceIndex

          return (
            <li
              key={track.id}
              className={`track-item ${isActive ? 'active' : ''}`}
              onClick={() => onSwitchTrack(sourceIndex)}
            >
              <span className="track-rank">{String(sourceIndex + 1).padStart(2, '0')}</span>

              <div className="track-meta">
                <h3>{track.title}</h3>
                <p>
                  {track.artist} • {track.genre}
                </p>
              </div>

              <span className="track-time">{track.length}</span>

              <button
                type="button"
                className={`like-btn ${isLiked ? 'liked' : ''}`}
                onClick={(event) => {
                  event.stopPropagation()
                  onToggleLike(track.id)
                }}
              >
                {isLiked ? 'Liked' : 'Like'}
              </button>

              <button
                type="button"
                className="like-btn real-link"
                onClick={(event) => {
                  event.stopPropagation()
                  onPlayRealTrack(track)
                }}
              >
                Original
              </button>

              <button
                type="button"
                className="like-btn queue-btn"
                onClick={(event) => {
                  event.stopPropagation()
                  onAddToQueue(track.id)
                }}
              >
                {queuedTrackIds.includes(track.id) ? 'Queued' : 'Queue'}
              </button>
            </li>
          )
        })}

        {visibleTracks.length === 0 ? (
          <li className="empty-state">
            {libraryMode === 'favorites'
              ? 'No matching favorites found. Try another search or add more liked tracks.'
              : 'No tracks match your search. Try a different keyword or artist.'}
          </li>
        ) : null}
      </ul>

      <article className="queue-card">
        <div className="queue-header">
          <p className="now-playing">Up Next</p>
          <button
            type="button"
            className="btn btn-small"
            onClick={onClearQueue}
            disabled={queuedTracks.length === 0}
          >
            Clear Queue
          </button>
        </div>

        {queuedTracks.length === 0 ? (
          <p className="queue-empty">No tracks in queue. Tap Queue on any song.</p>
        ) : (
          <ol className="queue-list">
            {queuedTracks.map((track) => (
              <li key={`queue-${track.id}`} className="queue-item">
                <div>
                  <strong>{track.title}</strong>
                  <p>{track.artist}</p>
                </div>
                <button
                  type="button"
                  className="like-btn"
                  onClick={() => onRemoveFromQueue(track.id)}
                >
                  Remove
                </button>
              </li>
            ))}
          </ol>
        )}
      </article>

      <PlayerCard
        currentTrack={currentTrack}
        currentTrackEmbedUrl={currentTrackEmbedUrl}
        embedReloadKey={embedReloadKey}
        iframeRef={iframeRef}
        onEmbedLoaded={onEmbedLoaded}
        onPlayRealTrack={onPlayRealTrack}
        progress={progress}
      />
    </section>
  )
}

export default PlaylistPanel
