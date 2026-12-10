import type { ReactNode } from 'react'
import type { MockKind } from '../data/content'

/** Stylised browser window with abstract UI inside (placeholder until real screenshots exist). */
function Frame({ accent, children }: { accent: string; children: ReactNode }) {
  return (
    <div className="relative mx-auto w-full max-w-[34rem]">
      <div
        aria-hidden
        className="absolute -inset-6 rounded-[2rem] opacity-40 blur-3xl"
        style={{ background: `radial-gradient(circle at 60% 40%, ${accent}, transparent 70%)` }}
      />
      <div className="relative overflow-hidden rounded-2xl border border-cream/10 bg-[#101012] shadow-2xl [transform:perspective(1400px)_rotateY(-6deg)_rotateX(2deg)]">
        <div className="flex items-center gap-1.5 border-b border-cream/10 px-4 py-2.5">
          <i className="h-2 w-2 rounded-full bg-cream/20" />
          <i className="h-2 w-2 rounded-full bg-cream/20" />
          <i className="h-2 w-2 rounded-full bg-cream/20" />
          <span className="ml-3 h-4 flex-1 rounded-full bg-cream/[0.06]" />
        </div>
        <div className="aspect-[4/3] p-4">{children}</div>
      </div>
    </div>
  )
}

const bar = 'rounded-full bg-cream/10'

function Route({ accent }: { accent: string }) {
  const route = 'M30 230 C110 230 90 120 170 120 S270 190 320 70'
  return (
    <div className="relative h-full overflow-hidden rounded-lg bg-[#0b0b0d] [background-image:linear-gradient(rgba(237,230,214,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(237,230,214,0.05)_1px,transparent_1px)] [background-size:28px_28px]">
      <svg viewBox="0 0 400 280" className="absolute inset-0 h-full w-full" fill="none">
        <path d={route} stroke={accent} strokeWidth="3" strokeLinecap="round" strokeDasharray="1 9" />
        <path d={route} stroke={accent} strokeWidth="1.5" strokeLinecap="round" opacity="0.5" />
        {[
          [30, 230],
          [170, 120],
          [320, 70],
        ].map(([x, y]) => (
          <g key={x}>
            <circle cx={x} cy={y} r="13" fill={accent} opacity="0.18" />
            <circle cx={x} cy={y} r="5" fill={accent} />
          </g>
        ))}
      </svg>
      <div className="absolute inset-x-3 bottom-3 flex items-center gap-3 rounded-lg bg-cream/[0.06] p-2.5">
        <span className="h-6 w-6 rounded-md" style={{ background: accent, opacity: 0.7 }} />
        <span className={`${bar} h-2 flex-1`} />
        <span className={`${bar} h-2 w-10`} />
      </div>
    </div>
  )
}

function Assistant({ accent }: { accent: string }) {
  return (
    <div className="flex h-full flex-col gap-2.5 rounded-lg bg-[#0b0b0d] p-3">
      <div className="mb-1 flex items-center gap-2">
        <span className={`${bar} h-2.5 w-24`} />
        <span className="ml-auto h-2.5 w-10 rounded-full" style={{ background: accent, opacity: 0.6 }} />
      </div>
      {[true, true, false, true].map((ok, i) => (
        <div key={i} className="flex items-center gap-3 rounded-lg bg-cream/[0.05] p-2.5">
          <span
            className="grid h-5 w-5 shrink-0 place-items-center rounded-full text-[10px]"
            style={{ background: ok ? accent : 'rgba(237,230,214,0.15)', color: '#050506' }}
          >
            {ok ? '✓' : '!'}
          </span>
          <span className={`${bar} h-2 flex-1`} />
          <span className={`${bar} h-2 w-8`} />
        </div>
      ))}
      <div className="mt-auto h-8 rounded-lg" style={{ background: accent, opacity: 0.55 }} />
    </div>
  )
}

