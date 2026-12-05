import { useState, type KeyboardEvent } from 'react'

export type VillageArtVariant = 'square' | 'cafe' | 'kiosk' | 'park'

interface VillageHouseArtProps {
  variant: VillageArtVariant
}

function onSvgButtonKeyDown(
  event: KeyboardEvent<SVGGElement>,
  action: () => void,
) {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    action()
  }
}

const SIGN_DESTINATIONS = ['Café →', 'Subway ↗', 'Market ←', 'Bakery →']
const DOOR_GREETINGS = ['안녕하세요! Come in?', 'Ready for an errand?', 'Pick any door!']
const CAT_LINES = ['야옹~', 'Meow!', 'Purr~']

const CAFE_SPECIALS = ['Latte · ₩4.5', 'Yuzu · ₩4.0', 'Scone · ₩3.2']
const BARISTA_BUBBLES = [
  '라떼 나왔어요!',
  'One small latte!',
  '+20 beans!',
  '맛있게 드세요!',
]

const POSTBOX_NOTES = [
  'No mic required!',
  '2–5 min errands!',
  'Korean open first!',
  'Start free anytime!',
]

const NEIGHBOUR_CHATS = [
  '오늘 날씨 좋네요!',
  'Lovely day for a stroll!',
  'Qishloqqa xush kelibsiz!',
  '¡Hola, vecino!',
]

/**
 * Interactive illustrated storybook dioramas for each village stop.
 */
export function VillageHouseArt({ variant }: VillageHouseArtProps) {
  if (variant === 'cafe') return <CafeDiorama />
  if (variant === 'kiosk') return <KioskDiorama />
  if (variant === 'park') return <ParkDiorama />
  return <SquareDiorama />
}

function DioramaSkyBackdrop() {
  return (
    <>
      <rect x="0" y="0" width="360" height="290" fill="var(--sky)" />
      {/* Soft drifting clouds */}
      <g className="cloud-drift-slow">
        <path
          d="M36 62h62a14 14 0 0 0-2-27 20 20 0 0 0-38-6 15 15 0 0 0-28 10 12 12 0 0 0 6 23Z"
          fill="var(--paper)"
          stroke="var(--ink)"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      </g>
      <g className="cloud-drift-fast">
        <path
          d="M242 48h54a12 12 0 0 0-2-23 17 17 0 0 0-32-5 13 13 0 0 0-24 8 10 10 0 0 0 4 20Z"
          fill="var(--paper)"
          stroke="var(--ink)"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      </g>
      {/* Rolling celadon meadow at bottom */}
      <path
        d="M0 236Q90 212 180 232T360 224V290H0Z"
        fill="#A9D5B5"
        stroke="var(--ink)"
        strokeWidth="2.5"
      />
      <ellipse
        cx="180"
        cy="262"
        rx="145"
        ry="18"
        fill="var(--celadon)"
        stroke="var(--ink)"
        strokeWidth="2.5"
      />
    </>
  )
}

