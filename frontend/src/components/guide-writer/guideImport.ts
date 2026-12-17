import { marked, type Token } from 'marked'
import { parse as parseYaml } from 'yaml'
import type { GuideMetadata, LocalImage } from './types'
import { guideCategories } from './types'
import { readImage } from './guideWriterUtils'

export interface ImportedGuide {
  metadata: GuideMetadata
  markdown: string
  images: LocalImage[]
}

type Frontmatter = Record<string, unknown>

const allowedFrontmatterKeys = new Set([
  'title',
  'description',
  'category',
  'author',
  'authorType',
  'pubDate',
  'tags',
  'relatedArticles',
])

function isRecord(value: unknown): value is Frontmatter {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function readString(frontmatter: Frontmatter, key: string) {
  const value = frontmatter[key]
  if (typeof value !== 'string') {
    throw new Error(`The guide frontmatter needs a string "${key}" field.`)
  }
  return value
}

function readStringList(frontmatter: Frontmatter, key: string) {
  const value = frontmatter[key]
  if (value === undefined) return []
  if (!Array.isArray(value) || !value.every((item) => typeof item === 'string')) {
    throw new Error(`The "${key}" field must be a list of strings.`)
  }
  return value
}

function isValidPublicationDate(value: unknown) {
  if (value instanceof Date) return Number.isFinite(value.valueOf())
  if (value === 'REPLACE-WITH-YYYY-MM-DD') return true
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false
  }
  const date = new Date(`${value}T00:00:00.000Z`)
  return Number.isFinite(date.valueOf()) && date.toISOString().startsWith(value)
}

function parseGuideSource(source: string) {
  const match = source.match(
    /^\uFEFF?---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/,
  )
  if (!match) {
    throw new Error('The Markdown file must start with YAML guide frontmatter.')
  }

  let frontmatterValue: unknown
  try {
    frontmatterValue = parseYaml(match[1])
  } catch (error) {
    const reason = error instanceof Error ? error.message : 'Invalid YAML.'
    throw new Error(`Could not read the guide frontmatter: ${reason}`)
  }
  if (!isRecord(frontmatterValue)) {
    throw new Error('The guide frontmatter must contain a YAML object.')
  }
  if ('image' in frontmatterValue || 'imageAlt' in frontmatterValue) {
    throw new Error(
      'Cover image fields are not supported by this editor. Remove image and imageAlt before importing.',
    )
  }

  const unsupportedKeys = Object.keys(frontmatterValue).filter(
    (key) => !allowedFrontmatterKeys.has(key),
  )
  if (unsupportedKeys.length) {
    throw new Error(
      `Unsupported guide frontmatter field${unsupportedKeys.length === 1 ? '' : 's'}: ${unsupportedKeys.join(', ')}.`,
    )
  }

  const title = readString(frontmatterValue, 'title')
  if (title.trim().length < 12 || title.trim().length > 70) {
    throw new Error('The guide title must be between 12 and 70 characters.')
  }

  const description = readString(frontmatterValue, 'description')
  if (description.trim().length < 50 || description.trim().length > 160) {
    throw new Error('The guide summary must be between 50 and 160 characters.')
  }

  const category = readString(frontmatterValue, 'category')
  if (!guideCategories.includes(category)) {
    throw new Error('The guide topic is not one of the supported topics.')
  }

  const author = readString(frontmatterValue, 'author')
  if (author.trim().length < 2) {
    throw new Error('The guide byline must contain at least 2 characters.')
  }

  const authorTypeValue = frontmatterValue.authorType ?? 'Person'
  if (authorTypeValue !== 'Person' && authorTypeValue !== 'Organization') {
    throw new Error('The authorType field must be Person or Organization.')
  }
  const authorType: GuideMetadata['authorType'] = authorTypeValue
  if (!isValidPublicationDate(frontmatterValue.pubDate)) {
    throw new Error('The pubDate field must use YYYY-MM-DD format.')
  }

  const markdown = source.slice(match[0].length).replace(/^\r?\n/, '')
  if (!markdown.trim()) {
    throw new Error('The imported guide has no Markdown content.')
  }

  return {
    metadata: {
      title,
      description,
      category,
      author,
      authorType,
      tags: readStringList(frontmatterValue, 'tags').join(', '),
      relatedArticles: readStringList(frontmatterValue, 'relatedArticles').join(
        ', ',
      ),
    },
    markdown,
  }
}

