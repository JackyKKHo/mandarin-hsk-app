import { useEffect } from 'react'
import { BASE_URL, DEFAULT_DESC, DEFAULT_TITLE, SITE_NAME } from '../lib/seoText'

interface SEOProps {
  title: string
  description?: string
  path?: string      // e.g. '/word/hsk1_0001', used for canonical & og:url
  noindex?: boolean  // personal pages (stats, today, review) that search engines should skip
}

/** Set an attribute on a <meta>/<link> in <head>, creating the element if the page has none. */
function setHead(tag: 'meta' | 'link', key: [string, string], attr: string, value: string) {
  let el = document.head.querySelector(`${tag}[${key[0]}="${key[1]}"]`)
  if (!el) {
    el = document.createElement(tag)
    el.setAttribute(key[0], key[1])
    document.head.appendChild(el)
  }
  el.setAttribute(attr, value)
}

function apply(title: string, desc: string, url: string, robots: string) {
  document.title = title
  setHead('meta', ['name', 'description'], 'content', desc)
  setHead('meta', ['name', 'robots'], 'content', robots)
  setHead('meta', ['property', 'og:title'], 'content', title)
  setHead('meta', ['property', 'og:description'], 'content', desc)
  setHead('meta', ['property', 'og:url'], 'content', url)
  setHead('meta', ['name', 'twitter:title'], 'content', title)
  setHead('meta', ['name', 'twitter:description'], 'content', desc)
  setHead('link', ['rel', 'canonical'], 'href', url)
}

export function useSEO({ title, description, path, noindex }: SEOProps) {
  useEffect(() => {
    const fullTitle = title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`
    apply(fullTitle, description ?? DEFAULT_DESC, path ? `${BASE_URL}${path}` : BASE_URL, noindex ? 'noindex, follow' : 'index, follow')
    return () => apply(DEFAULT_TITLE, DEFAULT_DESC, BASE_URL, 'index, follow')
  }, [title, description, path, noindex])
}
