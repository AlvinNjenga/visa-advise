import assert from 'node:assert/strict';
import { join } from 'node:path';
import { test } from 'node:test';
import { createStaticDocuments } from './static-site.mjs';

const template = '<html><head><link rel="stylesheet" href="./assets/site.css"></head><body><div id="root"></div><script src="./assets/site.js"></script></body></html>';
const home = { path: '/', page: { kind: 'home' } };
const nested = { path: '/blog/example/', page: { kind: 'article', title: '</script><script>unsafe</script>' } };

function generate(pages, base = './', htmlTemplate = template) {
  return createStaticDocuments({
    template: htmlTemplate,
    pages,
    base,
    year: 2026,
    renderPage: ({ basePath }) => `<main><img src="${basePath}emblem.jpg"></main>`,
  });
}

test('relative builds render the root and nested paths with correct assets and safe page data', () => {
  const [root, detail] = generate([home, nested]);
  assert.equal(root.file, 'index.html');
  assert.match(root.html, /src="\.\/assets\/site\.js"/);
  assert.equal(detail.file, join('blog', 'example', 'index.html'));
  assert.match(detail.html, /href="\.\.\/\.\.\/assets\/site\.css"/);
  assert.match(detail.html, /src="\.\.\/\.\.\/assets\/site\.js"/);
  assert.match(detail.html, /src="\.\.\/\.\.\/emblem\.jpg"/);
  assert.doesNotMatch(detail.html, /<script>unsafe<\/script>/);
  const data = JSON.parse(detail.html.match(/id="site-page-data" type="application\/json">(.*?)<\/script>/s)[1]);
  assert.deepEqual(data, { page: nested.page, basePath: '../../', year: 2026 });
});

test('absolute deployment bases are retained at every page depth', () => {
  const absoluteTemplate = template.replaceAll('./assets/', '/visa-advise/assets/');
  const [, detail] = generate([home, nested], '/visa-advise/', absoluteTemplate);
  assert.match(detail.html, /href="\/visa-advise\/assets\/site\.css"/);
  assert.match(detail.html, /src="\/visa-advise\/emblem\.jpg"/);
});

test('invalid, duplicate and missing-home routes fail the generation step', () => {
  assert.throws(() => generate([home, { ...nested, path: '/blog/../' }]), /Invalid static route/);
  assert.throws(() => generate([home, home]), /Duplicate static route/);
  assert.throws(() => generate([nested]), /must include its home page/);
});

test('SEO markup is escaped, unique and preserves the preview indexing setting', () => {
  const htmlTemplate = '<html><head><title>Preview</title><meta name="robots" content="noindex" /><meta name="description" content="Old description" /></head><body><div id="root"></div></body></html>';
  const route = { ...home, title: 'Example <title> & more' };
  const options = { pages: [route], base: './', year: 2026, site: 'https://example.com/project/', renderPage: () => '<main>Home</main>' };
  const [preview] = createStaticDocuments({ ...options, template: htmlTemplate });
  assert.match(preview.html, /<title>Example &lt;title&gt; &amp; more<\/title>/);
  assert.equal((preview.html.match(/name="robots"/g) ?? []).length, 1);
  assert.match(preview.html, /name="robots" content="noindex"/);
  assert.match(preview.html, /rel="canonical" href="https:\/\/example.com\/project\/"/);
  const reusedTemplate = preview.html.replace(/<div id="root">[\s\S]*?<\/div>\s*<script id="site-page-data" type="application\/json">[\s\S]*?<\/script>/, '<div id="root"></div>');
  const [release] = createStaticDocuments({ ...options, template: reusedTemplate, indexable: true });
  assert.equal((release.html.match(/name="description"/g) ?? []).length, 1);
  assert.equal((release.html.match(/rel="canonical"/g) ?? []).length, 1);
  assert.equal((release.html.match(/type="application\/ld\+json"/g) ?? []).length, 1);
  assert.match(release.html, /name="robots" content="index, follow"/);
  assert.doesNotMatch(release.html, /name="robots" content="noindex"/);
});
