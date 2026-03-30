import { fireEvent, render, screen } from '@testing-library/react'
import PlaylistPanel from './PlaylistPanel'

function buildProps(overrides = {}) {
  const tracks = [
    {
      id: 1,
      title: 'Kesariya',
      artist: 'Arijit Singh',
      genre: 'Bollywood Hindi',
      length: '4:28',
    },
    {
      id: 2,
      title: 'Tum Hi Ho',
      artist: 'Arijit Singh',
      genre: 'Bollywood Hindi',
      length: '4:21',
    },
  ]

  return {
    libraryMode: 'trending',
    searchTerm: '',
    artistFilter: 'all',
    artistOptions: ['all', 'Arijit Singh'],
    visibleTracks: tracks,
    likedTracks: [2],
    activeTrack: 0,
    tracks,
    queuedTrackIds: [2],
    queuedTracks: [tracks[1]],
    currentTrack: tracks[0],
    currentTrackEmbedUrl: 'https://example.com',
    embedReloadKey: 1,
    iframeRef: { current: null },
    progress: 40,
    onViewAll: vi.fn(),
    onSearchChange: vi.fn(),
    onArtistFilterChange: vi.fn(),
    onSwitchTrack: vi.fn(),
    onToggleLike: vi.fn(),
    onPlayRealTrack: vi.fn(),
    onAddToQueue: vi.fn(),
    onClearQueue: vi.fn(),
    onRemoveFromQueue: vi.fn(),
    onEmbedLoaded: vi.fn(),
    ...overrides,
  }
}

describe('PlaylistPanel', () => {
  it('renders list and queue info', () => {
    render(<PlaylistPanel {...buildProps()} />)

    expect(screen.getByRole('heading', { name: 'Trending Right Now' })).toBeInTheDocument()
    expect(screen.getAllByText('Kesariya').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Tum Hi Ho').length).toBeGreaterThan(0)
    expect(screen.getByText('2 results', { exact: false })).toBeInTheDocument()
  })

  it('invokes callbacks from list and queue actions', () => {
    const props = buildProps()
    render(<PlaylistPanel {...props} />)

    fireEvent.click(screen.getAllByRole('button', { name: 'Queue' })[0])
    fireEvent.click(screen.getByRole('button', { name: 'Clear Queue' }))
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }))

    expect(props.onAddToQueue).toHaveBeenCalledWith(1)
    expect(props.onClearQueue).toHaveBeenCalledTimes(1)
    expect(props.onRemoveFromQueue).toHaveBeenCalledWith(2)
  })
})
