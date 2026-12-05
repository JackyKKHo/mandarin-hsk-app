// Build step (runs after `vite build`): writes a real HTML page for every word, HSK level,
// grammar point and guide, plus sitemap.xml.
//
// Why: the app renders in the browser, so before this every URL served the same index.html with
// the homepage's title and canonical. Crawlers that do not run JavaScript (Bing, social previews,
// AI search) saw 11,000 copies of the homepage, and Google saw a canonical pointing every page at /.
// Each page written here carries its own title, description, canonical, structured data and
// readable content inside #root. React replaces that content when the app starts.
//
// dist/index.html becomes the landing page; the plain app shell is copied to dist/app.html,
// which vercel.json serves for every other route.

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'
import {
  BASE_URL, SITE_NAME, DEFAULT_TITLE, DEFAULT_DESC,
  levelLabel, wordSEO, levelSEO, grammarLevelSEO, grammarPointSEO,
} from '../src/lib/seoText.js'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const DIST = join(ROOT, 'dist')
const LEVELS = [1, 2, 3, 4, 5, 6, 7]

// ── helpers ────────────────────────────────────────────────────────────────

const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const zh = s => `<span lang="zh-Hans">${esc(s)}</span>`
// JSON inside <script> must not be able to close the tag
const jsonLd = obj => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`
const pos = p => (Array.isArray(p) ? p : String(p ?? '').split(/[,/]/)).map(s => s.trim()).filter(Boolean).join(', ')
const fullTitle = t => (t.includes(SITE_NAME) ? t : `${t} | ${SITE_NAME}`)

function breadcrumbs(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: BASE_URL + path })),
  }
}

function crumbNav(items) {
  return `<nav class="seo-crumbs" aria-label="Breadcrumb">${items
    .map(([name, path], i) => (i === items.length - 1 ? `<span>${esc(name)}</span>` : `<a href="${esc(path)}">${esc(name)}</a>`))
    .join(' › ')}</nav>`
}

const exampleList = examples =>
  examples.length
    ? `<h2>Example sentences</h2><ul class="seo-examples">${examples
        .map(e => `<li><p>${zh(e.chinese)}</p><p class="seo-pinyin">${esc(e.pinyin)}</p><p>${esc(e.english)}</p></li>`)
        .join('')}</ul>`
    : ''

// ── template ───────────────────────────────────────────────────────────────

// app.html exists only if this script already ran on this build (index.html is then the landing page)
const shell = join(DIST, existsSync(join(DIST, 'app.html')) ? 'app.html' : 'index.html')
const template = readFileSync(shell, 'utf-8')
if (!template.includes('<div id="root"></div>')) throw new Error('dist/index.html has no empty #root: run vite build first')

function setMeta(html, attr, key, value) {
  const re = new RegExp(`(<meta ${attr}="${key}" content=")[^"]*(")`)
  if (!re.test(html)) throw new Error(`index.html is missing <meta ${attr}="${key}">`)
  return html.replace(re, `$1${esc(value)}$2`)
}

function page({ title, description, path, body = '', ld = [], noindex = false }) {
  const t = fullTitle(title)
  const url = BASE_URL + (path === '/' ? '' : path)
  let html = template.replace(/<title>[^<]*<\/title>/, `<title>${esc(t)}</title>`)
  html = setMeta(html, 'name', 'description', description)
  html = setMeta(html, 'property', 'og:title', t)
  html = setMeta(html, 'property', 'og:description', description)
  html = setMeta(html, 'property', 'og:url', url)
  html = setMeta(html, 'name', 'twitter:title', t)
  html = setMeta(html, 'name', 'twitter:description', description)
  const head = [
    `<link rel="canonical" href="${esc(url)}" />`,
    noindex ? '<meta name="robots" content="noindex, follow" />' : '',
    ...ld.map(jsonLd),
  ].filter(Boolean).join('\n    ')
  html = html.replace('</head>', `\n    ${head}\n  </head>`)
  return html.replace('<div id="root"></div>', `<div id="root">${body}${FOOTER}</div>`)
}

const FOOTER = `<footer class="legal-footer"><span>© ${new Date().getFullYear()} Mandarin Daily. All rights reserved.</span><a href="/terms">Terms of use</a><a href="/privacy">Privacy policy</a></footer>`

const written = []
function write(path, html, sitemap = true) {
  const file = path === '/' ? join(DIST, 'index.html') : join(DIST, path, 'index.html')
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, html)
  if (sitemap) written.push(path)
}

// The bare app shell for every route without its own page (quizzes, review, …)
writeFileSync(join(DIST, 'app.html'), template)

// ── data ───────────────────────────────────────────────────────────────────

const words = {}
for (const l of LEVELS) words[l] = JSON.parse(readFileSync(join(ROOT, 'data', `hsk${l}.json`), 'utf-8'))
const grammar = JSON.parse(readFileSync(join(ROOT, 'data', 'grammar.json'), 'utf-8'))
const total = LEVELS.reduce((n, l) => n + words[l].length, 0)