function Chart({ accent }: { accent: string }) {
  const heights = [38, 55, 42, 70, 60, 84, 66, 92]
  return (
    <div className="flex h-full flex-col gap-3 rounded-lg bg-[#0b0b0d] p-3">
      <div className="flex gap-2">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex-1 rounded-lg bg-cream/[0.05] p-2.5">
            <span className={`${bar} block h-1.5 w-8`} />
            <span
              className="mt-2 block h-3 w-12 rounded-full"
              style={{ background: accent, opacity: 0.5 + i * 0.15 }}
            />
          </div>
        ))}
      </div>
      <div className="relative flex flex-1 items-end gap-2 rounded-lg bg-cream/[0.03] p-3">
        {heights.map((h, i) => (
          <span
            key={i}
            className="flex-1 rounded-t-sm"
            style={{ height: `${h}%`, background: accent, opacity: 0.25 + (i / 8) * 0.55 }}
          />
        ))}
        <svg
          viewBox="0 0 100 40"
          preserveAspectRatio="none"
          className="absolute inset-3 h-[calc(100%-1.5rem)] w-[calc(100%-1.5rem)]"
          fill="none"
        >
          <path
            d="M0 30 L14 24 L28 28 L42 16 L56 20 L70 10 L84 14 L100 4"
            stroke="#EDE6D6"
            strokeWidth="0.9"
            vectorEffect="non-scaling-stroke"
            opacity="0.8"
          />
        </svg>
      </div>
    </div>
  )
}

function Chat({ accent }: { accent: string }) {
  return (
    <div className="flex h-full flex-col gap-3 rounded-lg bg-[#0b0b0d] p-3">
      <div className="ml-auto w-3/5 rounded-2xl rounded-br-sm bg-cream/10 p-3">
        <span className={`${bar} block h-2 w-full`} />
        <span className={`${bar} mt-2 block h-2 w-2/3`} />
      </div>
      <div className="w-4/5 rounded-2xl rounded-bl-sm bg-cream/[0.05] p-3">
        {[100, 92, 70].map((w) => (
          <span key={w} className={`${bar} mb-2 block h-2`} style={{ width: `${w}%` }} />
        ))}
        <div className="mt-3 flex gap-2">
          {[1, 2, 3].map((n) => (
            <span
              key={n}
              className="rounded-md px-2 py-0.5 font-mono text-[9px]"
              style={{ background: accent, color: '#050506', opacity: 0.8 }}
            >
              [{n}]
            </span>
          ))}
        </div>
      </div>
      <div className="mt-auto flex items-center gap-2 rounded-full bg-cream/[0.06] p-2 pl-4">
        <span className={`${bar} h-2 flex-1`} />
        <span className="h-6 w-6 rounded-full" style={{ background: accent, opacity: 0.8 }} />
      </div>
    </div>
  )
}

function Landing({ accent }: { accent: string }) {
  return (
    <div className="flex h-full flex-col gap-3 rounded-lg bg-[#0b0b0d] p-3">
      <div className="flex items-center gap-2">
        <span className="h-3 w-3 rounded-sm" style={{ background: accent }} />
        <span className="ml-auto flex gap-2">
          {[1, 2, 3].map((n) => (
            <span key={n} className={`${bar} h-1.5 w-8`} />
          ))}
        </span>
      </div>
      <div className="relative flex-1 overflow-hidden rounded-lg bg-cream/[0.04] p-4">
        <span className="block h-3 w-3/5 rounded-full bg-cream/25" />
        <span className="mt-2 block h-3 w-2/5 rounded-full bg-cream/15" />
        <span className="mt-4 block h-6 w-20 rounded-full" style={{ background: accent, opacity: 0.8 }} />
        <span
          aria-hidden
          className="absolute -right-6 -top-6 h-28 w-28 rounded-full opacity-40 blur-xl"
          style={{ background: accent }}
        />
      </div>
      <div className="grid grid-cols-3 gap-2">
        {[0, 1, 2].map((i) => (
          <div key={i} className="rounded-lg bg-cream/[0.05] p-2">
            <span className="block aspect-[4/3] rounded-md" style={{ background: accent, opacity: 0.2 + i * 0.12 }} />
            <span className={`${bar} mt-2 block h-1.5 w-2/3`} />
          </div>
        ))}
      </div>
    </div>
  )
}

const kinds: Record<MockKind, (p: { accent: string }) => ReactNode> = {
  route: Route,
  assistant: Assistant,
  chart: Chart,
  chat: Chat,
  landing: Landing,
}

export function DeviceMockup({ kind, accent }: { kind: MockKind; accent: string }) {
  const Content = kinds[kind]
  return (
    <Frame accent={accent}>
      <Content accent={accent} />
    </Frame>
  )
}