function SquareDiorama() {
  const [doorOpen, setDoorOpen] = useState(false)
  const [doorIndex, setDoorIndex] = useState(0)
  const [signIndex, setSignIndex] = useState(0)
  const [catIndex, setCatIndex] = useState(0)
  const [catActive, setCatActive] = useState(false)

  const toggleDoor = () => {
    setDoorOpen((prev) => {
      if (!prev) setDoorIndex((idx) => (idx + 1) % DOOR_GREETINGS.length)
      return !prev
    })
  }

  const cycleSign = () => {
    setSignIndex((prev) => (prev + 1) % SIGN_DESTINATIONS.length)
  }

  const petCat = () => {
    setCatActive(true)
    setCatIndex((prev) => (prev + 1) % CAT_LINES.length)
  }

  return (
    <div className="diorama-wrap">
      <div className="diorama-card">
        <svg viewBox="0 0 360 290" role="img" aria-label="Interactive town square house and signpost">
          <DioramaSkyBackdrop />

          {/* Chimney puff */}
          <g className="steam-rise">
            <circle cx="222" cy="50" r="7" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2" />
            <circle cx="232" cy="34" r="9" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2" />
          </g>
          <rect x="210" y="64" width="22" height="32" fill="var(--blossom)" stroke="var(--ink)" strokeWidth="2.5" />

          {/* Round tree on the left */}
          <rect x="46" y="170" width="14" height="80" rx="4" fill="#8A5A3C" stroke="var(--ink)" strokeWidth="2.5" />
          <circle cx="53" cy="144" r="36" fill="var(--celadon)" stroke="var(--ink)" strokeWidth="2.5" />
          <circle cx="38" cy="134" r="4" fill="var(--blossom)" stroke="var(--ink)" strokeWidth="1.5" />
          <circle cx="66" cy="150" r="4" fill="var(--persimmon)" stroke="var(--ink)" strokeWidth="1.5" />

          {/* Cozy two-story village house */}
          <rect x="86" y="122" width="166" height="132" rx="8" fill="var(--paper)" stroke="var(--ink)" strokeWidth="3" />
          <path
            d="M70 126L169 56l98 70Z"
            fill="var(--tile)"
            stroke="var(--ink)"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <circle cx="169" cy="96" r="14" fill="var(--sky)" stroke="var(--ink)" strokeWidth="2.5" />

          {/* Left window + flower box */}
          <rect x="104" y="144" width="38" height="34" rx="5" fill="var(--sky)" stroke="var(--ink)" strokeWidth="2.5" />
          <line x1="123" y1="144" x2="123" y2="178" stroke="var(--ink)" strokeWidth="2" />
          <rect x="100" y="177" width="46" height="11" rx="4" fill="var(--blossom)" stroke="var(--ink)" strokeWidth="2.2" />

          {/* Right window with interactive cat */}
          <g
            className="scene-hotspot"
            role="button"
            tabIndex={0}
            aria-label="Pet the window cat"
            onClick={petCat}
            onKeyDown={(e) => onSvgButtonKeyDown(e, petCat)}
          >
            <rect x="196" y="144" width="38" height="34" rx="5" fill="var(--sky)" stroke="var(--ink)" strokeWidth="2.5" />
            {/* Cute cat silhouette */}
            <g className={catActive ? 'gentle-bob' : undefined}>
              <ellipse cx="215" cy="171" rx="9" ry="7" fill="var(--persimmon)" stroke="var(--ink)" strokeWidth="2" />
              <circle cx="215" cy="161" r="6.5" fill="var(--persimmon)" stroke="var(--ink)" strokeWidth="2" />
              <path d="M210 156l2-5 4 4M216 155l4-4 1 5" fill="var(--persimmon)" stroke="var(--ink)" strokeWidth="1.8" strokeLinejoin="round" />
              <circle cx="213" cy="161" r="1.1" fill="var(--ink)" />
              <circle cx="217" cy="161" r="1.1" fill="var(--ink)" />
              <path d="M224 170q8-4 6-12" fill="none" stroke="var(--ink)" strokeWidth="2.2" strokeLinecap="round" />
            </g>
            {catActive && (
              <g key={catIndex} className="pop-in">
                <rect x="192" y="112" width="58" height="24" rx="10" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2.2" />
                <text x="221" y="128" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--ink)" style={{ fontFamily: 'var(--body)' }}>
                  {CAT_LINES[catIndex]}
                </text>
              </g>
            )}
          </g>

          {/* Interactive front door */}
          <g
            className="scene-hotspot"
            role="button"
            tabIndex={0}
            aria-label={doorOpen ? 'Close village door' : 'Knock on village door'}
            onClick={toggleDoor}
            onKeyDown={(e) => onSvgButtonKeyDown(e, toggleDoor)}
          >
            <rect
              x="148"
              y="196"
              width="42"
              height="58"
              rx="4"
              fill={doorOpen ? 'var(--persimmon)' : '#8A5A3C'}
              stroke="var(--ink)"
              strokeWidth="3"
            />
            {doorOpen ? (
              <>
                <rect x="150" y="198" width="14" height="54" fill="#8A5A3C" stroke="var(--ink)" strokeWidth="2" />
                {/* Friendly neighbor peeking out */}
                <circle cx="173" cy="222" r="8" fill="#F3D2B3" stroke="var(--ink)" strokeWidth="2.2" />
                <circle cx="171" cy="221" r="1.2" fill="var(--ink)" />
                <circle cx="176" cy="221" r="1.2" fill="var(--ink)" />
                <path d="M170 225q3 2.5 6 0" fill="none" stroke="var(--ink)" strokeWidth="1.6" strokeLinecap="round" />
                <g key={doorIndex} className="pop-in">
                  <rect x="92" y="156" width="154" height="30" rx="12" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2.4" />
                  <text x="169" y="176" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--ink)" style={{ fontFamily: 'var(--body)' }}>
                    {DOOR_GREETINGS[doorIndex]}
                  </text>
                </g>
              </>
            ) : (
              <circle cx="181" cy="226" r="3" fill="var(--persimmon)" stroke="var(--ink)" strokeWidth="1.5" />
            )}
          </g>

          {/* Interactive wooden signpost */}
          <g
            className="scene-hotspot"
            role="button"
            tabIndex={0}
            aria-label="Spin village signpost"
            onClick={cycleSign}
            onKeyDown={(e) => onSvgButtonKeyDown(e, cycleSign)}
          >
            <rect x="292" y="148" width="10" height="106" rx="3" fill="#8A5A3C" stroke="var(--ink)" strokeWidth="2.5" />
            <g key={signIndex} className="pop-in">
              <path
                d="M254 158h78l12 13-12 13h-78Z"
                fill="var(--persimmon)"
                stroke="var(--ink)"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              <text
                x="293"
                y="175"
                textAnchor="middle"
                fontSize="12"
                fontWeight="800"
                fill="var(--ink)"
                style={{ fontFamily: 'var(--display)' }}
              >
                {SIGN_DESTINATIONS[signIndex]}
              </text>
            </g>
            <path
              d="M258 192h64l-10 11 10 11h-64l-10-11Z"
              fill="var(--blossom)"
              stroke="var(--ink)"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
          </g>
        </svg>
      </div>
      <div className="scene-hint-pill">Tap the door, cat, or signpost</div>
    </div>
  )
}