// ── word pages ─────────────────────────────────────────────────────────────

for (const l of LEVELS) {
  const list = words[l]
  const lvl = levelLabel(l)
  list.forEach((w, i) => {
    const seo = wordSEO(w, pos(w.partOfSpeech))
    const crumbs = [['Home', '/'], [`HSK ${lvl} vocabulary`, `/hsk/${l}`], [w.simplified, seo.path]]
    const examples = [
      ...(w.examples ?? []),
      ...(w.meanings ?? []).map(m => m.example).filter(Boolean),
    ].filter((e, k, a) => e.chinese && a.findIndex(x => x.chinese === e.chinese) === k).slice(0, 5)
    const prev = list[i - 1], next = list[i + 1]
    const body = `<main class="seo-static">
${crumbNav(crumbs)}
<h1>${zh(w.simplified)}${w.traditional && w.traditional !== w.simplified ? ` <small>(traditional <span lang="zh-Hant">${esc(w.traditional)}</span>)</small>` : ''}</h1>
<p class="seo-pinyin">${esc(w.pinyin)}</p>
<p><strong>Meaning:</strong> ${esc(w.english)}</p>
<p><strong>HSK level:</strong> <a href="/hsk/${l}">HSK ${lvl}</a>${pos(w.partOfSpeech) ? ` · <strong>Part of speech:</strong> ${esc(pos(w.partOfSpeech))}` : ''}</p>
${(w.meanings ?? []).length > 1 ? `<h2>Meanings</h2><ol>${w.meanings.map(m => `<li>${esc(m.definition)}</li>`).join('')}</ol>` : ''}
${w.explanation ? `<h2>How to use ${zh(w.simplified)}</h2><p>${esc(w.explanation)}</p>` : ''}
${exampleList(examples)}
<p>Open this page in the app to hear ${zh(w.simplified)} spoken, watch the stroke order and add it to your flashcards.</p>
<nav class="seo-pager">${prev ? `<a href="/word/${prev.id}" rel="prev">← ${zh(prev.simplified)} ${esc(prev.pinyin)}</a>` : ''}${next ? `<a href="/word/${next.id}" rel="next">${zh(next.simplified)} ${esc(next.pinyin)} →</a>` : ''}</nav>
</main>`
    write(seo.path, page({
      ...seo,
      body,
      ld: [
        {
          '@context': 'https://schema.org',
          '@type': 'DefinedTerm',
          name: w.simplified,
          alternateName: [w.pinyin, w.traditional].filter((x, k, a) => x && x !== w.simplified && a.indexOf(x) === k),
          description: w.english,
          inLanguage: 'zh-Hans',
          url: BASE_URL + seo.path,
          inDefinedTermSet: { '@type': 'DefinedTermSet', name: `HSK ${lvl} vocabulary`, url: `${BASE_URL}/hsk/${l}` },
        },
        breadcrumbs(crumbs),
      ],
    }))
  })
}

// ── level pages ────────────────────────────────────────────────────────────

for (const l of LEVELS) {
  const lvl = levelLabel(l)
  const seo = levelSEO(l, words[l].length)
  const crumbs = [['Home', '/'], [`HSK ${lvl} vocabulary`, seo.path]]
  const body = `<main class="seo-static">
${crumbNav(crumbs)}
<h1>HSK ${lvl} vocabulary list</h1>
<p>${esc(seo.description)}</p>
<p>Other levels: ${LEVELS.filter(x => x !== l).map(x => `<a href="/hsk/${x}">HSK ${levelLabel(x)}</a>`).join(' · ')} · <a href="/grammar/${l}">HSK ${lvl} grammar</a></p>
<ol class="seo-wordlist">${words[l].map(w => `<li><a href="/word/${w.id}">${zh(w.simplified)} <span class="seo-pinyin">${esc(w.pinyin)}</span></a> ${esc(w.english)}</li>`).join('')}</ol>
</main>`
  write(seo.path, page({
    ...seo,
    body,
    ld: [
      {
        '@context': 'https://schema.org',
        '@type': 'DefinedTermSet',
        name: `HSK ${lvl} vocabulary`,
        description: seo.description,
        url: BASE_URL + seo.path,
        inLanguage: 'zh-Hans',
      },
      breadcrumbs(crumbs),
    ],
  }))
}

// ── grammar pages ──────────────────────────────────────────────────────────

for (const l of LEVELS) {
  const points = grammar.filter(g => g.hskLevel === l)
  if (!points.length) continue
  const lvl = levelLabel(l)
  const seo = grammarLevelSEO(l, points.length)
  const crumbs = [['Home', '/'], [`HSK ${lvl} grammar`, seo.path]]
  write(seo.path, page({
    ...seo,
    body: `<main class="seo-static">
${crumbNav(crumbs)}
<h1>HSK ${lvl} grammar points</h1>
<p>${esc(seo.description)}</p>
<ol>${points.map(g => `<li><a href="/grammar/point/${g.id}">${esc(g.title)}</a>: ${esc(g.pattern)}</li>`).join('')}</ol>
<p><a href="/hsk/${l}">HSK ${lvl} vocabulary list</a></p>
</main>`,
    ld: [breadcrumbs(crumbs)],
  }))
}

