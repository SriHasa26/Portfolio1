import { useTransition } from '../store/transition'

/** Full-screen cross-fade that covers the route change between the doors and a category page. */
export function TransitionOverlay() {
  const { cover } = useTransition()
  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[70] bg-ink transition-opacity duration-[800ms] ease-in-out ${
        cover ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
      style={{
        backgroundImage: 'radial-gradient(ellipse at 50% 55%, rgba(255,200,130,0.16), transparent 60%)',
      }}
    />
  )
}
