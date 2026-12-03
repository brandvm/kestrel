// Resources articles: one Markdown file each in src/content/resources (the file name is the URL).
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const resources = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/resources' }),
  schema: ({ image }) => z.object({
    title: z.string(),
    summary: z.string(),                  // card text
    intro: z.string().optional(),         // article lede; falls back to the summary
    audience: z.enum(['Hedge funds', 'Asset managers', 'Family offices', 'Banks', 'All teams']),
    minutes: z.number(),
    date: z.coerce.date().optional(),
    order: z.number(),
    featured: z.boolean().default(false), // the first three featured articles fill the top of the page
    cover: image(),
    coverPosition: z.string().default('50% 50%'),
    badge: z.object({ value: z.number(), label: z.string() }).optional(),
    facts: z.array(z.tuple([z.string(), z.string()])).default([]),
    stats: z.array(z.object({ value: z.string(), label: z.string() })).default([]),
  }),
});

export const collections = { resources };
