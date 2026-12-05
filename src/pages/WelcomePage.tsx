import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import Icon, { type IconName } from '../components/Icon'
import { BrushUnderline, CloudSwirl, InkLandscape, PlumBranch } from '../components/LandingArt'
import { loadLevel, LEVEL_COUNTS } from '../data/vocabLoader'
import type { VocabItem } from '../types'
import { usePWAInstall } from '../hooks/usePWAInstall'
import { saveLevel } from '../lib/todayPlan'
import { useSEO } from '../hooks/useSEO'
import LegalFooter from '../components/LegalFooter'
import { DEFAULT_DESC, DEFAULT_TITLE } from '../lib/seoText'

// New words per level in the official 2026 syllabus
const LEVELS = [
  { level: 1, label: 'HSK 1',   words: 300,  tag: 'Beginner',     desc: 'Basic greetings, numbers, family' },
  { level: 2, label: 'HSK 2',   words: 200,  tag: 'Beginner',     desc: 'Simple daily conversations' },
  { level: 3, label: 'HSK 3',   words: 500,  tag: 'Elementary',   desc: 'Travel, shopping, work basics' },
  { level: 4, label: 'HSK 4',   words: 1000, tag: 'Elementary',   desc: 'Wider topics, opinions, feelings' },
  { level: 5, label: 'HSK 5',   words: 1600, tag: 'Intermediate', desc: 'News, literature, abstract topics' },
  { level: 6, label: 'HSK 6',   words: 1800, tag: 'Intermediate', desc: 'Near-fluent, complex texts' },
  { level: 7, label: 'HSK 7–9', words: 5600, tag: 'Advanced',     desc: 'Professional, academic and native-level use' },
]

const GROUPS = ['Beginner', 'Elementary', 'Intermediate', 'Advanced']

const TOTAL_WORDS = Object.values(LEVEL_COUNTS).reduce((a, b) => a + b, 0)

// Hero words, by id from data/hsk1.json (HSK 1 is small and is the first level most people open).
const PHONE_WORD = 'hsk1_0249'                                   // 学习
const FLOAT_WORDS = ['hsk1_0156', 'hsk1_0225', 'hsk1_0241']      // 朋友 喜欢 谢谢
const REVIEW_WORD = 'hsk1_0129'                                  // 明天

const STATS: { icon: IconName; label: string }[] = [
  { icon: 'bookOpen', label: 'HSK 1–9' },
  { icon: 'layers', label: `${TOTAL_WORDS.toLocaleString()} words` },
  { icon: 'calendar', label: 'Daily practice' },
  { icon: 'gift', label: 'Free to start' },
]

export function shouldShowWelcome() {
  return !localStorage.getItem('hsk-onboarded')
}

export function markOnboarded() {
  localStorage.setItem('hsk-onboarded', '1')
}

