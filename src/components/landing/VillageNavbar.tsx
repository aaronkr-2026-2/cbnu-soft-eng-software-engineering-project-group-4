import { BRAND_NAME, NAV_LINKS, PLATFORM_URL } from '@/config/site'

/**
 * Fixed top navigation bar with brand mark, anchor links, and platform entry CTA.
 */
export function VillageNavbar() {
  return (
    <nav className="village-nav" aria-label="Main">
      <a className="brand-mark" href="#village">
        <svg width="28" height="24" viewBox="0 0 28 24" aria-hidden="true">
          <path
            d="M2 10Q14 2 26 10L24 6Q14-1 4 6Z"
            fill="var(--tile)"
            stroke="var(--ink)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <rect
            x="6"
            y="10"
            width="3.5"
            height="12"
            fill="var(--persimmon)"
            stroke="var(--ink)"
            strokeWidth="2"
          />
          <rect
            x="18.5"
            y="10"
            width="3.5"
            height="12"
            fill="var(--persimmon)"
            stroke="var(--ink)"
            strokeWidth="2"
          />
          <rect
            x="8"
            y="11"
            width="12"
            height="5"
            rx="2"
            fill="var(--paper)"
            stroke="var(--ink)"
            strokeWidth="2"
          />
        </svg>
        <span>{BRAND_NAME}</span>
      </a>
      <div className="nav-links">
        {NAV_LINKS.map((link) => (
          <a key={link.href} className="nav-link" href={link.href}>
            {link.label}
          </a>
        ))}
        <a className="btn" href={PLATFORM_URL}>
          Enter
        </a>
      </div>
    </nav>
  )
}