function CafeDiorama() {
  const [brewCount, setBrewCount] = useState(0)
  const [menuIndex, setMenuIndex] = useState(0)
  const [lightsOn, setLightsOn] = useState(true)

  const brewCoffee = () => {
    setBrewCount((prev) => prev + 1)
  }

  const cycleMenu = () => {
    setMenuIndex((prev) => (prev + 1) % CAFE_SPECIALS.length)
  }

  const toggleLights = () => {
    setLightsOn((prev) => !prev)
  }

  return (
    <div className="diorama-wrap">
      <div className="diorama-card">
        <svg viewBox="0 0 360 290" role="img" aria-label="Interactive corner café illustration">
          <DioramaSkyBackdrop />

          {/* Chimney & animated steam */}
          <g className="steam-rise">
            <path d="M114 48c-5-11 7-18 2-29" fill="none" stroke="var(--ink)" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M132 45c-5-11 7-18 2-29" fill="none" stroke="var(--ink)" strokeWidth="2.5" strokeLinecap="round" />
          </g>
          <rect x="108" y="54" width="26" height="36" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2.8" />

          {/* Café building */}
          <rect x="52" y="108" width="214" height="146" rx="8" fill="var(--paper)" stroke="var(--ink)" strokeWidth="3" />
          <path
            d="M36 112L159 46l122 66Z"
            fill="var(--persimmon)"
            stroke="var(--ink)"
            strokeWidth="3"
            strokeLinejoin="round"
          />

          {/* Coffee sign emblem */}
          <circle cx="159" cy="82" r="18" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2.5" />
          <path d="M151 79h14v8a7 7 0 0 1-14 0Z" fill="#8A5A3C" stroke="var(--ink)" strokeWidth="2" />
          <path d="M165 81a3 3 0 0 1 0 5" fill="none" stroke="var(--ink)" strokeWidth="2" />

          {/* Interactive awning & fairy lights */}
          <g
            className="scene-hotspot"
            role="button"
            tabIndex={0}
            aria-label="Toggle café string lights"
            onClick={toggleLights}
            onKeyDown={(e) => onSvgButtonKeyDown(e, toggleLights)}
          >
            <path d="M44 124h230l-10 26H54Z" fill="var(--blossom)" stroke="var(--ink)" strokeWidth="3" strokeLinejoin="round" />
            <path d="M84 124l-4 26M122 124l-2 26M159 124v26M196 124l2 26M234 124l4 26" stroke="var(--ink)" strokeWidth="2.5" />
            {[74, 116, 159, 202, 244].map((cx) => (
              <circle
                key={cx}
                cx={cx}
                cy="154"
                r="5.5"
                fill={lightsOn ? 'var(--persimmon)' : 'var(--paper)'}
                stroke="var(--ink)"
                strokeWidth="2"
              />
            ))}
          </g>

          {/* Interactive Barista Counter Window */}
          <g
            className="scene-hotspot"
            role="button"
            tabIndex={0}
            aria-label="Order a coffee from the barista"
            onClick={brewCoffee}
            onKeyDown={(e) => onSvgButtonKeyDown(e, brewCoffee)}
          >
            <rect x="68" y="166" width="114" height="58" rx="8" fill="var(--sky)" stroke="var(--ink)" strokeWidth="3" />
            {/* Barista character behind counter */}
            <g className={brewCount > 0 ? 'gentle-bob' : undefined}>
              <rect x="108" y="196" width="32" height="28" rx="8" fill="var(--tile)" stroke="var(--ink)" strokeWidth="2.5" />
              <rect x="114" y="202" width="20" height="22" rx="4" fill="var(--persimmon)" stroke="var(--ink)" strokeWidth="2" />
              <circle cx="124" cy="184" r="11" fill="#F3D2B3" stroke="var(--ink)" strokeWidth="2.5" />
              <path d="M112 180q12-12 24 0Z" fill="var(--ink)" />
              <circle cx="120" cy="184" r="1.4" fill="var(--ink)" />
              <circle cx="128" cy="184" r="1.4" fill="var(--ink)" />
              <path d="M121 188q3 2.5 6 0" fill="none" stroke="var(--ink)" strokeWidth="1.8" strokeLinecap="round" />
            </g>
            {/* Counter ledge & steaming cup */}
            <rect x="62" y="220" width="126" height="10" rx="4" fill="var(--road)" stroke="var(--ink)" strokeWidth="2.5" />
            <rect x="150" y="205" width="16" height="15" rx="3" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2.2" />
            <circle cx="90" cy="212" r="10" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2.2" />
            <ellipse cx="90" cy="213" rx="6" ry="4" fill="var(--persimmon)" stroke="var(--ink)" strokeWidth="1.6" />

            {brewCount > 0 && (
              <g key={brewCount} className="pop-in">
                <rect x="58" y="130" width="134" height="28" rx="12" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2.4" />
                <text x="125" y="149" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--ink)" style={{ fontFamily: 'var(--body)' }}>
                  {BARISTA_BUBBLES[(brewCount - 1) % BARISTA_BUBBLES.length]}
                </text>
              </g>
            )}
          </g>

          {/* Café door */}
          <rect x="196" y="170" width="52" height="84" rx="5" fill="#8A5A3C" stroke="var(--ink)" strokeWidth="3" />
          <rect x="206" y="180" width="32" height="30" rx="4" fill="var(--sky)" stroke="var(--ink)" strokeWidth="2.2" />
          <circle cx="239" cy="218" r="3" fill="var(--persimmon)" stroke="var(--ink)" strokeWidth="1.5" />

          {/* Interactive chalkboard menu easel */}
          <g
            className="scene-hotspot"
            role="button"
            tabIndex={0}
            aria-label="Flip café specials menu"
            onClick={cycleMenu}
            onKeyDown={(e) => onSvgButtonKeyDown(e, cycleMenu)}
          >
            <path d="M284 256l14-56 14 56" fill="none" stroke="var(--ink)" strokeWidth="3" strokeLinecap="round" />
            <rect x="274" y="196" width="66" height="46" rx="6" fill="var(--tile)" stroke="var(--ink)" strokeWidth="2.8" />
            <g key={menuIndex} className="pop-in">
              <text x="307" y="216" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--persimmon)" style={{ fontFamily: 'var(--display)' }}>
                Today
              </text>
              <text x="307" y="232" textAnchor="middle" fontSize="11" fontWeight="800" fill="var(--paper)" style={{ fontFamily: 'var(--body)' }}>
                {CAFE_SPECIALS[menuIndex]}
              </text>
            </g>
          </g>
        </svg>
      </div>
      <div className="scene-hint-pill">Tap the barista, lights, or chalkboard</div>
    </div>
  )
}