export default function WelcomePage() {
  useSEO({ title: DEFAULT_TITLE, description: DEFAULT_DESC, path: '/' })
  const navigate = useNavigate()
  const [step, setStep] = useState<1 | 2>(1)
  const [selectedLevel, setSelectedLevel] = useState<number | null>(null)
  const { canInstall, install } = usePWAInstall()

  function finish(level: number) {
    markOnboarded()
    saveLevel(level)
    navigate('/today')
  }

  function skip() {
    markOnboarded()
    navigate('/today')
  }

  if (step === 1) {
    return <Landing onStart={() => setStep(2)} onSkip={skip} canInstall={canInstall} onInstall={install} />
  }

  return (
    <div className="welcome-page">
      <div className="welcome-card welcome-card-wide">
        <h2 className="welcome-pick-title">Where are you starting?</h2>
        <p className="welcome-pick-sub">Pick the highest level you're comfortable with, or <Link to="/assessment" className="assessment-link">take a quick assessment →</Link></p>

        <div className="welcome-level-groups">
          {GROUPS.map(group => (
            <div key={group} className="welcome-level-group">
              <div className="welcome-group-label">{group}</div>
              <div className="welcome-level-list">
                {LEVELS.filter(l => l.tag === group).map(l => (
                  <button
                    key={l.level}
                    className={`welcome-level-btn${selectedLevel === l.level ? ' selected' : ''}`}
                    onClick={() => setSelectedLevel(l.level)}
                  >
                    <span className="wlb-label">{l.label}</span>
                    <span className="wlb-desc">{l.desc}</span>
                    <span className="wlb-words">{l.words.toLocaleString()} words</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="welcome-pick-actions">
          <button
            className="btn-primary"
            disabled={!selectedLevel}
            onClick={() => selectedLevel && finish(selectedLevel)}
          >
            Start learning →
          </button>
          <button className="welcome-skip" onClick={skip}>Start from HSK 1</button>
        </div>
      </div>
    </div>
  )
}

function useHeroWords() {
  const [words, setWords] = useState<Record<string, VocabItem>>({})
  useEffect(() => {
    let live = true
    const ids = new Set([PHONE_WORD, REVIEW_WORD, ...FLOAT_WORDS])
    loadLevel(1).then(list => {
      if (!live) return
      setWords(Object.fromEntries(list.filter(w => ids.has(w.id)).map(w => [w.id, w])))
    }).catch(() => { /* art only — the page works without it */ })
    return () => { live = false }
  }, [])
  return words
}

const gloss = (w: VocabItem) => w.english.split(/[;,]/)[0].trim()

function WordTile({ word, className }: { word?: VocabItem; className: string }) {
  return (
    <div className={`lp-tile ${className}${word ? ' ready' : ''}`} aria-hidden="true">
      {word && <>
        <span className="lp-tile-zh">{word.simplified}</span>
        <span className="lp-tile-py">{word.pinyin}</span>
        <span className="lp-tile-en">{gloss(word)}</span>
      </>}
    </div>
  )
}

function LockScreen({ word, compact = false }: { word?: VocabItem; compact?: boolean }) {
  const now = new Date()
  // Lock screens show the clock without am/pm.
  const time = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' })
    .formatToParts(now).filter(p => p.type !== 'dayPeriod').map(p => p.value).join('').trim()
  const date = now.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })
  return (
    <div className={`lp-phone${compact ? ' compact' : ''}`} aria-hidden="true">
      <div className="lp-phone-screen">
        <InkLandscape className="lp-phone-bg" />
        <div className="lp-phone-island" />
        <div className="lp-phone-date">{date}</div>
        <div className="lp-phone-time">{time}</div>
        <div className={`lp-notif${word ? ' ready' : ''}`}>
          <div className="lp-notif-head">
            <span className="lp-notif-mark">汉</span>
            <span className="lp-notif-app">Mandarin Daily</span>
            {!compact && <span className="lp-notif-tag">Today's word</span>}
          </div>
          {word && <>
            <div className="lp-notif-zh">{word.simplified}</div>
            <div className="lp-notif-py">{word.pinyin} <Icon name="volume" size={compact ? 11 : 14} /></div>
            <div className="lp-notif-en">{word.english}</div>
          </>}
        </div>
      </div>
    </div>
  )
}

function Landing({ onStart, onSkip, canInstall, onInstall }: {
  onStart: () => void; onSkip: () => void; canInstall: boolean; onInstall: () => void
}) {
  const words = useHeroWords()
  const phone = words[PHONE_WORD]
  const review = words[REVIEW_WORD]

  return (
    <div className="lp">
      <header className="lp-nav">
        <div className="lp-nav-inner">
          <span className="lp-brand">
            <span className="lp-brand-mark">汉</span>
            <span className="lp-brand-name">Mandarin Daily</span>
          </span>
          <nav className="lp-nav-links" aria-label="Site">
            <Link to="/hsk/1">Vocabulary</Link>
            <a href="#how">How it works</a>
            <Link to="/tones">Tone Gym</Link>
            <Link to="/pro">Pro</Link>
          </nav>
          <button className="lp-btn lp-btn-solid lp-nav-cta" onClick={onStart}>Start learning</button>
        </div>
      </header>

      <main>
        <section className="lp-hero">
          <PlumBranch className="lp-art-plum" />
          <CloudSwirl className="lp-art-cloud lp-art-cloud-l" />
          <CloudSwirl className="lp-art-cloud lp-art-cloud-r" />

          <div className="lp-hero-copy">
            <h1 className="lp-h1">
              Mandarin,<br />
              <span className="lp-h1-accent">every day.<BrushUnderline className="lp-h1-brush" /></span>
            </h1>
            <p className="lp-lede">
              Learn all {TOTAL_WORDS.toLocaleString()} words of the 2026 HSK syllabus with native audio,
              tone feedback and spaced review: a few minutes, every day.
            </p>
            <div className="lp-actions">
              <button className="lp-btn lp-btn-solid lp-btn-lg" onClick={onStart}>
                Start learning free <Icon name="arrowRight" size={18} />
              </button>
              <a className="lp-btn lp-btn-outline lp-btn-lg" href="#how">See how it works</a>
            </div>
            <div className="lp-subactions">
              <button className="lp-link" onClick={onSkip}>Skip setup and start at HSK 1</button>
              {canInstall && <button className="lp-link" onClick={onInstall} type="button">Install as an app</button>}
            </div>
          </div>

          <div className="lp-hero-visual">
            <WordTile word={words[FLOAT_WORDS[0]]} className="lp-tile-a" />
            <WordTile word={words[FLOAT_WORDS[1]]} className="lp-tile-b" />
            <LockScreen word={phone} />
            <WordTile word={words[FLOAT_WORDS[2]]} className="lp-tile-c" />
          </div>
        </section>

        <ul className="lp-stats" aria-label="At a glance">
          {STATS.map(s => (
            <li key={s.label}><Icon name={s.icon} size={26} /><span>{s.label}</span></li>
          ))}
        </ul>

        <section className="lp-features" id="how" aria-label="How it works">
          <article className="lp-feature">
            <div className="lp-feature-text">
              <h2><Icon name="smartphone" size={28} /> Lock-screen learning</h2>
              <p>A new word on your home or lock screen every day, so you pick up vocabulary between other things.</p>
              <Link to="/widget" className="lp-feature-link">Set up the widget <Icon name="arrowRight" size={14} /></Link>
            </div>
            <div className="lp-feature-art lp-feature-art-phone"><LockScreen word={phone} compact /></div>
          </article>

          <article className="lp-feature">
            <div className="lp-feature-text">
              <h2><Icon name="repeat" size={28} /> Practice that remembers</h2>
              <p>Spaced review brings each word back just before you'd forget it, so time goes on the words you need.</p>
            </div>
            <div className="lp-feature-art lp-feature-art-stack">
              <span className="lp-stack-back" />
              <WordTile word={review} className="lp-tile-stack" />
            </div>
          </article>

          <article className="lp-feature">
            <div className="lp-feature-text">
              <h2><Icon name="mic" size={28} /> Say it out loud</h2>
              <p>Record a sentence and see your pitch on every syllable, with tone sandhi checked, or drill tones in the Tone Gym.</p>
              <Link to="/record" className="lp-feature-link">Try Record &amp; Score <Icon name="arrowRight" size={14} /></Link>
            </div>
            <div className="lp-feature-art lp-feature-art-pitch" aria-hidden="true">
              <svg viewBox="0 0 160 90">
                <path d="M10 70h140" stroke="var(--lp-line)" strokeWidth={1} />
                <path d="M16 46q12 14 26 4t22-24" fill="none" stroke="var(--tone-2)" strokeWidth={4} strokeLinecap="round" />
                <path d="M86 40q14 24 30 12t26-18" fill="none" stroke="var(--tone-3)" strokeWidth={4} strokeLinecap="round" />
              </svg>
              <div className="lp-pitch-label">
                <span><b>你</b><i style={{ color: 'var(--tone-2)' }}>ní</i></span>
                <span><b>好</b><i style={{ color: 'var(--tone-3)' }}>hǎo</i></span>
              </div>
              <div className="lp-pitch-note">3-3 sandhi: nǐ hǎo is said ní hǎo</div>
            </div>
          </article>
        </section>

        <section className="lp-closing">
          <h2>Five minutes today is a word you'll keep.</h2>
          <button className="lp-btn lp-btn-solid lp-btn-lg" onClick={onStart}>
            Pick your level <Icon name="arrowRight" size={18} />
          </button>
        </section>
      </main>
      <LegalFooter />
    </div>
  )
}
