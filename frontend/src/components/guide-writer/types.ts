export interface LocalImage {
  name: string
  url: string
}

export interface GuideMetadata {
  title: string
  description: string
  category: string
  author: string
  authorType: 'Person' | 'Organization'
  tags: string
  relatedArticles: string
}

export interface TocHeading {
  depth: number
  text: string
  slug: string
  number?: number
}

export type EditorMode = 'text' | 'preview'

export const guideCategories = [
  'Maps',
  'Easter eggs',
  'Weapons',
  'Bosses',
  'Progression',
  'Game help',
  'Community',
]

export const guideStorageKeys = {
  markdown: 'infinite-warfare-guide-markdown',
  previousMarkdown: 'infinite-warfare-guide-draft',
  metadata: 'infinite-warfare-guide-metadata-v3',
  previousMetadata: 'infinite-warfare-guide-metadata-v2',
  legacyMetadata: 'infinite-warfare-guide-metadata',
}

export const previewHeightMessage = 'infinite-warfare-guide-preview-height'

export const defaultMetadata: GuideMetadata = {
  title: '',
  description: '',
  category: '',
  author: '',
  authorType: 'Person',
  tags: '',
  relatedArticles: '',
}