function KioskDiorama() {
  const [noteIndex, setNoteIndex] = useState(0)
  const [openedPostbox, setOpenedPostbox] = useState(false)
  const [birdChirps, setBirdChirps] = useState(0)

  const popPostbox = () => {
    setOpenedPostbox(true)
    setNoteIndex((prev) => (prev + 1) % POSTBOX_NOTES.length)
  }

  const chirpBird = () => {
    setBirdChirps((prev) => prev + 1)
  }

  return (
    <div className="diorama-wrap">
      <div className="diorama-card">
        <svg viewBox="0 0 360 290" role="img" aria-label="Interactive village info kiosk and postbox">
          <DioramaSkyBackdrop />

          {/* Info kiosk */}
          <rect x="64" y="114" width="168" height="140" rx="8" fill="var(--blossom)" stroke="var(--ink)" strokeWidth="3" />
          <path
            d="M46 118L148 52l102 66Z"
            fill="var(--ink)"
            stroke="var(--ink)"
            strokeWidth="3"
            strokeLinejoin="round"
          />

          {/* Question badge */}
          <circle cx="148" cy="88" r="17" fill="var(--persimmon)" stroke="var(--ink)" strokeWidth="2.5" />
          <text x="148" y="95" textAnchor="middle" fontSize="22" fontWeight="800" fill="var(--ink)" style={{ fontFamily: 'var(--display)' }}>
            ?
          </text>

          {/* Interactive roof bird */}
          <g
            className="scene-hotspot"
            role="button"
            tabIndex={0}
            aria-label="Chirp with the roof bird"
            onClick={chirpBird}
            onKeyDown={(e) => onSvgButtonKeyDown(e, chirpBird)}
          >
            <g className={birdChirps > 0 ? 'gentle-bob' : undefined}>
              <ellipse cx="94" cy="82" rx="12" ry="9" fill="var(--sky)" stroke="var(--ink)" strokeWidth="2.4" />
              <path d="M105 80l8 3-8 3Z" fill="var(--persimmon)" stroke="var(--ink)" strokeWidth="2" />
              <circle cx="98" cy="79" r="1.8" fill="var(--ink)" />
            </g>
            {birdChirps > 0 && (
              <g key={birdChirps} className="pop-in">
                <rect x="44" y="34" width="96" height="26" rx="11" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2.2" />
                <text x="92" y="51" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--ink)" style={{ fontFamily: 'var(--body)' }}>
                  {birdChirps % 2 === 1 ? 'Ask away!' : '궁금한 점?'}
                </text>
              </g>
            )}
          </g>

          {/* Kiosk window & bulletin board */}
          <rect x="82" y="142" width="60" height="54" rx="8" fill="var(--sky)" stroke="var(--ink)" strokeWidth="3" />
          <line x1="112" y1="142" x2="112" y2="196" stroke="var(--ink)" strokeWidth="2.4" />
          <line x1="82" y1="169" x2="142" y2="169" stroke="var(--ink)" strokeWidth="2.4" />

          <rect x="158" y="140" width="56" height="62" rx="6" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2.8" />
          <rect x="166" y="149" width="22" height="16" rx="2" fill="var(--persimmon)" stroke="var(--ink)" strokeWidth="2" />
          <rect x="192" y="152" width="14" height="14" rx="2" fill="var(--celadon)" stroke="var(--ink)" strokeWidth="2" />
          <rect x="168" y="172" width="36" height="18" rx="2" fill="var(--sky)" stroke="var(--ink)" strokeWidth="2" />

          <rect x="112" y="212" width="68" height="42" rx="4" fill="var(--paper)" stroke="var(--ink)" strokeWidth="3" />

          {/* Interactive village postbox */}
          <g
            className="scene-hotspot"
            role="button"
            tabIndex={0}
            aria-label="Open village postbox for a quick tip"
            onClick={popPostbox}
            onKeyDown={(e) => onSvgButtonKeyDown(e, popPostbox)}
          >
            <rect x="262" y="180" width="44" height="74" rx="18" fill="var(--tile)" stroke="var(--ink)" strokeWidth="3" />
            <rect x="272" y="200" width="24" height="7" rx="3" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2.2" />
            <circle cx="284" cy="176" r="10" fill="var(--persimmon)" stroke="var(--ink)" strokeWidth="2.5" />
            {openedPostbox && (
              <g key={noteIndex} className="pop-in">
                {/* Hopping envelope */}
                <rect x="268" y="144" width="32" height="22" rx="4" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2.4" />
                <path d="M268 146l16 12 16-12" fill="none" stroke="var(--ink)" strokeWidth="2.2" />
                {/* Tip bubble */}
                <rect x="200" y="106" width="144" height="28" rx="12" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2.4" />
                <text x="272" y="125" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--ink)" style={{ fontFamily: 'var(--body)' }}>
                  {POSTBOX_NOTES[noteIndex]}
                </text>
              </g>
            )}
          </g>
        </svg>
      </div>
      <div className="scene-hint-pill">Tap the postbox or roof bird</div>
    </div>
  )
}

