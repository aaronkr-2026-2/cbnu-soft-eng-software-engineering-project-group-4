/**
 * Central site configuration and editable landing page copy.
 * Update BRAND_NAME, PLATFORM_URL, or section content here without modifying components.
 */

export const BRAND_NAME = 'Lingo Village'

// TODO: update PLATFORM_URL if the platform deployment URL changes.
export const PLATFORM_URL = 'https://ai-village-puce.vercel.app/'

export const HERO_GATE_WORDS = ['village', '마을', 'qishloq', 'pueblo'] as const

export interface NavLinkItem {
  label: string
  href: string
}

export const NAV_LINKS: NavLinkItem[] = [
  { label: 'How it works', href: '#how' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'FAQ', href: '#faq' },
  { label: 'About', href: '#about' },
  { label: 'Team', href: '#team' },
]

export const HERO_CONTENT = {
  eyebrow: 'Korean open now · More languages moving in',
  headline: 'Walk into the language.',
  description: `${BRAND_NAME} is a village you stroll through as your own character. Every shop, street and neighbour is a real situation you speak your way through. We open with Korean, and more languages are moving in.`,
  primaryCta: 'Enter the village',
  secondaryCta: 'See how it works',
  scrollHint: 'Scroll to start walking',
}

export interface HowItWorksStep {
  title: string
  description: string
}

export const HOW_IT_WORKS_CONTENT = {
  eyebrow: 'How the village works',
  title: 'A village where every door is a lesson',
  description:
    'You are not clicking through flashcards. You are a character with an errand, a neighbourhood to explore and people who answer back in the language you are learning.',
  steps: [
    {
      title: 'Pick a language.',
      description:
        'Each language has its own streets and neighbours. Korean opens first, others are on the way.',
    },
    {
      title: 'Stroll around.',
      description: 'Walk the streets and pick a place that looks interesting.',
    },
    {
      title: 'Take a task.',
      description:
        'Each shop gives you a small, real goal, like buying a ticket or asking for directions.',
    },
    {
      title: 'Speak it.',
      description:
        'Choose or say your lines. You get gentle corrections and try again right away.',
    },
  ] satisfies HowItWorksStep[],
  chipsLabel: 'Places & errands waiting inside',
  chips: [
    'Order a coffee',
    'Buy a subway ticket',
    'Find the pharmacy',
    'Haggle at the market',
    'Meet a neighbour',
  ],
}

export const CAFE_DEMO_CONTENT = {
  eyebrow: 'Interactive preview',
  title: 'Try the café, right here',
  description: 'This is what a task feels like. Pick a language and order a small latte.',
  baristaLabel: 'Barista',
  taskLabel: 'Task: order one small latte',
  completionBadge: 'Task complete: one small latte. +20 beans',
  replayLabel: 'Order again',
  moreSoonLabel: 'More soon',
}

export interface PricingPlan {
  id: string
  name: string
  price: string
  period?: string
  description: string
  features: string[]
  ctaLabel: string
  highlighted?: boolean
  badge?: string
}

export const PRICING_CONTENT = {
  eyebrow: 'Membership',
  title: 'Pick how long you stay',
  subtitle: 'Placeholder prices. Cancel anytime.',
  plans: [
    {
      id: 'visitor',
      name: 'Visitor',
      price: '$0',
      description: 'Look around the village for free.',
      features: ['1 language, 3 tasks a day', '2 starter places', 'Progress saved'],
      ctaLabel: 'Start free',
    },
    {
      id: 'resident',
      name: 'Resident',
      price: '$12',
      period: '/month',
      description: 'Move in and use every place.',
      features: [
        'Unlimited tasks',
        'All places and neighbours',
        'Every language in the village',
        'Speaking feedback',
      ],
      ctaLabel: 'Become a resident',
      highlighted: true,
      badge: 'Most popular',
    },
    {
      id: 'household',
      name: 'Household',
      price: '$24',
      period: '/month',
      description: 'For families and friends.',
      features: [
        'Up to 4 residents',
        'Separate progress each',
        'Everything in Resident',
      ],
      ctaLabel: 'Start a household',
    },
  ] satisfies PricingPlan[],
}

export interface FaqItem {
  question: string
  answer: string
}

export const FAQ_CONTENT = {
  eyebrow: 'Questions & answers',
  title: 'Questions from visitors',
  items: [
    {
      question: 'Do I need to know the language already?',
      answer:
        "No. Day one starts with greetings and the café. Hints are there until you don't need them.",
    },
    {
      question: 'Which languages can I learn?',
      answer:
        'Korean opens first. English and other languages are being added to the village.',
    },
    {
      question: 'Do I have to speak out loud?',
      answer:
        'No. You can choose your lines by tapping, and switch on voice whenever you feel ready.',
    },
    {
      question: 'How long is a task?',
      answer: 'Two to five minutes. Enough for one real conversation.',
    },
    {
      question: 'Can I cancel anytime?',
      answer: 'Yes. Your progress stays on the free plan.',
    },
  ] satisfies FaqItem[],
}

export const ABOUT_CONTENT = {
  eyebrow: 'Why we built it',
  title: 'Why a village?',
  paragraphs: [
    'Apps teach you words. Living somewhere teaches you what to say when the barista looks at you and waits.',
    `We built ${BRAND_NAME} so practice feels like going somewhere, whatever language you are learning. Small errands, friendly people and no one grading you.`,
  ],
}

export interface TeamMember {
  initial: string
  name: string
  role: string
  image?: string
}

export const TEAM_CONTENT = {
  eyebrow: 'The builders',
  title: 'The people who built the village',
  members: [
    {
      initial: 'U',
      name: 'Ulugbek Temirov',
      role: 'Founder | DevOps',
      image: '/images/team/ulugbek.jpg',
    },
    {
      initial: 'A',
      name: 'Abrorber Sattorov',
      role: 'Engineer | Designer',
      image: '/images/team/abrorber.jpg',
    },
    {
      initial: 'A',
      name: 'Abdullo Umurov',
      role: 'Language designer',
      image: '/images/team/abdullo.jpg',
    },
  ] satisfies TeamMember[],
}

export const FINAL_CTA_CONTENT = {
  eyebrow: 'Ready for a walk?',
  title: 'The gate is open.',
  subtitle: 'Your first latte is waiting.',
  ctaLabel: 'Enter the village',
}

export const FOOTER_CONTENT = {
  note: `${BRAND_NAME}, a village for learning languages. Made with care.`,
}
