import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site }) => {
  const base = site ?? new URL('https://infinitewarfarecommunity.com');
  const generatedSitemap = new URL('/sitemap-0.xml', base);
  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    '  <sitemap>',
    '    <loc>' + generatedSitemap.href + '</loc>',
    '  </sitemap>',
    '</sitemapindex>',
    '',
  ].join('\n');

  return new Response(body, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