function ParkDiorama() {
  const [chatIndex, setChatIndex] = useState(0)
  const [petalBurst, setPetalBurst] = useState(0)

  const chatNeighbours = () => {
    setChatIndex((prev) => prev + 1)
  }

  const shakeBlossoms = () => {
    setPetalBurst((prev) => prev + 1)
  }

  return (
    <div className="diorama-wrap">
      <div className="diorama-card">
        <svg viewBox="0 0 360 290" role="img" aria-label="Interactive village park and chatting neighbours">
          <DioramaSkyBackdrop />

          {/* Interactive blossom tree */}
          <g
            className="scene-hotspot"
            role="button"
            tabIndex={0}
            aria-label="Shake park blossom tree"
            onClick={shakeBlossoms}
            onKeyDown={(e) => onSvgButtonKeyDown(e, shakeBlossoms)}
          >
            <rect x="274" y="156" width="16" height="96" rx="4" fill="#8A5A3C" stroke="var(--ink)" strokeWidth="3" />
            <g key={petalBurst} className={petalBurst > 0 ? 'tree-shake' : undefined}>
              <circle cx="282" cy="126" r="44" fill="var(--blossom)" stroke="var(--ink)" strokeWidth="3" />
              <circle cx="256" cy="142" r="24" fill="var(--blossom)" stroke="var(--ink)" strokeWidth="3" />
              <circle cx="308" cy="142" r="22" fill="var(--blossom)" stroke="var(--ink)" strokeWidth="3" />
              <circle cx="272" cy="112" r="5" fill="var(--paper)" />
              <circle cx="295" cy="128" r="4" fill="var(--paper)" />
            </g>
            {petalBurst > 0 && (
              <g key={`park-petals-${petalBurst}`} className="falling-petals">
                <ellipse cx="246" cy="182" rx="5" ry="3" fill="var(--blossom)" stroke="var(--ink)" strokeWidth="1.5" />
                <ellipse cx="302" cy="196" rx="4" ry="2.5" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.5" />
                <ellipse cx="268" cy="210" rx="5" ry="3" fill="var(--blossom)" stroke="var(--ink)" strokeWidth="1.5" />
              </g>
            )}
          </g>

          {/* Cozy tea pavilion behind bench */}
          <rect x="50" y="132" width="144" height="114" rx="8" fill="var(--paper)" stroke="var(--ink)" strokeWidth="3" />
          <path
            d="M32 136Q122 66 212 136Z"
            fill="#8E4A7A"
            stroke="var(--ink)"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <circle cx="122" cy="84" r="8" fill="var(--persimmon)" stroke="var(--ink)" strokeWidth="2.5" />
          <path d="M98 246v-56a24 24 0 0 1 48 0v56Z" fill="var(--sky)" stroke="var(--ink)" strokeWidth="3" />

          {/* Interactive neighbours chatting on bench */}
          <g
            className="scene-hotspot"
            role="button"
            tabIndex={0}
            aria-label="Listen to neighbours chatting"
            onClick={chatNeighbours}
            onKeyDown={(e) => onSvgButtonKeyDown(e, chatNeighbours)}
          >
            {/* Wooden bench */}
            <rect x="116" y="216" width="120" height="14" rx="4" fill="var(--persimmon)" stroke="var(--ink)" strokeWidth="2.5" />
            <rect x="110" y="232" width="132" height="9" rx="3" fill="#8A5A3C" stroke="var(--ink)" strokeWidth="2.5" />
            <line x1="124" y1="241" x2="124" y2="256" stroke="var(--ink)" strokeWidth="3" />
            <line x1="228" y1="241" x2="228" y2="256" stroke="var(--ink)" strokeWidth="3" />

            {/* Neighbour 1 */}
            <g className={chatIndex > 0 && chatIndex % 2 === 1 ? 'gentle-bob' : undefined}>
              <rect x="136" y="206" width="28" height="26" rx="9" fill="var(--tile)" stroke="var(--ink)" strokeWidth="2.5" />
              <circle cx="150" cy="194" r="10" fill="#F3D2B3" stroke="var(--ink)" strokeWidth="2.5" />
              <circle cx="147" cy="193" r="1.3" fill="var(--ink)" />
              <circle cx="153" cy="193" r="1.3" fill="var(--ink)" />
              <path d="M147 197q3 2.5 6 0" fill="none" stroke="var(--ink)" strokeWidth="1.6" strokeLinecap="round" />
            </g>

            {/* Neighbour 2 */}
            <g className={chatIndex > 0 && chatIndex % 2 === 0 ? 'gentle-bob' : undefined}>
              <rect x="188" y="206" width="28" height="26" rx="9" fill="var(--blossom)" stroke="var(--ink)" strokeWidth="2.5" />
              <circle cx="202" cy="194" r="10" fill="#F3D2B3" stroke="var(--ink)" strokeWidth="2.5" />
              <circle cx="199" cy="193" r="1.3" fill="var(--ink)" />
              <circle cx="205" cy="193" r="1.3" fill="var(--ink)" />
              <path d="M199 197q3 2.5 6 0" fill="none" stroke="var(--ink)" strokeWidth="1.6" strokeLinecap="round" />
            </g>

            {/* Chat bubble */}
            <g key={chatIndex} className="pop-in">
              <rect x="92" y="138" width="168" height="30" rx="13" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2.4" />
              <text x="176" y="158" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--ink)" style={{ fontFamily: 'var(--body)' }}>
                {NEIGHBOUR_CHATS[chatIndex % NEIGHBOUR_CHATS.length]}
              </text>
            </g>
          </g>
        </svg>
      </div>
      <div className="scene-hint-pill">Tap the neighbours or blossom tree</div>
    </div>
  )
}
