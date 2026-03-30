import { fireEvent, render, screen } from '@testing-library/react'
import HeroPanel from './HeroPanel'

function buildProps(overrides = {}) {
  return {
    playbackSource: 'demo',
    libraryMode: 'trending',
    statusText: 'Ready',
    currentTrack: { title: 'Kesariya', artist: 'Arijit Singh' },
    progress: 35,
    currentTime: 70,
    duration: 200,
    isPlaying: false,
    isShuffle: false,
    repeatMode: 'off',
    tracksLength: 100,
    quickControlsRef: { current: null },
    formatTime: (value) => `${value}s`,
    onStartListening: vi.fn(),
    onExploreLibrary: vi.fn(),
    onUseOriginalSource: vi.fn(),
    onUseDemoAudio: vi.fn(),
    onOpenShortcuts: vi.fn(),
    onSeekChange: vi.fn(),
    onSeekBy: vi.fn(),
    onPlayRealTrack: vi.fn(),
    onPreviousTrack: vi.fn(),
    onPlayPause: vi.fn(),
    onNextTrack: vi.fn(),
    onToggleShuffle: vi.fn(),
    onCycleRepeat: vi.fn(),
    ...overrides,
  }
}

describe('HeroPanel', () => {
  it('renders current track details and key controls', () => {
    render(<HeroPanel {...buildProps()} />)

    expect(screen.getByRole('heading', { name: 'PulsePlay Music' })).toBeInTheDocument()
    expect(screen.getByText('Kesariya')).toBeInTheDocument()
    expect(screen.getByText('Arijit Singh')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Start Demo Listening' })).toBeInTheDocument()
  })

  it('calls interaction handlers for quick actions', () => {
    const props = buildProps()
    render(<HeroPanel {...props} />)

    fireEvent.click(screen.getByRole('button', { name: 'Shortcuts' }))
    fireEvent.click(screen.getByRole('button', { name: 'Play' }))
    fireEvent.click(screen.getByRole('button', { name: 'Shuffle Off' }))

    expect(props.onOpenShortcuts).toHaveBeenCalledTimes(1)
    expect(props.onPlayPause).toHaveBeenCalledTimes(1)
    expect(props.onToggleShuffle).toHaveBeenCalledTimes(1)
  })
})