for (const g of grammar) {
  const lvl = levelLabel(g.hskLevel)
  const seo = grammarPointSEO(g)
  const crumbs = [['Home', '/'], [`HSK ${lvl} grammar`, `/grammar/${g.hskLevel}`], [g.title, seo.path]]
  write(seo.path, page({
    ...seo,
    body: `<main class="seo-static">
${crumbNav(crumbs)}
<h1>${esc(g.title)}</h1>
<p><strong>Pattern:</strong> ${esc(g.pattern)}</p>
<p>${esc(g.explanation)}</p>
${exampleList(g.examples ?? [])}
${g.notes ? `<h2>Notes</h2><p>${esc(g.notes)}</p>` : ''}
<p>Open this page in the app to practise ${esc(g.title)} with instantly marked exercises.</p>
</main>`,
    ld: [breadcrumbs(crumbs)],
  }))
}

// ── guide pages: title and description read from each page's own useSEO call ──

const SEO_CALL = /useSEO\(\{\s*title:\s*'((?:[^'\\]|\\.)*)',\s*(?:description:\s*'((?:[^'\\]|\\.)*)',\s*)?path:\s*'(\/[a-z-]+)'\s*(,\s*noindex)?/g
const unq = s => s?.replace(/\\(.)/g, '$1')
const STATIC = [
  'Pronunciation', 'Guides', 'Radicals', 'MeasureWords', 'Search', 'Reader', 'Describe', 'ToneGym', 'Songs',
  'VerbFrameworks', 'Cantonese', 'Frequency', 'Record', 'Pro', 'Privacy', 'Terms', 'Widget',
]
for (const name of STATIC) {
  const src = readFileSync(join(ROOT, 'src', 'pages', `${name}Page.tsx`), 'utf-8')
  for (const [, title, description, path, noindex] of src.matchAll(SEO_CALL)) {
    if (noindex) continue
    const desc = unq(description) ?? DEFAULT_DESC
    write(path, page({
      title: unq(title), description: desc, path,
      body: `<main class="seo-static">${crumbNav([['Home', '/'], [unq(title), path]])}<h1>${esc(unq(title))}</h1><p>${esc(desc)}</p></main>`,
    }))
  }
}

// ── landing page ───────────────────────────────────────────────────────────

write('/', page({
  title: DEFAULT_TITLE,
  description: DEFAULT_DESC,
  path: '/',
  body: `<main class="seo-static">
<h1>Learn Mandarin Chinese with the official HSK word lists</h1>
<p>${esc(DEFAULT_DESC)}</p>
<h2>HSK vocabulary lists</h2>
<ul>${LEVELS.map(l => `<li><a href="/hsk/${l}">HSK ${levelLabel(l)} vocabulary</a> (${words[l].length.toLocaleString('en-GB')} words)</li>`).join('')}</ul>
<h2>Grammar</h2>
<ul>${LEVELS.filter(l => grammar.some(g => g.hskLevel === l)).map(l => `<li><a href="/grammar/${l}">HSK ${levelLabel(l)} grammar points</a></li>`).join('')}</ul>
<h2>Guides and tools</h2>
<ul>
<li><a href="/pronunciation">Mandarin pronunciation guide: tones, initials and finals</a></li>
<li><a href="/tones">Tone Gym: practise the four tones with live pitch feedback</a></li>
<li><a href="/reader">Read any Chinese text with pinyin help</a></li>
<li><a href="/radicals">Chinese radicals</a> · <a href="/measure-words">Measure words</a> · <a href="/guides">All guides</a></li>
</ul>
</main>`,
  ld: [
    { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE_NAME, url: BASE_URL, inLanguage: 'en' },
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: SITE_NAME,
      url: BASE_URL,
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'Any (web browser, installable on iPhone and Android)',
      description: DEFAULT_DESC,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'GBP' },
      educationalLevel: 'HSK 1 to HSK 9',
      teaches: 'Mandarin Chinese',
    },
  ],
}))

// ── sitemap ────────────────────────────────────────────────────────────────

const priority = p => (p === '/' ? '1.0' : p.startsWith('/hsk/') ? '0.9' : p.startsWith('/word/') ? '0.6' : '0.7')
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${written.map(p => `  <url><loc>${esc(BASE_URL + (p === '/' ? '/' : p))}</loc><priority>${priority(p)}</priority></url>`).join('\n')}
</urlset>
`
writeFileSync(join(DIST, 'sitemap.xml'), sitemap)

console.log(`✓ prerendered ${written.length} pages (${total} words, ${grammar.length} grammar points) and sitemap.xml`)
