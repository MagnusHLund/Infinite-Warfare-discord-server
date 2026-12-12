import { useMemo, useState } from 'react'

export interface SearchGuide {
  title: string
  description: string
  category: string
  tags: string[]
  url: string
}

interface Props {
  guides: SearchGuide[]
  categories: string[]
}

export default function GuidesSearch({ guides, categories }: Props) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All guides')

  const filteredGuides = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase()

    return guides.filter((guide) => {
      const matchesCategory =
        category === 'All guides' || guide.category === category
      const searchableText = [
        guide.title,
        guide.description,
        guide.category,
        ...guide.tags,
      ]
        .join(' ')
        .toLocaleLowerCase()

      return matchesCategory && searchableText.includes(normalizedQuery)
    })
  }, [category, guides, query])

  return (
    <section className="guide-search" aria-label="Find a guide">
      <form
        className="search-form"
        role="search"
        onSubmit={(event) => event.preventDefault()}
      >
        <label className="search-field">
          <span>Search guides</span>
          <input
            type="search"
            name="q"
            placeholder="Try “Spaceland” or “Director's Cut”"
            value={query}
            onChange={(event) => setQuery(event.currentTarget.value)}
          />
        </label>
        <label className="search-field search-category">
          <span>Topic</span>
          <select
            value={category}
            onChange={(event) => setCategory(event.currentTarget.value)}
          >
            <option>All guides</option>
            {categories.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
      </form>

      <p className="search-count" aria-live="polite">
        {filteredGuides.length}{' '}
        {filteredGuides.length === 1 ? 'guide' : 'guides'}
      </p>

      {filteredGuides.length ? (
        <div className="guide-grid">
          {filteredGuides.map((guide) => (
            <article className="guide-card" key={guide.url}>
              <a className="guide-card-link" href={guide.url}>
                <span className="eyebrow">{guide.category}</span>
                <h2>{guide.title}</h2>
                <p>{guide.description}</p>
                <span className="guide-card-action">Read guide</span>
              </a>
            </article>
          ))}
        </div>
      ) : (
        <p className="empty-search">
          {guides.length
            ? 'No guides match that search. Try another word or topic.'
            : 'The first guides are being prepared. You can help by submitting one.'}
        </p>
      )}
    </section>
  )
}
