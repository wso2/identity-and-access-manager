// Copyright (c) 2026, Choreo Labs LLC. (https://choreolabs.com).
//
// Choreo Labs licenses this file to you under the Apache License,
// Version 2.0 (the "License"); you may not use this file except
// in compliance with the License.
// You may obtain a copy of the License at
//
// http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing,
// software distributed under the License is distributed on an
// "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
// KIND, either express or implied. See the License for the
// specific language governing permissions and limitations
// under the License.

import type {Options as DocsOptions} from '@docusaurus/plugin-content-docs';
import type * as Preset from '@docusaurus/preset-classic';
import type {Config} from '@docusaurus/types';
import {themes as prismThemes} from 'prism-react-renderer';
import productConfig from './docusaurus.product.config';
import ecosystemPlugin from './plugins/ecosystemPlugin';
import personaPlugin from './plugins/personaPlugin';
import rehypeProductName from './plugins/rehypeProductName';
import webpackPlugin from './plugins/webpackPlugin';

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

/**
 * Recursively replaces `{{ProductName}}` and `{{productSlug}}` in every string
 * value inside a frontmatter object so authors can use these placeholders in
 * frontmatter fields (e.g. `title`, `description`) without hard-coding the
 * product name or slug.
 */
function replaceProductNameInObject(value: unknown, productName: string, productSlug: string): unknown {
  if (typeof value === 'string') {
    return value.replaceAll('{{ProductName}}', productName).replaceAll('{{productSlug}}', productSlug);
  }
  if (Array.isArray(value)) {
    return value.map((item) => replaceProductNameInObject(item, productName, productSlug));
  }
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([k, v]) => [
        k,
        replaceProductNameInObject(v, productName, productSlug),
      ]),
    );
  }
  return value;
}

const baseUrl =
  // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing
  process.env.DOCUSAURUS_BASE_URL ||
  (productConfig.documentation.deployment.production.baseUrl
    ? `/${productConfig.documentation.deployment.production.baseUrl}/`
    : '/');

// eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing
const siteUrl = process.env.DOCUSAURUS_URL || productConfig.documentation.deployment.production.url;

// Replace {{ProductName}}, {{productSlug}}, and local-URL placeholders inside code blocks at
// build time. Shared by every docs plugin instance.
const docsRehypePlugins: DocsOptions['rehypePlugins'] = [
  [
    rehypeProductName,
    {
      productName: productConfig.project.name,
      productSlug: productConfig.project.slug,
      replacements: {
        '{{ConsoleUrl}}': productConfig.local.consoleUrl,
        '{{WayFinderSampleUrl}}': productConfig.local.samples.wayfinderUrl,
        '{{WayFinderMailUrl}}': productConfig.local.samples.wayfinderMailUrl,
      },
    },
  ],
];

