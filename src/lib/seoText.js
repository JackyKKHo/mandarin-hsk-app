// Titles and descriptions shared by the app (useSEO) and the build-time prerender
// (scripts/prerender.mjs), so the HTML a crawler downloads matches what the app shows.
// Plain JS so Node can import it without a TypeScript step; types in seoText.d.ts.

export const BASE_URL = 'https://www.mandarindaily.app'
export const SITE_NAME = 'Mandarin Daily'
export const DEFAULT_TITLE = 'Mandarin Daily: Free HSK 1 to 9 Chinese Vocabulary, Flashcards & Pronunciation'
export const DEFAULT_DESC = 'Learn Mandarin Chinese free with the official 2026 HSK word lists: 11,000 words with pinyin, audio, stroke order and example sentences, plus spaced repetition flashcards, quizzes, grammar drills and tone practice.'

export function levelLabel(level) {
  return level >= 7 ? '7–9' : String(level)
}

function clip(text, max) {
  const t = String(text ?? '').replace(/\s+/g, ' ').trim()
  return t.length <= max ? t : t.slice(0, max - 1).replace(/\s+\S*$/, '') + '…'
}

/** @param {{simplified:string,pinyin:string,english:string,hskLevel:number,examples?:{chinese:string,english:string}[]}} word @param {string} posStr */
export function wordSEO(word, posStr) {
  const lvl = levelLabel(word.hskLevel)
  const meaning = clip(word.english, 60)
  const ex = word.examples && word.examples[0]
  const exText = ex ? ` Example: ${ex.chinese} (${ex.english})` : ''
  return {
    title: `${word.simplified} (${word.pinyin}) meaning: ${meaning} | HSK ${lvl}`,
    description: clip(
      `${word.simplified} (${word.pinyin}) means "${word.english}" in Chinese${posStr ? ` (${posStr})` : ''}. HSK ${lvl} word with audio, stroke order and example sentences.${exText}`,
      300,
    ),
    path: `/word/${word.id}`,
  }
}

export function levelSEO(level, count) {
  const lvl = levelLabel(level)
  return {
    title: `HSK ${lvl} Vocabulary List (2026): All ${count.toLocaleString('en-GB')} Words with Pinyin & Audio`,
    description: `The complete official 2026 HSK ${lvl} word list: ${count.toLocaleString('en-GB')} Mandarin Chinese words with pinyin, English meanings, audio, example sentences and free spaced repetition flashcards.`,
    path: `/hsk/${level}`,
  }
}

export function grammarLevelSEO(level, count) {
  const lvl = levelLabel(level)
  return {
    title: `HSK ${lvl} Grammar Points: ${count} Patterns with Examples & Exercises`,
    description: `Learn the HSK ${lvl} Mandarin Chinese grammar patterns with clear explanations, example sentences with pinyin and auto-marked practice exercises.`,
    path: `/grammar/${level}`,
  }
}

/** @param {{id:string,hskLevel:number,title:string,pattern:string,explanation:string}} point */
export function grammarPointSEO(point) {
  return {
    title: `${point.title} | HSK ${levelLabel(point.hskLevel)} Chinese Grammar`,
    description: clip(`${point.pattern}. ${point.explanation}`, 300),
    path: `/grammar/point/${point.id}`,
  }
}
