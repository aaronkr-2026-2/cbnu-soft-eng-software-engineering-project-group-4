import { useEffect, useState, type KeyboardEvent, type RefObject } from 'react'
import { HERO_CONTENT, HERO_GATE_WORDS, PLATFORM_URL } from '@/config/site'

interface VillageHeroProps {
  heroRef: RefObject<HTMLElement | null>
}

const GUIDE_GREETINGS = ['어서 오세요!', 'Come on in!', 'Xush kelibsiz!', '¡Bienvenido!']

function handleSvgButtonKeyDown(
  event: KeyboardEvent<SVGGElement>,
  action: () => void,
) {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    action()
  }
}

/**
 * Village gate hero with an interactive gate scene, animated multilingual sign,
 * and rolling hills backdrop (animations disabled under reduced motion).
 */
export function VillageHero({ heroRef }: VillageHeroProps) {
  const [wordIndex, setWordIndex] = useState(0)
  const [lanternsLit, setLanternsLit] = useState(true)
  const [petalCount, setPetalCount] = useState(0)
  const [guideIndex, setGuideIndex] = useState(0)

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    let intervalId: number | undefined

    const syncAnimation = () => {
      if (intervalId !== undefined) {
        window.clearInterval(intervalId)
        intervalId = undefined
      }
      if (!motionQuery.matches && HERO_GATE_WORDS.length > 1) {
        intervalId = window.setInterval(() => {
          setWordIndex((prev) => (prev + 1) % HERO_GATE_WORDS.length)
        }, 2200)
      }
    }

    syncAnimation()
    motionQuery.addEventListener('change', syncAnimation)

    return () => {
      if (intervalId !== undefined) {
        window.clearInterval(intervalId)
      }
      motionQuery.removeEventListener('change', syncAnimation)
    }
  }, [])

  const cycleSignWord = () => {
    setWordIndex((prev) => (prev + 1) % HERO_GATE_WORDS.length)
  }

  const toggleLanterns = () => {
    setLanternsLit((prev) => !prev)
  }

  const shakeTree = () => {
    setPetalCount((prev) => prev + 1)
  }

  const greetVisitor = () => {
    setGuideIndex((prev) => (prev + 1) % GUIDE_GREETINGS.length)
  }

  return (
    <header className="hero" ref={heroRef}>
      {/* Gentle drifting clouds */}
      <svg
        className="hero-sky-clouds"
        viewBox="0 0 1200 420"
        preserveAspectRatio="xMidYMin slice"
        aria-hidden="true"
      >
        <g className="cloud-drift-slow">
          <path
            d="M110 130h116a24 24 0 0 0-4-47 34 34 0 0 0-64-10 26 26 0 0 0-48 16 21 21 0 0 0 0 41Z"
            fill="var(--paper)"
            stroke="var(--ink)"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </g>
        <g className="cloud-drift-fast">
          <path
            d="M520 96h88a18 18 0 0 0-3-36 26 26 0 0 0-49-8 20 20 0 0 0-36 12 16 16 0 0 0 0 32Z"
            fill="var(--paper)"
            stroke="var(--ink)"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </g>
        <g className="cloud-drift-slow">
          <path
            d="M930 142h124a24 24 0 0 0-4-47 35 35 0 0 0-67-11 26 26 0 0 0-53 16 21 21 0 0 0 0 42Z"
            fill="var(--paper)"
            stroke="var(--ink)"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </g>
      </svg>

      <div className="hero-inner">
        <div className="hero-copy">
          <div className="pill-tag paper">
            <span className="hero-eyebrow-dot" aria-hidden="true" />
            <span>{HERO_CONTENT.eyebrow}</span>
          </div>
          <h1>{HERO_CONTENT.headline}</h1>
          <p>{HERO_CONTENT.description}</p>
          <div className="row">
            <a className="btn" href={PLATFORM_URL}>
              {HERO_CONTENT.primaryCta}
            </a>
            <a className="btn alt" href="#how">
              {HERO_CONTENT.secondaryCta}
            </a>
          </div>
        </div>

        <div className="hero-scene">
          <svg viewBox="0 0 480 380" role="img" aria-label="Interactive village gate illustration">
            {/* Warm sun behind gate */}
            <g className="sun-spin-wrap" style={{ transformOrigin: '382px 76px' }}>
              <circle
                cx="382"
                cy="76"
                r="58"
                fill="none"
                stroke="var(--ink)"
                strokeWidth="2"
                strokeDasharray="6 9"
              />
            </g>
            <circle
              cx="382"
              cy="76"
              r="44"
              fill="var(--persimmon)"
              stroke="var(--ink)"
              strokeWidth="3"
            />
            {/* Sun happy eyes */}
            <circle cx="371" cy="73" r="2.5" fill="var(--ink)" />
            <circle cx="393" cy="73" r="2.5" fill="var(--ink)" />
            <path d="M376 82q6 5 12 0" fill="none" stroke="var(--ink)" strokeWidth="2.2" strokeLinecap="round" />

            {/* Ground mound & cobblestones */}
            <ellipse
              cx="236"
              cy="332"
              rx="206"
              ry="24"
              fill="#A9D5B5"
              stroke="var(--ink)"
              strokeWidth="3"
            />
            <path
              d="M180 314h112l26 46H154Z"
              fill="var(--road)"
              stroke="var(--ink)"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <ellipse cx="214" cy="332" rx="14" ry="5" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2" />
            <ellipse cx="252" cy="342" rx="16" ry="5" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2" />
            <ellipse cx="222" cy="350" rx="12" ry="4" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2" />

            {/* Interactive blossom tree */}
            <g
              className="scene-hotspot"
              role="button"
              tabIndex={0}
              aria-label="Shake blossom tree"
              onClick={shakeTree}
              onKeyDown={(e) => handleSvgButtonKeyDown(e, shakeTree)}
            >
              <rect x="64" y="226" width="16" height="94" rx="4" fill="#8A5A3C" stroke="var(--ink)" strokeWidth="3" />
              <g key={petalCount} className={petalCount > 0 ? 'tree-shake' : undefined}>
                <circle cx="72" cy="200" r="44" fill="var(--blossom)" stroke="var(--ink)" strokeWidth="3" />
                <circle cx="46" cy="216" r="24" fill="var(--blossom)" stroke="var(--ink)" strokeWidth="3" />
                <circle cx="98" cy="216" r="22" fill="var(--blossom)" stroke="var(--ink)" strokeWidth="3" />
                <circle cx="62" cy="186" r="5" fill="var(--paper)" />
                <circle cx="84" cy="204" r="4" fill="var(--paper)" />
                <circle cx="52" cy="214" r="3.5" fill="var(--paper)" />
                {/* Little resting bird on tree */}
                <ellipse cx="76" cy="154" rx="9" ry="7" fill="var(--sky)" stroke="var(--ink)" strokeWidth="2" />
                <path d="M84 153l6 2-6 2Z" fill="var(--persimmon)" stroke="var(--ink)" strokeWidth="1.5" />
                <circle cx="79" cy="152" r="1.5" fill="var(--ink)" />
              </g>
              {petalCount > 0 && (
                <g key={`petals-${petalCount}`} className="falling-petals">
                  <ellipse cx="44" cy="252" rx="5" ry="3" fill="var(--blossom)" stroke="var(--ink)" strokeWidth="1.5" />
                  <ellipse cx="96" cy="264" rx="4" ry="2.5" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.5" />
                  <ellipse cx="66" cy="278" rx="5" ry="3" fill="var(--blossom)" stroke="var(--ink)" strokeWidth="1.5" />
                </g>
              )}
            </g>

            {/* Cozy bush & flowers on right */}
            <path
              d="M352 324c0-24 18-40 38-40 16 0 28 10 34 22 14 2 22 12 22 24 0 8-6 14-14 14h-68c-8 0-12-8-12-20Z"
              fill="var(--celadon)"
              stroke="var(--ink)"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <circle cx="378" cy="306" r="5" fill="var(--blossom)" stroke="var(--ink)" strokeWidth="1.8" />
            <circle cx="404" cy="314" r="5" fill="var(--persimmon)" stroke="var(--ink)" strokeWidth="1.8" />

            {/* Gate wooden pillars & stone plinths */}
            <rect x="118" y="302" width="38" height="18" rx="4" fill="var(--sky)" stroke="var(--ink)" strokeWidth="3" />
            <rect x="316" y="302" width="38" height="18" rx="4" fill="var(--sky)" stroke="var(--ink)" strokeWidth="3" />
            <rect x="125" y="124" width="24" height="180" fill="#8A5A3C" stroke="var(--ink)" strokeWidth="3" />
            <rect x="323" y="124" width="24" height="180" fill="#8A5A3C" stroke="var(--ink)" strokeWidth="3" />

            {/* Crossbeam */}
            <rect x="108" y="128" width="256" height="18" rx="5" fill="#8A5A3C" stroke="var(--ink)" strokeWidth="3" />

            {/* Curved tiled roof */}
            <path
              d="M68 126Q236 86 404 126L386 94Q236 54 86 94Z"
              fill="var(--tile)"
              stroke="var(--ink)"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <path
              d="M98 100Q236 66 374 100"
              fill="none"
              stroke="var(--paper)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />

            {/* Interactive hanging lanterns */}
            <g
              className="scene-hotspot"
              role="button"
              tabIndex={0}
              aria-label={lanternsLit ? 'Dim gate lanterns' : 'Light gate lanterns'}
              onClick={toggleLanterns}
              onKeyDown={(e) => handleSvgButtonKeyDown(e, toggleLanterns)}
            >
              <g className={lanternsLit ? 'lantern-sway' : undefined} style={{ transformOrigin: '116px 146px' }}>
                {lanternsLit && (
                  <circle cx="116" cy="180" r="22" fill="var(--persimmon)" opacity="0.28" />
                )}
                <line x1="116" y1="146" x2="116" y2="166" stroke="var(--ink)" strokeWidth="2.5" />
                <rect
                  x="104"
                  y="166"
                  width="24"
                  height="28"
                  rx="10"
                  fill={lanternsLit ? 'var(--persimmon)' : 'var(--paper)'}
                  stroke="var(--ink)"
                  strokeWidth="2.5"
                />
                <line x1="106" y1="180" x2="126" y2="180" stroke="var(--ink)" strokeWidth="1.8" />
              </g>
              <g className={lanternsLit ? 'lantern-sway' : undefined} style={{ transformOrigin: '356px 146px' }}>
                {lanternsLit && (
                  <circle cx="356" cy="180" r="22" fill="var(--persimmon)" opacity="0.28" />
                )}
                <line x1="356" y1="146" x2="356" y2="166" stroke="var(--ink)" strokeWidth="2.5" />
                <rect
                  x="344"
                  y="166"
                  width="24"
                  height="28"
                  rx="10"
                  fill={lanternsLit ? 'var(--persimmon)' : 'var(--paper)'}
                  stroke="var(--ink)"
                  strokeWidth="2.5"
                />
                <line x1="346" y1="180" x2="366" y2="180" stroke="var(--ink)" strokeWidth="1.8" />
              </g>
            </g>

            {/* Interactive Gate Signboard */}
            <g
              className="scene-hotspot"
              role="button"
              tabIndex={0}
              aria-label="Cycle village sign language"
              onClick={cycleSignWord}
              onKeyDown={(e) => handleSvgButtonKeyDown(e, cycleSignWord)}
            >
              <line x1="182" y1="146" x2="182" y2="160" stroke="var(--ink)" strokeWidth="3" />
              <line x1="290" y1="146" x2="290" y2="160" stroke="var(--ink)" strokeWidth="3" />
              <rect
                x="142"
                y="160"
                width="188"
                height="68"
                rx="12"
                fill="var(--paper)"
                stroke="var(--ink)"
                strokeWidth="3"
              />
              <rect
                x="150"
                y="168"
                width="172"
                height="52"
                rx="8"
                fill="none"
                stroke="var(--ink)"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
              <text
                x="236"
                y="206"
                textAnchor="middle"
                fontSize="36"
                fontWeight="800"
                fill="var(--ink)"
                style={{ fontFamily: 'var(--body)' }}
              >
                {HERO_GATE_WORDS[wordIndex]}
              </text>
            </g>

            {/* Friendly gatekeeper villager with clickable greeting bubble */}
            <g
              className="scene-hotspot"
              role="button"
              tabIndex={0}
              aria-label="Talk to village greeter"
              onClick={greetVisitor}
              onKeyDown={(e) => handleSvgButtonKeyDown(e, greetVisitor)}
            >
              {/* Speech bubble */}
              <g key={guideIndex} className="pop-in">
                <rect
                  x="220"
                  y="236"
                  width="126"
                  height="32"
                  rx="14"
                  fill="var(--paper)"
                  stroke="var(--ink)"
                  strokeWidth="2.5"
                />
                <path
                  d="M254 268l-8 10-4-10"
                  fill="var(--paper)"
                  stroke="var(--ink)"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
                <text
                  x="283"
                  y="257"
                  textAnchor="middle"
                  fontSize="14"
                  fontWeight="700"
                  fill="var(--ink)"
                  style={{ fontFamily: 'var(--body)' }}
                >
                  {GUIDE_GREETINGS[guideIndex]}
                </text>
              </g>
              {/* Little character */}
              <g className="gentle-bob">
                <rect x="228" y="308" width="6" height="14" rx="3" fill="var(--ink)" />
                <rect x="238" y="308" width="6" height="14" rx="3" fill="var(--ink)" />
                <rect x="224" y="290" width="24" height="20" rx="8" fill="var(--blossom)" stroke="var(--ink)" strokeWidth="2.5" />
                <circle cx="236" cy="280" r="9" fill="#F3D2B3" stroke="var(--ink)" strokeWidth="2.5" />
                <circle cx="233" cy="279" r="1.4" fill="var(--ink)" />
                <circle cx="239" cy="279" r="1.4" fill="var(--ink)" />
                <path d="M233 283q3 3 6 0" fill="none" stroke="var(--ink)" strokeWidth="1.8" strokeLinecap="round" />
                <path d="M222 276q14-12 28 0Z" fill="var(--tile)" stroke="var(--ink)" strokeWidth="2.5" />
              </g>
            </g>
          </svg>
          <div className="scene-hint-pill">Tap the sign, lanterns, tree, or greeter</div>
        </div>
      </div>

      {/* Rolling hills & distant village roofs */}
      <svg
        className="hills"
        viewBox="0 0 1200 260"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <g stroke="var(--ink)" strokeWidth="2.5" strokeLinejoin="round">
          <rect x="172" y="74" width="38" height="32" fill="var(--paper)" />
          <path d="M166 76l25-20 25 20Z" fill="var(--blossom)" />
          <rect x="218" y="82" width="30" height="28" fill="var(--paper)" />
          <path d="M213 84l20-16 20 16Z" fill="var(--tile)" />
          <rect x="980" y="68" width="40" height="34" fill="var(--paper)" />
          <path d="M974 70l26-20 26 20Z" fill="var(--persimmon)" />
        </g>
        <path
          d="M0 120Q220 35 460 105T900 82T1200 118V260H0Z"
          fill="#A9D5B5"
          stroke="var(--ink)"
          strokeWidth="2.5"
        />
        <path
          d="M0 190Q310 110 610 182T1200 172V260H0Z"
          fill="var(--celadon)"
          stroke="var(--ink)"
          strokeWidth="2.5"
        />
      </svg>

      <div className="hint">{HERO_CONTENT.scrollHint} ↓</div>
    </header>
  )
}