function htmlImageSources(html: string) {
  const sources: string[] = []
  const imageTag = /<img\b[^>]*\bsrc\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))/gi
  for (const match of html.matchAll(imageTag)) {
    const source = match[1] ?? match[2] ?? match[3]
    if (source) sources.push(source)
  }
  return sources
}

function collectImageSources(tokens: Token[]): string[] {
  const sources: string[] = []
  for (const token of tokens) {
    if (
      token.type === 'image' &&
      'href' in token &&
      typeof token.href === 'string'
    ) {
      sources.push(token.href)
    } else if (
      token.type === 'html' &&
      'text' in token &&
      typeof token.text === 'string'
    ) {
      sources.push(...htmlImageSources(token.text))
    }

    if ('tokens' in token && Array.isArray(token.tokens)) {
      sources.push(...collectImageSources(token.tokens))
    }
    if ('items' in token && Array.isArray(token.items)) {
      for (const item of token.items) {
        if (
          item &&
          typeof item === 'object' &&
          'tokens' in item &&
          Array.isArray(item.tokens)
        ) {
          sources.push(...collectImageSources(item.tokens))
        }
      }
    }
  }
  return sources
}

function localImageFilename(source: string) {
  if (/^(?:https?:|data:|blob:|\/\/|\/|#)/i.test(source)) return undefined

  let path: string
  try {
    path = decodeURIComponent(source.split(/[?#]/, 1)[0])
  } catch {
    throw new Error(`The image path "${source}" is not valid URL encoding.`)
  }
  const imagesPath = path.replace(/^(?:\.\/|\.\.\/)+/, '')
  if (!imagesPath.startsWith('images/')) {
    throw new Error(
      `Local images must use paths under ./images/, such as ./images/steam.png. Found "${source}".`,
    )
  }
  const filename = imagesPath.slice('images/'.length).split('/').pop()
  return filename || undefined
}

function referencedImageFilenames(markdown: string) {
  return collectImageSources(marked.lexer(markdown))
    .map(localImageFilename)
    .filter((filename): filename is string => filename !== undefined)
}

function isImageFile(file: File) {
  return file.type.startsWith('image/') || /\.(?:avif|bmp|gif|jpe?g|png|svg|webp)$/i.test(file.name)
}

export async function importGuideFiles(files: File[]): Promise<ImportedGuide> {
  const markdownFiles = files.filter((file) => /\.md$/i.test(file.name))
  if (markdownFiles.length !== 1) {
    throw new Error('Select exactly one Markdown (.md) guide file.')
  }
  const [markdownFile] = markdownFiles
  const imageFiles = files.filter((file) => file !== markdownFile)
  if (imageFiles.some((file) => !isImageFile(file))) {
    throw new Error('Select only the Markdown file and image files.')
  }

  const names = imageFiles.map((file) => file.name)
  if (new Set(names).size !== names.length) {
    throw new Error('Selected image files must have unique filenames.')
  }

  let source: string
  try {
    source = await markdownFile.text()
  } catch {
    throw new Error('Could not read the selected Markdown file.')
  }

  const parsed = parseGuideSource(source)
  const selectedNames = new Set(names)
  const missingImages = [
    ...new Set(referencedImageFilenames(parsed.markdown)),
  ].filter((filename) => !selectedNames.has(filename))
  if (missingImages.length) {
    throw new Error(
      `Select the image files referenced by the guide: ${missingImages.join(', ')}.`,
    )
  }

  let images: LocalImage[]
  try {
    images = await Promise.all(imageFiles.map(readImage))
  } catch {
    throw new Error('Could not read one or more selected image files.')
  }

  return { ...parsed, images }
}
