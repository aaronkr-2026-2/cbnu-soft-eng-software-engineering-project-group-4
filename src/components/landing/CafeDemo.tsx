import { Coffee } from 'lucide-react'
import { useState } from 'react'
import { CAFE_DEMO_CONTENT } from '@/config/site'
import { LANGUAGES, type CafeOption, type LanguageEntry } from '@/data/languages'

function formatLanguageChipLabel(language: LanguageEntry): string {
  if (language.status === 'preview' && !language.label.includes('(preview)')) {
    return `${language.label} (preview)`
  }
  return language.label
}

/**
 * Interactive café ordering demo powered solely by `src/data/languages.ts`.
 */
export function CafeDemo() {
  const interactiveLanguages = LANGUAGES.filter((lang) => lang.status !== 'soon')
  const hasSoonLanguages = LANGUAGES.some((lang) => lang.status === 'soon')

  const [selectedLangId, setSelectedLangId] = useState(
    interactiveLanguages[0]?.id ?? '',
  )
  const [stepIndex, setStepIndex] = useState(0)
  const [feedback, setFeedback] = useState('')
  const [isComplete, setIsComplete] = useState(false)

  const activeLanguage =
    interactiveLanguages.find((lang) => lang.id === selectedLangId) ??
    interactiveLanguages[0]

  if (!activeLanguage || activeLanguage.demoSteps.length === 0) {
    return null
  }

  const totalSteps = activeLanguage.demoSteps.length
  const currentStep = activeLanguage.demoSteps[stepIndex]

  const selectLanguage = (languageId: string) => {
    setSelectedLangId(languageId)
    setStepIndex(0)
    setFeedback('')
    setIsComplete(false)
  }

  const resetDemo = () => {
    setStepIndex(0)
    setFeedback('')
    setIsComplete(false)
  }

  const handleOptionSelect = (option: CafeOption) => {
    if (!option.correct) {
      setFeedback(option.feedback ?? '')
      return
    }

    const nextStep = stepIndex + 1
    if (nextStep < totalSteps) {
      setStepIndex(nextStep)
      setFeedback('')
      return
    }

    setIsComplete(true)
    setFeedback('')
  }

  return (
    <>
      <div className="langs" role="group" aria-label="Demo language">
        {interactiveLanguages.map((language) => (
          <button
            key={language.id}
            type="button"
            aria-pressed={language.id === activeLanguage.id}
            onClick={() => selectLanguage(language.id)}
          >
            {formatLanguageChipLabel(language)}
          </button>
        ))}
        {hasSoonLanguages && (
          <button type="button" disabled>
            {CAFE_DEMO_CONTENT.moreSoonLabel}
          </button>
        )}
      </div>

      <div className="demo">
        <div className="demo-head">
          <div className="task">
            <Coffee size={15} strokeWidth={2.5} aria-hidden="true" />
            <span>{CAFE_DEMO_CONTENT.taskLabel}</span>
          </div>
          <div className="step-dots" aria-hidden="true">
            {activeLanguage.demoSteps.map((_, index) => {
              const dotClass = isComplete || index < stepIndex
                ? 'step-dot done'
                : index === stepIndex
                  ? 'step-dot active'
                  : 'step-dot'
              return <span key={index} className={dotClass} />
            })}
            <span>
              {isComplete ? `${totalSteps}/${totalSteps}` : `${stepIndex + 1}/${totalSteps}`}
            </span>
          </div>
        </div>

        <div className="dialogue-bubble">
          <div className="barista-tag">{CAFE_DEMO_CONTENT.baristaLabel}</div>
          <div className="say" lang={activeLanguage.code}>
            {isComplete ? activeLanguage.completionLines[0] : currentStep.say}
          </div>
          <div className="en">
            {isComplete ? activeLanguage.completionLines[1] : currentStep.en}
          </div>
        </div>

        {!isComplete && (
          <div className="opts">
            {currentStep.options.map((option) => (
              <button
                key={option.text}
                type="button"
                lang={activeLanguage.code}
                onClick={() => handleOptionSelect(option)}
              >
                {option.text}
                {option.romanization && <small>{option.romanization}</small>}
              </button>
            ))}
          </div>
        )}

        <div className="fb" role="status" aria-live="polite">
          {isComplete ? (
            <div className="fb-complete">
              <span className="badge">{CAFE_DEMO_CONTENT.completionBadge}</span>
              <button type="button" className="btn alt" onClick={resetDemo}>
                {CAFE_DEMO_CONTENT.replayLabel}
              </button>
            </div>
          ) : (
            feedback && <div className="fb-hint">{feedback}</div>
          )}
        </div>
      </div>
    </>
  )
}
