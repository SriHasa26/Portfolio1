import { lazy, Suspense, useLayoutEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { SceneBoundary } from '../components/SceneBoundary'
import { Nav } from '../components/Nav'
import { useChapterScroll } from '../hooks/useChapterScroll'
import { scrollState, useActiveChapter } from '../store/scroll'
import { anim, finishAnim, startClosing } from '../store/transition'
import { chapters } from '../data/content'
import { Intro } from '../chapters/Intro'
import { About } from '../chapters/About'
import { Doors } from '../chapters/Doors'
import { Skills } from '../chapters/Skills'
import { Numbers } from '../chapters/Numbers'
import { Journey } from '../chapters/Journey'
import { Certifications } from '../chapters/Certifications'
import { Contact } from '../chapters/Contact'

function ChapterIndicator() {
  const active = useActiveChapter()
  return (
    <nav
      aria-label="Chapters"
      className="fixed right-5 top-1/2 z-20 hidden -translate-y-1/2 flex-col gap-3 md:flex"
    >
      {chapters.map((c, i) => (
        <a
          key={c.id}
          href={`#${c.id}`}
          aria-label={c.label}
          title={c.label}
          className={`relative h-2 w-2 rounded-full transition before:absolute before:-inset-3 before:content-[''] ${
            i === active ? 'scale-150 bg-champagne' : 'bg-cream/30'
          }`}
        />
      ))}
    </nav>
  )
}

// the whole three.js stack loads as its own chunk, so the HTML paints first
const World = lazy(() => import('../three/World').then((m) => ({ default: m.World })))

export default function Home() {
  const rootRef = useRef<HTMLElement>(null)
  const navigate = useNavigate()
  const location = useLocation()
  // captured once at mount: the router state is cleared right after it is consumed
  const [returnDoor] = useState<number>(
    () => (location.state as { returnDoor?: number } | null)?.returnDoor ?? -1,
  )

  // Coming back from a category page: jump to the doors chapter before the scroll triggers exist,
  // so the camera starts exactly where the dolly will pull out from.
  useLayoutEffect(() => {
    if (returnDoor < 0) return
    const el = document.getElementById('doors')
    if (el) window.scrollTo(0, el.offsetTop + el.offsetHeight / 2 - window.innerHeight / 2)
    scrollState.progress = 2 / (chapters.length - 1)
  }, [returnDoor])

  useChapterScroll(rootRef)

  useLayoutEffect(() => {
    anim.navigate = (to) => navigate(to)
    if (returnDoor >= 0) {
      startClosing(returnDoor)
      // consume the one-shot state so a refresh doesn't replay the pull-out
      navigate('.', { replace: true, state: null })
    } else {
      finishAnim()
    }
    return () => {
      anim.navigate = null
    }
  }, [navigate, returnDoor])

  return (
    <>
      <SceneBoundary>
        <Suspense fallback={null}>
          <World />
        </Suspense>
      </SceneBoundary>
      <Nav />
      <ChapterIndicator />
      <main ref={rootRef} className="relative z-10">
        <Intro />
        <About />
        <Doors />
        <Skills />
        <Numbers />
        <Journey />
        <Certifications />
        <Contact />
      </main>
    </>
  )
}
