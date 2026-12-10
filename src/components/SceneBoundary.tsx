import { Component, type ReactNode } from 'react'
import { markSceneReady } from '../store/preload'

/**
 * If WebGL is unavailable (or the 3D scene throws), the page still works: all content is HTML.
 * We just render a plain dark backdrop and let the preloader finish.
 */
export class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch() {
    markSceneReady()
  }

  render() {
    if (this.state.failed) {
      return (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-0 bg-ink"
          style={{
            backgroundImage:
              'radial-gradient(ellipse at 70% 40%, rgba(232,217,168,0.08), transparent 60%)',
          }}
        />
      )
    }
    return this.props.children
  }
}
