import { Check } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { CafeDemo } from '@/components/landing/CafeDemo'
import { VillageHero } from '@/components/landing/VillageHero'
import { VillageHouseArt } from '@/components/landing/VillageHouseArt'
import { VillageNavbar } from '@/components/landing/VillageNavbar'
import { WindingRoadWalker } from '@/components/landing/WindingRoadWalker'
import {
  ABOUT_CONTENT,
  BRAND_NAME,
  CAFE_DEMO_CONTENT,
  FAQ_CONTENT,
  FINAL_CTA_CONTENT,
  FOOTER_CONTENT,
  HOW_IT_WORKS_CONTENT,
  PLATFORM_URL,
  PRICING_CONTENT,
  TEAM_CONTENT,
} from '@/config/site'

/**
 * Main landing page composed of anchored village stops along the winding road.
 */
export function LandingPage() {
  const villageRef = useRef<HTMLElement>(null)
  const heroRef = useRef<HTMLElement>(null)

  useEffect(() => {
    document.title = `${BRAND_NAME} – learn languages by living in a village`
  }, [])

  return (
    <>
      <VillageNavbar />

      <main id="village" ref={villageRef}>
        <VillageHero heroRef={heroRef} />
        <WindingRoadWalker containerRef={villageRef} heroRef={heroRef} />

        {/* STOP 1: HOW IT WORKS */}
        <section className="stop L" id="how">
          <div className="txt card">
            <span className="pill-tag">{HOW_IT_WORKS_CONTENT.eyebrow}</span>
            <h2>{HOW_IT_WORKS_CONTENT.title}</h2>
            <p>{HOW_IT_WORKS_CONTENT.description}</p>
            <ol className="steps">
              {HOW_IT_WORKS_CONTENT.steps.map((step) => (
                <li key={step.title}>
                  <b>{step.title}</b> {step.description}
                </li>
              ))}
            </ol>
            <div className="chips-label">{HOW_IT_WORKS_CONTENT.chipsLabel}</div>
            <div className="chips">
              {HOW_IT_WORKS_CONTENT.chips.map((chip) => (
                <span key={chip}>{chip}</span>
              ))}
            </div>
          </div>
          <div className="art">
            <VillageHouseArt variant="square" />
          </div>
        </section>

        {/* STOP 2: INTERACTIVE CAFE DEMO */}
        <section className="stop R" id="cafe">
          <div className="txt card">
            <span className="pill-tag persimmon">{CAFE_DEMO_CONTENT.eyebrow}</span>
            <h2>{CAFE_DEMO_CONTENT.title}</h2>
            <p>{CAFE_DEMO_CONTENT.description}</p>
            <CafeDemo />
          </div>
          <div className="art">
            <VillageHouseArt variant="cafe" />
          </div>
        </section>

        {/* STOP 3: PRICING */}
        <section className="stop wide" id="pricing">
          <div className="card">
            <span className="pill-tag blossom">{PRICING_CONTENT.eyebrow}</span>
            <h2>{PRICING_CONTENT.title}</h2>
            <p>{PRICING_CONTENT.subtitle}</p>
            <div className="plans">
              {PRICING_CONTENT.plans.map((plan) => (
                <div
                  key={plan.id}
                  className={plan.highlighted ? 'card plan pick' : 'card plan'}
                >
                  <div>
                    <div className="plan-top">
                      <h3>{plan.name}</h3>
                      {plan.badge && <span className="plan-badge">{plan.badge}</span>}
                    </div>
                    <div className="price">
                      {plan.price}
                      {plan.period && <small>{plan.period}</small>}
                    </div>
                    <p>{plan.description}</p>
                    <ul className="plan-features">
                      {plan.features.map((feature) => (
                        <li key={feature}>
                          <span className="plan-check" aria-hidden="true">
                            <Check size={12} strokeWidth={3} />
                          </span>
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <a
                    className={plan.highlighted ? 'btn' : 'btn alt'}
                    href={PLATFORM_URL}
                  >
                    {plan.ctaLabel}
                  </a>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* STOP 4: FAQ */}
        <section className="stop L" id="faq">
          <div className="txt card">
            <span className="pill-tag">{FAQ_CONTENT.eyebrow}</span>
            <h2>{FAQ_CONTENT.title}</h2>
            <div className="faq-list">
              {FAQ_CONTENT.items.map((item) => (
                <details key={item.question} className="faq-item">
                  <summary>
                    <span>{item.question}</span>
                    <span className="faq-toggle" aria-hidden="true">
                      +
                    </span>
                  </summary>
                  <p>{item.answer}</p>
                </details>
              ))}
            </div>
          </div>
          <div className="art">
            <VillageHouseArt variant="kiosk" />
          </div>
        </section>

        {/* STOP 5: ABOUT */}
        <section className="stop R" id="about">
          <div className="txt card">
            <span className="pill-tag celadon">{ABOUT_CONTENT.eyebrow}</span>
            <h2>{ABOUT_CONTENT.title}</h2>
            {ABOUT_CONTENT.paragraphs.map((paragraph, index) => (
              <p
                key={paragraph}
                className={index === 0 ? 'about-lead' : undefined}
              >
                {paragraph}
              </p>
            ))}
          </div>
          <div className="art">
            <VillageHouseArt variant="park" />
          </div>
        </section>

        {/* STOP 6: TEAM */}
        <section className="stop wide" id="team">
          <div className="card">
            <span className="pill-tag blossom">{TEAM_CONTENT.eyebrow}</span>
            <h2>{TEAM_CONTENT.title}</h2>
            <div className="team">
              {TEAM_CONTENT.members.map((member) => (
                <div key={member.name} className="card">
                  <div className="face">
                    {member.image ? (
                      <img src={member.image} alt={member.name} />
                    ) : (
                      member.initial
                    )}
                  </div>
                  <h3>{member.name}</h3>
                  <p>{member.role}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* STOP 7: FINAL CTA */}
        <section className="stop wide end" id="enter">
          <div className="card end-card">
            <span className="pill-tag paper">{FINAL_CTA_CONTENT.eyebrow}</span>
            <h2>{FINAL_CTA_CONTENT.title}</h2>
            <p>{FINAL_CTA_CONTENT.subtitle}</p>
            <a className="btn" href={PLATFORM_URL}>
              {FINAL_CTA_CONTENT.ctaLabel}
            </a>
          </div>
        </section>
      </main>

      <footer className="village-footer">{FOOTER_CONTENT.note}</footer>
    </>
  )
}
