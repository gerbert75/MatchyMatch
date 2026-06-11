import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useDarkMode } from '../hooks/useDarkMode'

// ---------------------------------------------------------------------------
// Browser API stubs
// localStorage is available in jsdom; matchMedia is not — stub it out.
// ---------------------------------------------------------------------------
beforeEach(() => {
  localStorage.clear()

  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query) => ({
      matches: false, // default: light mode preference
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  })
})

afterEach(() => {
  // Clean up any dark class left on <html> between tests
  document.documentElement.classList.remove('dark')
})

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------
describe('useDarkMode', () => {
  it('defaults to light mode when localStorage is empty and OS prefers light', () => {
    const { result } = renderHook(() => useDarkMode())
    expect(result.current.dark).toBe(false)
  })

  it('defaults to dark mode when OS prefers dark and localStorage is empty', () => {
    window.matchMedia = vi.fn().mockImplementation((query) => ({
      matches: true, // OS prefers dark
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }))

    const { result } = renderHook(() => useDarkMode())
    expect(result.current.dark).toBe(true)
  })

  it('restores saved preference from localStorage', () => {
    localStorage.setItem('puzzlr-dark-mode', 'true')
    const { result } = renderHook(() => useDarkMode())
    expect(result.current.dark).toBe(true)
  })

  it('toggle() switches dark mode from false to true', () => {
    const { result } = renderHook(() => useDarkMode())
    expect(result.current.dark).toBe(false)

    act(() => result.current.toggle())

    expect(result.current.dark).toBe(true)
  })

  it('toggle() switches dark mode from true to false', () => {
    localStorage.setItem('puzzlr-dark-mode', 'true')
    const { result } = renderHook(() => useDarkMode())
    expect(result.current.dark).toBe(true)

    act(() => result.current.toggle())

    expect(result.current.dark).toBe(false)
  })

  it('adds "dark" class to <html> when dark is true', () => {
    const { result } = renderHook(() => useDarkMode())

    act(() => result.current.toggle()) // light → dark

    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })

  it('removes "dark" class from <html> when dark is false', () => {
    localStorage.setItem('puzzlr-dark-mode', 'true')
    const { result } = renderHook(() => useDarkMode())

    act(() => result.current.toggle()) // dark → light

    expect(document.documentElement.classList.contains('dark')).toBe(false)
  })

  it('persists the toggled value to localStorage', () => {
    const { result } = renderHook(() => useDarkMode())

    act(() => result.current.toggle()) // light → dark

    expect(localStorage.getItem('puzzlr-dark-mode')).toBe('true')
  })
})
