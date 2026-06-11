import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import App from '../App'

describe('App', () => {
  it('renders without crashing', () => {
    const { container } = render(<App />)
    expect(container.firstChild).not.toBeNull()
  })

  it('displays the GamePicker on initial load', () => {
    render(<App />)
    // GamePicker hero heading is shown when no game is active
    expect(screen.getByText('What are we playing?')).toBeInTheDocument()
  })

  it('shows all game cards in the picker', () => {
    render(<App />)
    // Spot-check a few game names rendered by GamePicker
    expect(screen.getByText('Matchy Match')).toBeInTheDocument()
    expect(screen.getByText('Wordle')).toBeInTheDocument()
    expect(screen.getByText('Sudoku')).toBeInTheDocument()
  })
})
