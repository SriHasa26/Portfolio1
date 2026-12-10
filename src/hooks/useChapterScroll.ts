import { useLayoutEffect, type RefObject } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { scrollState, setChapter } from '../store/scroll'
import { setLenis } from '../lib/lenis'
import { updateJourney } from '../store/journey'
import { reducedMotion } from '../lib/perf'

gsap.registerPlugin(ScrollTrigger)

/**
 * Lenis smooth scrolling synced to GSAP's ticker + ScrollTrigger.
 * The camera sits exactly on waypoint i when section i is centred in the viewport and
 * travels to waypoint i+1 as section i+1 scrolls to the centre (tall sections: see below). Global progress is
 * (chapterIndex + localProgress) / (chapterCount - 1), continuous across chapters.
 */
export function useChapterScroll(rootRef: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return

    const lenis = new Lenis({
      lerp: reducedMotion() ? 1 : 0.1,
      smoothWheel: !reducedMotion(),
      anchors: true,
    })
    setLenis(lenis)
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    const ctx = gsap.context(() => {
      const sections = gsap.utils.toArray<HTMLElement>('[data-chapter]', root)
      const last = sections.length - 1
      const vh = () => window.innerHeight
      const top = (el: HTMLElement) => el.getBoundingClientRect().top + window.scrollY
      // `data-tall` sections (the Journey tunnel) are pinned for their whole height: the camera
      // flies on to the next chapter while the section scrolls, instead of waiting for its centre.
      const tall = (el: HTMLElement) => el.hasAttribute('data-tall')
      const center = (el: HTMLElement) => top(el) + el.offsetHeight / 2 - vh() / 2

      /** Scroll position where the camera is parked on chapter i's waypoint. */
      const arrive = (i: number) => {
        const el = sections[i]
        const prev = sections[i - 1]
        if (tall(el)) return top(el)
        if (prev && tall(prev)) return top(prev) + prev.offsetHeight - vh()
        if (hold(el)) return top(el)
        return center(el)
      }
      /** Scroll position where the camera starts moving on from chapter i. */
      // `data-hold` sections keep the camera parked for their whole height (extra HTML screens
      // scroll past while the 3D scene stays put), then release it when the bottom arrives.
      const hold = (el: HTMLElement) => el.hasAttribute('data-hold')
      const leave = (i: number) => {
        const el = sections[i]
        if (tall(el)) return top(el)
        if (hold(el)) return top(el) + el.offsetHeight - vh()
        return center(el)
      }

      sections.forEach((el, i) => {
        if (i < last) {
          ScrollTrigger.create({
            trigger: el,
            start: () => leave(i),
            end: () => Math.max(leave(i) + 1, arrive(i + 1)),
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              scrollState.progress = Math.min(1, (i + self.progress) / last)
              updateJourney(scrollState.progress)
            },
          })
        }
        // active chapter = the one whose body covers the viewport centre
        ScrollTrigger.create({
          trigger: el,
          start: 'top center',
          end: 'bottom center',
          onToggle: (self) => {
            if (self.isActive) setChapter(i)
          },
        })
      })
    }, root)

    return () => {
      ctx.revert()
      gsap.ticker.remove(tick)
      lenis.destroy()
      setLenis(null)
    }
  }, [rootRef])
}
