import { defineConfig } from 'vitepress';
import path from 'path';

// https://vitepress.dev/reference/site-config
export default defineConfig({
  title: 'Dyvix UI',
  description: 'Beautiful by default, customizable by design.',
  head: [
    ['link', { rel: 'icon', href: '/logo.png' }],
    [
      'meta',
      { property: 'og:image', content: 'https://dyvix-ui.vercel.app/logo.png' }
    ],
    ['meta', { property: 'og:title', content: 'Dyvix UI' }],
    [
      'meta',
      {
        property: 'og:description',
        content: 'Beautiful by default, customizable by design.'
      }
    ]
  ],
  vite: {
    resolve: {
      alias: {
        'dyvix-ui': path.resolve(__dirname, '../../src/index')
      }
    },
    optimizeDeps: {
      exclude: ['dyvix-ui']
    }
  },
  themeConfig: {
    // https://vitepress.dev/reference/default-theme-config

    nav: [
      { text: 'Guide', link: '/guide/introduction' },
      { text: 'Components', link: '/components/modal/modal' },
      { text: 'GitHub', link: 'https://github.com/younisdev/dyvix-ui/' }
    ],
    logo: '/logo.png',
    sidebar: [
      {
        text: 'Guide',
        items: [
          { text: 'Introduction', link: 'guide/introduction' },
          { text: 'Quickstart', link: 'guide/quickstart' }
        ]
      },
      {
        text: 'Components',
        items: [
          {
            text: 'Modal',
            collapsed: false,
            items: [
              { text: 'Overview', link: 'components/modal/modal' },
              { text: 'Elements', link: 'components/modal/elements' },
              { text: 'Validations', link: 'components/modal/validation' },
              { text: 'Presets', link: 'components/modal/presets' },
              { text: 'Overrides', link: 'components/modal/overrides' }
            ]
          },
          {
            text: 'Select',
            collapsed: true,
            items: [
              { text: 'Overview', link: 'components/select/select' },
              { text: 'Overrides', link: 'components/select/overrides' }
            ]
          },
          { text: 'Toast', link: 'components/toast/toast' },
          {
            text: 'Button',
            collapsed: true,
            items: [
              { text: 'Overview', link: 'components/button/button' },
              { text: 'Overrides', link: 'components/button/overrides' }
            ]
          },
          {
            text: 'File',
            collapsed: true,
            items: [
              { text: 'Overview', link: 'components/file/file' },
              { text: 'Overrides', link: 'components/modal/overrides' }
            ]
          },
          {
            text: 'Input',
            collapsed: true,
            items: [
              { text: 'Overview', link: 'components/input/input' },
              { text: 'Overrides', link: 'components/input/overrides' }
            ]
          },
          {
            text: 'Label',
            collapsed: true,
            items: [
              { text: 'Overview', link: 'components/label/label' },
              { text: 'Overrides', link: 'components/label/overrides' }
            ]
          },
          {
            text: 'Table',
            collapsed: true,
            items: [
              { text: 'Overview', link: 'components/table/table' },
              { text: 'Overrides', link: 'components/table/overrides' }
            ]
          },
          {
            text: 'Navigation',
            collapsed: true,
            items: [
              { text: 'Overview', link: 'components/nav/nav' },
              { text: 'Overrides', link: 'components/nav/overrides' }
            ]
          },
          {
            text: 'Marquee',
            collapsed: true,
            items: [
              { text: 'Overview', link: 'components/marquee/marquee' },
              { text: 'Overrides', link: 'components/marquee/overrides' }
            ]
          },
          {
            text: 'Command Menu',
            collapsed: true,
            items: [
              {
                text: 'Overview',
                link: 'components/command-menu/command-menu'
              },
              { text: 'Overrides', link: 'components/command-menu/overrides' }
            ]
          },
          { text: 'Context Menu', link: 'components/context-menu/context-menu' }
        ]
      }
    ],

    socialLinks: [
      { icon: 'github', link: 'https://github.com/younisdev/dyvix-ui/' }
    ],
    editLink: {
      pattern: 'https://github.com/younisdev/dyvix-ui/edit/main/docs/:path'
    },
    outline: {
      level: 'deep',
      label: 'On this page'
    }
  }
});
