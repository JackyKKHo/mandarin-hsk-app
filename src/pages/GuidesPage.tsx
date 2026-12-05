import { Link } from 'react-router-dom'
import AppHeader from '../components/AppHeader'
import { useSEO } from '../hooks/useSEO'
import LegalFooter from '../components/LegalFooter'

const GUIDES = [
  { to: '/pronunciation', emoji: '音', title: 'Pronunciation & Tones', desc: 'Tones, initials, finals, and the pinyin system explained.' },
  { to: '/radicals', emoji: '字', title: 'Radicals (部首)', desc: 'The building blocks of Chinese characters — learn to recognise them.' },
  { to: '/measure-words', emoji: '个', title: 'Measure Words (量词)', desc: '20 essential measure words with examples for every pattern.' },
  { to: '/widget', emoji: '机', title: 'iPhone Widget', desc: 'A new word on your home screen or lock screen every hour. Free, takes two minutes.' },
  { to: '/keyboard', emoji: '拼', title: 'Pinyin Input', desc: 'How to type Chinese on any device using pinyin input methods.' },
  { to: '/verb-frameworks', emoji: '动', title: '5 Verb Frameworks', desc: 'The 5 patterns that unlock 83% of Chinese compound verbs — result recipes, separable sandwiches, direction drops, and more.' },
]

const PRACTICE = [
  { to: '/describe', emoji: '看', title: 'Describe It (看图说话) · Pro', desc: 'Snap a photo and climb seven levels of Chinese describing it — what, where, details, why, what happens next, an opinion, then polished written style.' },
  { to: '/tones', emoji: '调', title: 'Tone Gym', desc: 'Say a syllable or word and see your pitch live against the target tone. Instant feedback, unlimited reps.' },
  { to: '/record', emoji: '录', title: 'Record & Score', desc: 'Read a phrase aloud and get instant AI feedback on tones, initials, and finals — per character.' },
  { to: '/daily', emoji: '日', title: 'Daily Challenge', desc: 'Ten words from across all HSK levels — refreshes every day.' },
  { to: '/tone/1', emoji: '声', title: 'Tone Listening', desc: 'Hear a word and pick its tones. Per HSK level.' },
  { to: '/scramble/1', emoji: '句', title: 'Sentence Scramble', desc: 'Reconstruct scrambled example sentences character by character.' },
]

const CULTURE = [
  { to: '/reader', emoji: '读', title: 'Read Anything', desc: 'Paste any Chinese text: see how much you already know, tap new words for pinyin and meaning, add them to review, and listen at your own speed.' },
  { to: '/songs', emoji: '歌', title: 'Learn Through Songs', desc: 'Famous Chinese songs broken down line by line — lyrics, pinyin, vocab, and cultural notes.' },
  { to: '/cantonese', emoji: '粵', title: 'Cantonese → Mandarin', desc: 'Tone mapping, sound shifts, and vocabulary differences between Cantonese and Mandarin.' },
]

const INSIGHTS = [
  { to: '/frequency', emoji: '频', title: 'Word Frequency', desc: 'How much real Chinese do you unlock at each vocabulary milestone? Coverage curve, word cloud, and POS breakdown.' },
]

export default function GuidesPage() {
  useSEO({ title: 'Mandarin Learning Guides & Extra Practice', description: 'Pronunciation guides, Chinese radicals, measure words, daily challenges and more — free resources for Mandarin learners.', path: '/guides' })
  return (
    <div className="browser-page">
      <AppHeader />
      <div className="guides-hero">
        <h2>Guides & Practice</h2>
        <p className="guides-hero-desc">Reference material and extra practice modes beyond the main flashcard deck.</p>
      </div>

      <section className="guides-section">
        <h3 className="guides-section-title">Reference</h3>
        <div className="guides-grid">
          {GUIDES.map(g => (
            <Link key={g.to} to={g.to} className="guide-card">
              <span className="guide-emoji">{g.emoji}</span>
              <div>
                <div className="guide-title">{g.title}</div>
                <div className="guide-desc">{g.desc}</div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="guides-section">
        <h3 className="guides-section-title">Culture & Immersion</h3>
        <div className="guides-grid">
          {CULTURE.map(g => (
            <Link key={g.to} to={g.to} className="guide-card">
              <span className="guide-emoji">{g.emoji}</span>
              <div>
                <div className="guide-title">{g.title}</div>
                <div className="guide-desc">{g.desc}</div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="guides-section">
        <h3 className="guides-section-title">Vocabulary Insights</h3>
        <div className="guides-grid">
          {INSIGHTS.map(g => (
            <Link key={g.to} to={g.to} className="guide-card">
              <span className="guide-emoji">{g.emoji}</span>
              <div>
                <div className="guide-title">{g.title}</div>
                <div className="guide-desc">{g.desc}</div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="guides-section">
        <h3 className="guides-section-title">Extra Practice</h3>
        <div className="guides-grid">
          {PRACTICE.map(g => (
            <Link key={g.to} to={g.to} className="guide-card">
              <span className="guide-emoji">{g.emoji}</span>
              <div>
                <div className="guide-title">{g.title}</div>
                <div className="guide-desc">{g.desc}</div>
              </div>
            </Link>
          ))}
        </div>
      </section>
      <LegalFooter />
    </div>
  )
}
