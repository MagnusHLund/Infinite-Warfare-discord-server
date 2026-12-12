import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const articles = defineCollection({
  loader: glob({
    base: './src/content/articles',
    pattern: '**/*.md',
  }),
  schema: ({ image: imageSchema }) => z.object({
    title: z.string().min(12).max(70),
    description: z.string().min(50).max(160),
    category: z.enum([
      'Maps',
      'Easter eggs',
      'Weapons',
      'Bosses',
      'Progression',
      'Game help',
      'Community',
    ]),
    author: z.string().min(2),
    authorType: z.enum(['Person', 'Organization']).default('Person'),
    pubDate: z.coerce.date(),
    draft: z.boolean().default(false),
    tags: z.array(z.string()).default([]),
    relatedArticles: z.array(z.string()).default([]),
    image: imageSchema().optional(),
    imageAlt: z.string().min(8).max(160).optional(),
  }).refine((article) => !article.image || Boolean(article.imageAlt), {
    message: 'Add imageAlt when an article cover image is provided.',
    path: ['imageAlt'],
  }),
});

export const collections = { articles };
