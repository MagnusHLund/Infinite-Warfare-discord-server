import { defineConfig } from 'astro/config'
import react from '@astrojs/react'
import sitemap from '@astrojs/sitemap'

const site = 'https://infinitewarfarecommunity.com'

export default defineConfig({
  site,
  trailingSlash: 'ignore',
  integrations: [
    react(),
    sitemap({
      filter: (page) =>
        !page.endsWith('/404.html') &&
        !page.endsWith('/sitemap.xml') &&
        !page.endsWith('/write/preview/'),
      namespaces: {
        news: false,
        xhtml: false,
        image: false,
        video: false,
      },
    }),
  ],
  server: {
    port: 3000,
    host: '0.0.0.0',
    allowedHosts: ['*'],
    open: true,
  },
})
