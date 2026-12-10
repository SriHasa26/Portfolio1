import { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "framer-motion";
import { milestones } from "../data/content";
import { STATION_U } from "../store/journey";
import { getLenis } from "../lib/lenis";

/**
 * The tunnel itself is drawn in the 3D world (three/JourneyScene). This section is tall and
 * pinned: scrolling through it flies the camera through the portals while the left-hand
 * year and milestone change with each one.
 */
export function Journey() {
  const [index, setIndex] = useState(0);
  const section = useRef<HTMLElement>(null);
  // the text steps aside while the tunnel hands over to the next chapter
  const { scrollYProgress } = useScroll({
    target: section,
    offset: ["start start", "end end"],
  });
  const fade = useTransform(scrollYProgress, [0.66, 0.78], [1, 0]);
  // which internship is on screen follows this section's own scroll position
  useMotionValueEvent(scrollYProgress, "change", (u) => {
    let k = 0;
    STATION_U.forEach((st, j) => {
      if (u >= st - 0.12) k = j;
    });
    setIndex(k);
  });
  const m = milestones[index];
  const goTo = (i: number) => {
    const el = section.current;
    if (!el) return;
    const y = el.offsetTop + (el.offsetHeight - window.innerHeight) * (STATION_U[i] - 0.06);
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(y);
    else window.scrollTo({ top: y, behavior: "smooth" });
  };

  return (
    // `data-tall`: the scroll system treats the full height as the flight (see useChapterScroll)
    <section
      ref={section}
      id="journey"
      data-chapter="journey"
      data-tall
      className="relative h-[600vh]"
    >
      <div className="sticky top-0 flex h-screen flex-col justify-center px-6 md:px-16">
        <motion.div style={{ opacity: fade }}>
          <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.25em] text-champagne/80">
            [06] Internships
          </p>
          <AnimatePresence mode="wait">
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="max-w-[min(92vw,46rem)]"
            >
              <p className="mb-2 flex flex-wrap items-center gap-x-3 font-mono text-xs uppercase tracking-[0.25em] text-cream/85">
                <span>
                  [0{index + 1}] {m.label}
                </span>
                <span className="text-champagne/80">{m.period}</span>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[9px] tracking-[0.2em] ${
                    m.status === "Completed"
                      ? "border-champagne/50 text-champagne"
                      : "border-cream/30 text-cream/80"
                  }`}
                >
                  {m.status}
                </span>
              </p>
              <p
                className={`font-serif italic leading-[0.85] tracking-tight text-champagne ${
                  m.short.length > 4
                    ? "text-[clamp(4rem,11vw,9rem)]"
                    : "text-[clamp(5rem,15vw,11rem)]"
                }`}
              >
                {m.short}
              </p>

              <div style={{ background: "rgba(5,5,6,0.82)" }} className="mt-5 rounded-3xl border border-white/15 p-5 shadow-[0_20px_60px_rgba(0,0,0,0.55)] backdrop-blur-xl md:p-7">
              <div className="flex items-center gap-4">
                <span className="grid h-14 shrink-0 place-items-center overflow-hidden rounded-2xl bg-cream px-3 shadow-[0_0_28px_rgba(232,217,168,0.25)]">
                  <img
                    src={m.logo}
                    alt={`${m.org} logo`}
                    className="h-9 w-auto max-w-[9rem] object-contain"
                  />
                </span>
                <div>
                  <p className="text-xl font-normal leading-tight text-white md:text-2xl">
                    {m.org}
                  </p>
                  <p className="text-[15px] text-champagne">
                    {m.title} · {m.duration}
                  </p>
                </div>
              </div>

              <p className="mt-4 text-base leading-relaxed text-white/95 md:text-[17px]">
                {m.summary}
              </p>

              <dl className="mt-4 grid gap-x-6 gap-y-3 text-[15px] leading-relaxed sm:grid-cols-2">
                <div>
                  <dt className="mb-1 font-mono text-[11px] uppercase tracking-[0.2em] text-champagne">
                    What I did
                  </dt>
                  <dd className="text-white/90">{m.did}</dd>
                </div>
                <div>
                  <dt className="mb-1 font-mono text-[11px] uppercase tracking-[0.2em] text-champagne">
                    What I gained
                  </dt>
                  <dd className="text-white/90">{m.gained}</dd>
                </div>
              </dl>

              <div className="mt-5 flex flex-wrap items-center gap-2">
                <a
                  href={m.url}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-full border border-champagne/60 bg-champagne/10 px-5 py-2 font-mono text-xs uppercase tracking-[0.18em] text-champagne transition-colors hover:bg-champagne hover:text-ink"
                >
                  Visit {m.urlLabel} ↗
                </a>
                {m.tags.map((t) => (
                  <span
                    key={t}
                    className="rounded-full border border-cream/30 px-3 py-1 font-mono text-[11px] tracking-wide text-white/85"
                  >
                    {t}
                  </span>
                ))}
              </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </motion.div>

        {/* progress ticks */}
        <ol
          aria-label="Internships"
          className="absolute bottom-8 left-6 flex gap-5 md:left-16"
        >
          {milestones.map((ms, i) => (
            <li key={ms.org}>
              <button
                type="button"
                onClick={() => goTo(i)}
                aria-current={i === index ? "step" : undefined}
                className="group flex flex-col items-start gap-2"
              >
                <span
                  className={`h-px transition-all duration-500 ${
                    i === index ? "w-14 bg-champagne" : "w-8 bg-cream/30 group-hover:bg-cream/60"
                  }`}
                />
                <span
                  className={`font-mono text-[10px] uppercase tracking-[0.2em] transition-colors ${
                    i === index ? "text-champagne" : "text-cream/55 group-hover:text-cream"
                  }`}
                >
                  {ms.short}
                </span>
              </button>
            </li>
          ))}
        </ol>
        <p className="absolute bottom-8 right-6 font-mono text-[10px] uppercase tracking-[0.3em] text-cream/65 md:right-16">
          {index < milestones.length - 1 ? "Scroll for the next internship ↓" : "Scroll to continue ↓"}
        </p>
      </div>
    </section>
  );
}
