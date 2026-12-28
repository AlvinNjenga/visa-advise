import { join } from 'node:path';
import { pageSeo } from './seo.mjs';

const rootMarker = '<div id="root"></div>';

function escapeHtmlText(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function routeSegments(path) {
  if (path === '/') return [];
  if (!/^\/(?:[a-z0-9]+(?:-[a-z0-9]+)*\/)+$/.test(path)) {
    throw new Error(`Invalid static route: ${path}`);
  }
  return path.slice(1, -1).split('/');
}

export function createStaticDocuments({ template, pages, base, year, renderPage, site, indexable = false }) {
  if (!template.includes(rootMarker)) {
    throw new Error('The built Vite HTML is missing its root marker.');
  }

  const routes = new Set();
  const relativeBase = base === './' || base === '';
  const documents = pages.map(route => {
    const { path, page, title } = route;
    const segments = routeSegments(path);
    if (routes.has(path)) throw new Error(`Duplicate static route: ${path}`);
    routes.add(path);

    const basePath = relativeBase ? '../'.repeat(segments.length) || './' : base;
    const props = { page, basePath, year };
    const markup = renderPage(props);
    const serializedProps = JSON.stringify(props).replace(/</g, '\\u003c');
    const shell = relativeBase
      ? template.replace(/(\b(?:href|src)=["'])\.\//g, (_, attribute) => attribute + basePath)
      : template;
    const seo = site ? pageSeo(route, site, indexable) : null;
    const pageTitle = seo?.title ?? title;
    let titledShell = pageTitle === undefined ? shell : shell.replace(/<title>[\s\S]*?<\/title>/, () => `<title>${escapeHtmlText(pageTitle)}</title>`);
    if (seo) {
      const block = `<!--site-seo:start-->${seo.tags}<!--site-seo:end-->`;
      if (titledShell.includes('<!--site-seo:start-->')) {
        titledShell = titledShell.replace(/<!--site-seo:start-->[\s\S]*?<!--site-seo:end-->/, () => block);
      } else {
        titledShell = titledShell.replace(/<meta name="(?:robots|description)"[^>]*>\s*/g, '').replace('</head>', () => `${block}\n</head>`);
      }
    }
    const html = titledShell.replace(rootMarker, () => (
      `<div id="root">${markup}</div>\n<script id="site-page-data" type="application/json">${serializedProps}</script>`
    ));

    return { file: join(...segments, 'index.html'), html };
  });

  if (!routes.has('/')) throw new Error('The static site must include its home page.');
  return documents;
}