const config: Config = {
  title: productConfig.project.name,
  tagline: productConfig.project.description,

  noIndex: false,

  // Future flags, see https://docusaurus.io/docs/api/docusaurus-config#future
  future: {
    v4: true, // Improve compatibility with the upcoming Docusaurus v4
  },

  url: siteUrl,
  baseUrl,
  trailingSlash: true,

  // GitHub pages deployment config.
  organizationName: productConfig.project.source.github.owner.name, // Usually your GitHub org/user name.
  projectName: productConfig.project.source.github.name, // Usually your repo name.

  onBrokenLinks: 'throw',

  markdown: {
    mermaid: true,
    hooks: {
      onBrokenMarkdownLinks: 'throw',
    },
    // Replace {{ProductName}} placeholders in frontmatter values at build time.
    // This applies globally to all content (docs, pages, etc.).
    // See: https://docusaurus.io/docs/api/docusaurus-config#markdown
    parseFrontMatter: async (params) => {
      const result = await params.defaultParseFrontMatter(params);
      result.frontMatter = replaceProductNameInObject(
        result.frontMatter,
        productConfig.project.name,
        productConfig.project.slug,
      ) as Record<string, unknown>;
      return result;
    },
  },

  themes: ['@docusaurus/theme-mermaid'],

  // Internationalization (i18n) configuration.
  // See: https://docusaurus.io/docs/i18n/introduction
  i18n: {
    defaultLocale: 'en-US',
    locales: ['en-US'],
    localeConfigs: {
      'en-US': {
        label: 'English (US)',
        direction: 'ltr',
        htmlLang: 'en-US',
        calendar: 'gregory',
      },
    },
  },

  clientModules: [require.resolve('./src/clientModules/tabTocSync.js')],

  headTags: [
    {
      tagName: 'script',
      attributes: {},
      // Reads the same "theme" localStorage key as Docusaurus' own no-flash script, but
      // stamps the attribute the MUI/Oxygen-UI theme reads (colorSchemeSelector:
      // "data-color-scheme"). Without this, a hard refresh paints MUI-styled surfaces with
      // their light-scheme fallback for one frame before OxygenUIThemeProvider mounts and
      // syncs to the already-correct Docusaurus theme. Docusaurus' stored value can be the
      // literal string "system" (its tri-state toggle), which must resolve through
      // prefers-color-scheme here rather than being stamped as-is, since Oxygen-UI's CSS
      // only defines variables for "dark"/"light".
      innerHTML: `(function(){try{var t=new URLSearchParams(window.location.search).get("docusaurus-theme")||window.localStorage.getItem("theme");var dark=t==="dark"||(t!=="light"&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.setAttribute("data-color-scheme",dark?"dark":"light");}catch(e){}})();`,
    },
    // favicon.svg switches the black mark to white under prefers-color-scheme: dark.
    // Browsers that ignore SVG favicons fall back to favicon.ico. `sizes` on the .ico
    // link is what makes Chrome prefer the SVG.
    {
      tagName: 'link',
      attributes: {rel: 'icon', href: `${baseUrl}favicon.ico`, sizes: '32x32'},
    },
    {
      tagName: 'link',
      attributes: {rel: 'icon', href: `${baseUrl}favicon.svg`, type: 'image/svg+xml'},
    },
  ],

  plugins: [
    webpackPlugin,
    personaPlugin,
    ecosystemPlugin,
    './plugins/docusaurus-plugin-llms-txt',
    './plugins/docusaurus-plugin-markdown-export',
    [
      '@docusaurus/plugin-client-redirects',
      {
        // The React "Protecting Routes" guide was four pages (a landing page
        // plus one per router); it is now one page with an in-page selector.
        // Each old URL lands on the panel it used to be, via the ?router= key
        // the selector reads.
        redirects: [
          {
            from: '/docs/next/sdks-and-tools/react/guides/protecting-routes/overview',
            to: '/sdks-and-tools/react/guides/protecting-routes',
          },
          {
            from: '/docs/next/sdks-and-tools/react/guides/protecting-routes/react-router',
            to: '/sdks-and-tools/react/guides/protecting-routes',
          },
          {
            from: '/docs/next/sdks-and-tools/react/guides/protecting-routes/tanstack-router',
            to: '/sdks-and-tools/react/guides/protecting-routes',
          },
          {
            from: '/docs/next/sdks-and-tools/react/guides/protecting-routes/custom',
            to: '/sdks-and-tools/react/guides/protecting-routes',
          },
          {
            from: '/docs/next/guides/organization-units',
            to: '/docs/next/guides/organization-units/manage-organization-units',
          },
          {
            from: '/docs/next/use-cases/ai-agents/personal-assistants',
            to: '/docs/next/use-cases/ai-agents/personal-assistants/overview',
          },
          {
            from: '/docs/next/use-cases/b2b/multi-tenant-saas',
            to: '/docs/next/use-cases/b2b/overview',
          },
          {
            from: '/docs/next/use-cases/b2b/quick-start',
            to: '/docs/next/getting-started/connect-your-b2b-application/react',
          },
          {
            from: '/docs/next/use-cases/b2b/sdk-components',
            to: '/docs/next/use-cases/b2b/overview',
          },
        ],

        // The lastVersion is served at the bare /docs/ root. Redirect its versioned
        // URL (/docs/choreo-iam-stsrelease-8.0-2026.12.x/) to the root path, so links written against the
        // version prefix keep working. GitHub Pages can't do server 301s, so these are
        // generated as static client-side redirect stubs. The current/"Next" docs
        // (/docs/next/) keep their own path.
        createRedirects(existingPath: string): string[] | undefined {
          const from: string[] = [];

          // The SDK docs moved from `sdks/` to `sdks-and-tools/` once agent
          // plugins and integration guides joined them, since most of what the
          // section covers is no longer an SDK. Both versions moved together so
          // the URL shape stays the same across them.
          if (existingPath.includes('/sdks-and-tools/')) {
            from.push(existingPath.replace('/sdks-and-tools/', '/sdks/'));
          }

          if (existingPath.startsWith('/docs/') && !existingPath.startsWith('/docs/next/')) {
            from.push(existingPath.replace('/docs/', '/docs/choreo-iam-stsrelease-8.0-2026.12.x/'));
            // Chain both moves, so a link written against the old path *and*
            // the version prefix still lands.
            if (existingPath.includes('/sdks-and-tools/')) {
              from.push(existingPath.replace('/docs/', '/docs/choreo-iam-stsrelease-8.0-2026.12.x/').replace('/sdks-and-tools/', '/sdks/'));
            }
          }

          return from.length > 0 ? from : undefined;
        },
      },
    ],
  ],

  presets: [
    [
      'classic',
      {
        docs: {
          path: 'content',
          sidebarPath: './sidebars.ts',
          // Edit URL for the "edit this page" feature.
          editUrl: productConfig.project.source.github.editUrls.content,
          // Versioning.
          lastVersion: 'stsrelease-8.0-2026.12.x',
          versions: {
            current: {
              label: 'Next',
              path: 'next',
              // The current docs are the future/upcoming version, not an archive.
              banner: 'unreleased',
              // No "Version: Next" pill at the top of every doc page.
              badge: false,
            },
            // Docusaurus caps version names at 32 characters, so the version is named
            // stsrelease-8.0-2026.12.x and labelled with its full release name.
            'stsrelease-8.0-2026.12.x': {
              label: 'choreo-iam-stsrelease-8.0-2026.12.x',
              // No `path` override, so as the lastVersion it is served at the bare doc
              // root (/docs) as the latest release. The current/"Next" docs stay at
              // /docs/next as a preview.
              banner: 'none',
              badge: false,
            },
          },
          rehypePlugins: docsRehypePlugins,
        },
        // Only the docs are hosted: no blog.
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  themeConfig: {
    colorMode: {
      respectPrefersColorScheme: true,
    },
    // Mermaid measures label widths with this font, so it must match the CSS
    // theme in custom.css, otherwise labels get clipped. `base` keeps Mermaid's
    // own styling minimal and lets custom.css drive the palette for both modes.
    mermaid: {
      theme: {light: 'base', dark: 'base'},
      options: {
        fontFamily: "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif",
        // More room between nodes and ranks so edge-label chips stop overlapping
        // on wide fan-outs. Defaults are 50/50.
        flowchart: {
          nodeSpacing: 50,
          rankSpacing: 46,
          padding: 18,
          // breathing room around subgraph titles so they don't hug the border
          subGraphTitleMargin: {top: 12, bottom: 14},
          // 'basis' (default) overshoots and looks loose; monotoneY gives clean,
          // non-overshooting curves for a top-down flow.
          curve: 'monotoneY',
        },
        sequence: {
          // Notes carry request/code detail, render them monospace. Use the generic
          // `monospace` keyword (NOT a web font or `ui-monospace`): Mermaid measures
          // note width with this exact string, and `monospace` resolves identically
          // for measurement and render, so the text can't overflow the box.
          noteFontFamily: 'monospace',
          noteFontSize: 12,
          noteAlign: 'left',
          // inner padding so the code text never touches the panel edge
          noteMargin: 16,
        },
      },
    },
    navbar: {
      // The logo is the icon-only mark, so the product name renders as text beside it.
      // i18n/en-US/docusaurus-theme-classic/navbar.json overrides this value; keep both in step.
      title: productConfig.project.name,
      logo: {
        href: '/',
        src: '/assets/images/logo-mini.svg',
        srcDark: '/assets/images/logo-mini-inverted.svg',
        alt: `${productConfig.project.name} Logo`,
        height: '40',
        width: '40',
      },
      items: [
        {
          type: 'docSidebar',
          sidebarId: 'docsSidebar',
          position: 'right',
          label: 'Docs',
          className: 'navbar__link--docs',
        },
        {
          type: 'doc',
          docId: 'apis',
          position: 'right',
          label: 'APIs',
        },
        {
          to: '/sdks-and-tools',
          position: 'right',
          label: 'SDKs & Tools',
        },
        ...(productConfig.documentation.versioning.enabled
          ? [
              {
                type: 'docsVersionDropdown',
                position: 'right' as const,
              },
            ]
          : []),
      ],
    },
    footer: {
      style: 'dark',
      links: [],
      copyright: `Copyright © ${new Date().getFullYear()} ${productConfig.project.name}.`,
    },
    prism: {
      theme: prismThemes.nightOwlLight,
      darkTheme: prismThemes.nightOwl,
    },
  } satisfies Preset.ThemeConfig,

  /* -------------------------------- Product Config ------------------------------- */
  customFields: {
    product: productConfig,
    // Build day (YYYY-MM-DD), used as the server-rendered "today" for splitting upcoming and past events.
    buildDate: new Date().toISOString().slice(0, 10),
  },
};

export default config;
