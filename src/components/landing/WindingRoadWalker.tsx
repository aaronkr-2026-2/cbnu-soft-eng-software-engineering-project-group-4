import { useCallback, useEffect, useRef, type RefObject } from 'react'

interface WindingRoadWalkerProps {
  containerRef: RefObject<HTMLElement | null>
  heroRef: RefObject<HTMLElement | null>
}

interface Point {
  x: number
  y: number
}

/**
 * Computes the winding village road across `.stop` sections and moves the
 * walking character along the path as the user scrolls.
 */
export function WindingRoadWalker({ containerRef, heroRef }: WindingRoadWalkerProps) {
  const roadSvgRef = useRef<SVGSVGElement>(null)
  const basePathRef = useRef<SVGPathElement>(null)
  const midPathRef = useRef<SVGPathElement>(null)
  const walkerRef = useRef<HTMLDivElement>(null)
  const walkerSvgRef = useRef<SVGSVGElement>(null)
  const pathLengthRef = useRef(0)
  const idleTimerRef = useRef<number | undefined>(undefined)

  const placeWalker = useCallback(() => {
    const length = pathLengthRef.current
    const basePath = basePathRef.current
    const walker = walkerRef.current
    const walkerSvg = walkerSvgRef.current
    if (!length || !basePath || !walker || !walkerSvg) return

    const targetY = window.scrollY + window.innerHeight * 0.6
    let lo = 0
    let hi = length
    for (let i = 0; i < 22; i += 1) {
      const mid = (lo + hi) / 2
      if (basePath.getPointAtLength(mid).y < targetY) {
        lo = mid
      } else {
        hi = mid
      }
    }

    const point = basePath.getPointAtLength(lo)
    const lookAhead = basePath.getPointAtLength(Math.min(length, lo + 4))
    walker.style.transform = `translate(${point.x - 24}px, ${point.y - 56}px)`
    walkerSvg.style.transform = `scaleX(${lookAhead.x < point.x ? -1 : 1})`
  }, [])

  const computeRoadLayout = useCallback(() => {
    const container = containerRef.current
    const hero = heroRef.current
    const roadSvg = roadSvgRef.current
    const basePath = basePathRef.current
    const midPath = midPathRef.current
    if (!container || !hero || !roadSvg || !basePath || !midPath) return

    const width = container.clientWidth
    const height = container.scrollHeight
    const containerTop = container.getBoundingClientRect().top + window.scrollY

    roadSvg.setAttribute('width', String(width))
    roadSvg.setAttribute('height', String(height))
    roadSvg.setAttribute('viewBox', `0 0 ${width} ${height}`)

    const isNarrow = width < 820
    const centerX = isNarrow ? 30 : width / 2
    const sway = isNarrow ? 8 : 34

    const points: Point[] = [{ x: centerX, y: hero.offsetHeight - 24 }]
    const stops = container.querySelectorAll<HTMLElement>('.stop')
    stops.forEach((stopEl, index) => {
      const rect = stopEl.getBoundingClientRect()
      let offset = index % 2 ? -sway : sway
      if (!isNarrow) {
        if (stopEl.classList.contains('L')) offset = sway
        else if (stopEl.classList.contains('R')) offset = -sway
        else offset = 0
      }
      points.push({
        x: centerX + offset,
        y: rect.top + window.scrollY - containerTop + rect.height / 2,
      })
    })

    let pathData = `M${points[0].x} ${points[0].y}`
    for (let i = 1; i < points.length; i += 1) {
      const prev = points[i - 1]
      const curr = points[i]
      const midY = (prev.y + curr.y) / 2
      pathData += `C${prev.x} ${midY} ${curr.x} ${midY} ${curr.x} ${curr.y}`
    }

    basePath.setAttribute('d', pathData)
    midPath.setAttribute('d', pathData)
    pathLengthRef.current = basePath.getTotalLength()
    placeWalker()
  }, [containerRef, heroRef, placeWalker])

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

    const handleScroll = () => {
      placeWalker()
      const walker = walkerRef.current
      if (!walker || motionQuery.matches) return

      walker.classList.add('walking')
      if (idleTimerRef.current !== undefined) {
        window.clearTimeout(idleTimerRef.current)
      }
      idleTimerRef.current = window.setTimeout(() => {
        walker.classList.remove('walking')
      }, 160)
    }

    computeRoadLayout()
    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('resize', computeRoadLayout)
    window.addEventListener('load', computeRoadLayout)

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' && containerRef.current
        ? new ResizeObserver(computeRoadLayout)
        : null
    if (resizeObserver && containerRef.current) {
      resizeObserver.observe(containerRef.current)
    }

    return () => {
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', computeRoadLayout)
      window.removeEventListener('load', computeRoadLayout)
      resizeObserver?.disconnect()
      if (idleTimerRef.current !== undefined) {
        window.clearTimeout(idleTimerRef.current)
      }
    }
  }, [computeRoadLayout, containerRef, placeWalker])

  return (
    <>
      <svg ref={roadSvgRef} className="village-road" aria-hidden="true">
        <path
          ref={basePathRef}
          fill="none"
          stroke="var(--road)"
          strokeWidth="30"
          strokeLinecap="round"
        />
        <path
          ref={midPathRef}
          fill="none"
          stroke="var(--paper)"
          strokeWidth="3"
          strokeDasharray="2 14"
          strokeLinecap="round"
        />
      </svg>
      <div ref={walkerRef} className="village-walker" aria-hidden="true">
        <svg ref={walkerSvgRef} viewBox="0 0 48 58">
          <g stroke="var(--ink)" strokeWidth="2.5" strokeLinejoin="round">
            <g className="legL">
              <rect x="15" y="40" width="7" height="16" rx="3.5" fill="var(--ink)" />
            </g>
            <g className="legR">
              <rect x="26" y="40" width="7" height="16" rx="3.5" fill="var(--ink)" />
            </g>
            <g className="bodyb">
              <rect x="11" y="22" width="26" height="22" rx="9" fill="var(--tile)" />
              <rect x="11" y="24" width="26" height="6" fill="var(--persimmon)" />
              <circle cx="24" cy="14" r="9" fill="#F3D2B3" />
              <path d="M4 10Q24-4 44 10Q24 6 4 10Z" fill="var(--persimmon)" />
              <path d="M13 9Q24-6 35 9Z" fill="var(--persimmon)" />
            </g>
          </g>
        </svg>
      </div>
    </>
  )
}
