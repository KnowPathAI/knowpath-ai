import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { VideoPlayer } from './video-player'

const cues = [{ start: 0, end: 5, text: 'First line' }]

describe('VideoPlayer subtitles', () => {
  it('shows the Subtitles toggle and the cue when there are cues', () => {
    render(<VideoPlayer title="Lecture" durationSec={10} cues={cues} />)
    expect(screen.getByRole('button', { name: 'Subtitles' })).toBeInTheDocument()
    expect(screen.getByTestId('video-caption')).toHaveTextContent('First line')
  })

  it('has no Subtitles toggle and no tinted empty pill when there are no cues', () => {
    render(<VideoPlayer title="Lecture" durationSec={10} cues={[]} />)
    expect(screen.queryByRole('button', { name: 'Subtitles' })).not.toBeInTheDocument()
    const caption = screen.queryByTestId('video-caption')
    if (caption) {
      expect(caption).toBeEmptyDOMElement()
      expect(caption.className).not.toMatch(/bg-ink-foreground/)
    }
  })

  it('gives the seek slider a readable value', () => {
    render(<VideoPlayer title="Lecture" durationSec={45} cues={cues} />)
    expect(screen.getByRole('slider', { name: 'Seek' })).toHaveAttribute('aria-valuetext', '0:00 of 0:45')
  })
})
