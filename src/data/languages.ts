/**
 * Language registry for the interactive café demo.
 * Adding a new language requires only appending an entry here.
 */

export type LanguageStatus = 'open' | 'preview' | 'soon'

export interface CafeOption {
  text: string
  romanization?: string
  correct: boolean
  feedback?: string
}

export interface CafeDemoStep {
  say: string
  en: string
  options: CafeOption[]
}

export interface LanguageEntry {
  id: string
  label: string
  code: string
  status: LanguageStatus
  demoSteps: CafeDemoStep[]
  completionLines: [string, string]
}

export const LANGUAGES: LanguageEntry[] = [
  {
    id: 'ko',
    label: 'Korean',
    code: 'ko',
    status: 'open',
    completionLines: ['여기 있습니다. 맛있게 드세요!', 'Here you go. Enjoy!'],
    demoSteps: [
      {
        say: '어서 오세요! 뭐 드릴까요?',
        en: 'Welcome! What can I get you?',
        options: [
          {
            text: '라떼 한 잔 주세요.',
            romanization: 'latte han jan juseyo',
            correct: true,
          },
          {
            text: '라떼 한 개 주세요.',
            romanization: 'latte han gae juseyo',
            correct: false,
            feedback: 'Close. Drinks are counted with 잔 (jan), not 개 (gae).',
          },
          {
            text: '안녕히 계세요.',
            romanization: 'annyeonghi gyeseyo',
            correct: false,
            feedback:
              'That means goodbye to someone who is staying. Save it for leaving.',
          },
        ],
      },
      {
        say: '네, 사이즈는요?',
        en: 'Sure, what size?',
        options: [
          {
            text: '작은 걸로 주세요.',
            romanization: 'jageun geollo juseyo',
            correct: true,
          },
          {
            text: '큰 걸로 주세요.',
            romanization: 'keun geollo juseyo',
            correct: false,
            feedback:
              'That orders a large. Your task says small. Look for 작은 (jageun).',
          },
          {
            text: '감사합니다.',
            romanization: 'gamsahamnida',
            correct: false,
            feedback: 'Polite, but she asked for a size first.',
          },
        ],
      },
    ],
  },
  {
    id: 'en',
    label: 'English',
    code: 'en',
    status: 'preview',
    completionLines: [
      'Here you go. Enjoy!',
      'The barista hands you your latte.',
    ],
    demoSteps: [
      {
        say: 'Hi there! What can I get you?',
        en: 'The barista greets you.',
        options: [
          {
            text: 'Can I get a latte, please?',
            correct: true,
          },
          {
            text: 'I want latte.',
            correct: false,
            feedback:
              'Understandable, but "Can I get…" or "I\'d like…" sounds friendlier, and you need "a" before latte.',
          },
          {
            text: 'See you later!',
            correct: false,
            feedback: 'That is a goodbye. Save it for leaving.',
          },
        ],
      },
      {
        say: 'Sure. What size?',
        en: 'The barista asks for a size.',
        options: [
          {
            text: 'A small, please.',
            correct: true,
          },
          {
            text: 'A large, please.',
            correct: false,
            feedback: 'That orders a large. Your task says small.',
          },
          {
            text: 'No, thanks.',
            correct: false,
            feedback: 'She asked for a size, not whether you want one.',
          },
        ],
      },
    ],
  },
  {
    id: 'more',
    label: 'More soon',
    code: 'und',
    status: 'soon',
    demoSteps: [],
    completionLines: ['', ''],
  },
]
