export interface SEOText { title: string; description: string; path: string }
export const BASE_URL: string
export const SITE_NAME: string
export const DEFAULT_TITLE: string
export const DEFAULT_DESC: string
export function levelLabel(level: number): string
export function wordSEO(
  word: { id: string; simplified: string; pinyin: string; english: string; hskLevel: number; examples?: { chinese: string; english: string }[] },
  posStr: string,
): SEOText
export function levelSEO(level: number, count: number): SEOText
export function grammarLevelSEO(level: number, count: number): SEOText
export function grammarPointSEO(point: { id: string; hskLevel: number; title: string; pattern: string; explanation: string }): SEOText
