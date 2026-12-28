import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile, cp } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { createServer } from 'vite';
import { createStaticDocuments } from './static-site.mjs';
import { siteUrl, seoFiles } from './seo.mjs';

const server = await createServer({
  cacheDir: 'node_modules/.vite-listing-check',
  optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true, hmr: false, watch: null },
  appType: 'custom',
});

try {
  const { createListingPages, listingPageSize } = await server.ssrLoadModule('/src/editorial/listings.ts');
  const { createDetailPages } = await server.ssrLoadModule('/src/editorial/details.ts');
  const { renderPage } = await server.ssrLoadModule('/src/entry-server.tsx');
  const { homePage } = await server.ssrLoadModule('/src/site-page.tsx');
  const visitor = { id: 'visitor', name: 'Visitor visas', slug: 'visitor-visas', description: null };
  const student = { id: 'student', name: 'Student visas', slug: 'student-visas', description: null };
  const author = { id: 'author', name: 'Fixture Author', slug: 'fixture-author', professionalTitle: null, bio: null, photo: null };
  const photo = { src: '/visa-visitor.jpg', srcSet: '/visa-visitor.jpg 1280w', alt: 'Local preview photograph', width: 1280, height: 900 };

  function textBlock(key, style, text, listItem) {
    return {
      _type: 'block', _key: key, style, listItem, level: listItem ? 1 : undefined,
      children: [{ _type: 'span', _key: `${key}-span`, text, marks: key === 'intro' ? ['strong', 'example-link'] : [] }],
      markDefs: key === 'intro' ? [{ _key: 'example-link', _type: 'link', href: 'https://example.com/' }] : [],
    };
  }

  function fixture(index, contentType, categories, featured = false) {
    const slug = `fixture-${index}`;
    const title = index === 0 ? 'Preparing for your UK visa application' : `Sample ${contentType === 'blog' ? 'article' : 'guide'} ${index + 1}`;
    const excerpt = 'Fictional preview content for verifying the editorial layout with a populated listing.';
    return {
      id: slug, contentType, title, slug, path: `/${contentType === 'blog' ? 'blog' : 'resources'}/${slug}/`,
      excerpt, featuredImage: index % 3 === 1 ? null : photo, author: index === 20 ? { ...author, professionalTitle: "Fixture role", bio: "Fictional author biography for testing.", photo } : author, categories,
      publishedAt: '2026-01-02T12:00:00.000Z', lastReviewed: '2026-01-01', featured,
      body: [
        textBlock("intro", "normal", "This fictional example tests article rendering, including emphasis and links."),
        textBlock("heading", "h2", "Preparing your documents"),
        textBlock("bullet", "normal", "Example checklist item", "bullet"),
        textBlock("number", "normal", "Example numbered step", "number"),
        textBlock("quote", "blockquote", "Example quotation"),
        { _type: 'image', _key: 'image', image: photo },
      ],
      faqs: index % 3 === 1 ? [] : [{ id: "faq", question: "What is this example?", answer: "Fictional testing content only." }],
      sources: index % 3 === 1 ? [] : [{ id: "source", title: "Example source", url: "https://example.com/" }],
      seo: index === 20 ? { title: "Resource SEO title", description: 'SEO preview & "quotes"', image: photo } : { title, description: excerpt, image: photo },
    };
  }

  const empty = createListingPages({ articles: [], categories: [] });
  assert.deepEqual(empty.map(route => route.path), ['/blog/', '/resources/']);
  assert.match(renderPage({ page: empty[0].page, basePath: '../', year: 2026 }), /No articles published yet/);
  assert.match(renderPage({ page: empty[1].page, basePath: '../', year: 2026 }), /No resources published yet/);

  const blogArticles = Array.from({ length: listingPageSize + 3 }, (_, index) => fixture(index, 'blog', index % 2 ? [student] : [visitor], index === 0));
  const resources = [fixture(20, 'resource', [student], true), fixture(21, 'resource', [student])];
  const routes = createListingPages({ articles: [...blogArticles, ...resources], categories: [visitor, student] });
  const find = path => {
    const route = routes.find(candidate => candidate.path === path);
    assert.ok(route, `Missing route ${path}`);
    return route;
  };
  const blog = find('/blog/');
  const second = find('/blog/page/2/');
  const resource = find('/resources/');
  const filtered = find('/blog/category/visitor-visas/');
  assert.equal(blog.page.featured.id, blogArticles[0].id);
  assert.equal(blog.page.articles.length, listingPageSize);
  assert.ok(!blog.page.articles.some(article => article.id === blog.page.featured.id));
  assert.equal(second.page.featured, null);
  assert.equal(second.page.articles.length, 2);
  assert.equal(blog.page.total, blogArticles.length);
  assert.equal(resource.page.total, 2);
  assert.equal(filtered.page.activeCategory, 'visitor-visas');
  assert.ok(filtered.page.articles.every(article => article.categories.some(category => category.id === visitor.id)));
  assert.equal(resource.page.filters.length, 2);
  assert.ok(!('body' in blog.page.articles[0]));

  const testTemplate = '<html><head><title>Homepage</title><link href="./assets/site.css"></head><body><div id="root"></div></body></html>';
  const detailRoutes = createDetailPages({ articles: [...blogArticles, ...resources], categories: [visitor, student] });
  const fixtureRoutes = [{ path: '/', page: homePage }, ...routes, ...detailRoutes];
  const documents = createStaticDocuments({ template: testTemplate, pages: fixtureRoutes, base: './', year: 2026, renderPage, site: siteUrl() });
  const blogDocument = documents.find(document => document.file === join('blog', 'index.html'));
  const secondDocument = documents.find(document => document.file === join('blog', 'page', '2', 'index.html'));
  const filterDocument = documents.find(document => document.file === join('blog', 'category', 'visitor-visas', 'index.html'));
  assert.match(blogDocument.html, /<title>Blog \| Visa Advise Me<\/title>/);
  assert.match(blogDocument.html, /href="\.\.\/blog\/fixture-0\/"/);
  assert.match(blogDocument.html, /href="\.\.\/blog\/page\/2\/"/);
  assert.match(blogDocument.html, /href="\.\.\/resources\/"/);
  assert.match(secondDocument.html, /href="\.\.\/\.\.\/\.\.\/blog\/"/);
  assert.match(filterDocument.html, /aria-current="page">Visitor visas/);
  assert.match(filterDocument.html, /href="\.\.\/\.\.\/\.\.\/assets\/site\.css"/);
  assert.equal(detailRoutes.length, 14);
  const detail = documents.find(document => document.file === join("blog", "fixture-0", "index.html"));
  const noImage = documents.find(document => document.file === join("blog", "fixture-1", "index.html"));
  const guide = documents.find(document => document.file === join("resources", "fixture-20", "index.html"));
  assert.match(detail.html, /<h2>Preparing your documents<\/h2>/);
  assert.match(detail.html, /<ul><li>Example checklist item/);
  assert.match(detail.html, /<ol><li>Example numbered step/);
  assert.match(detail.html, /<blockquote>Example quotation/);
  assert.match(detail.html, /<details>/);
  assert.match(detail.html, /Sources and further reading/);
  assert.match(detail.html, /<strong>/);
  assert.match(detail.html, /href="https:\/\/example.com\/"/);
  assert.match(detail.html, /Related reading/);
  assert.match(guide.html, /Reviewed/);
  assert.doesNotMatch(noImage.html, /class="detail-lead-image"/);
  assert.doesNotMatch(noImage.html, /<details>/);
  assert.match(blogDocument.html, /rel="canonical" href="https:\/\/visaadviseme.co.uk\/blog\/"/);
  assert.match(secondDocument.html, /rel="canonical" href="https:\/\/visaadviseme.co.uk\/blog\/page\/2\/"/);
  assert.match(filterDocument.html, /name="description" content="Visitor visas/);
  assert.match(detail.html, /property="og:type" content="article"/);
  assert.match(detail.html, /name="robots" content="noindex"/);
  const graph = JSON.parse(detail.html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])['@graph'];
  assert.ok(graph.some(node => node['@type'] === 'BlogPosting' && node.headline === blogArticles[0].title));
  assert.ok(graph.some(node => node['@type'] === 'BreadcrumbList'));
  assert.ok(graph.some(node => node['@type'] === 'FAQPage'));
  assert.match(guide.html, /"@type":"Article"/);
  assert.match(guide.html, /<title>Resource SEO title \| Visa Advise Me<\/title>/);
  assert.match(guide.html, /name="description" content="SEO preview &amp; &quot;quotes&quot;"/);
  assert.match(guide.html, /property="og:image" content="https:\/\/visaadviseme.co.uk\/visa-visitor.jpg"/);
  assert.doesNotMatch(seoFiles(fixtureRoutes, siteUrl(), false)['robots.txt'], /Sitemap:/);
  const seo = seoFiles(fixtureRoutes, siteUrl(), true);
  assert.equal((seo['sitemap.xml'].match(/<loc>/g) ?? []).length, fixtureRoutes.length);
  assert.match(seo['sitemap.xml'], /https:\/\/visaadviseme.co.uk\/resources\/fixture-20\//);
  assert.match(seo['robots.txt'], /Sitemap: https:\/\/visaadviseme.co.uk\/sitemap.xml/);
  console.log('SEO checks passed: canonical URLs, metadata, structured data and sitemap coverage.');
  console.log('Detail checks passed: article and resource routes, rich text, optional fields, sources, FAQs and related links.');
  console.log('Listing checks passed: empty states, section separation, featured content, category filters, pagination and static links.');

  if (process.argv.includes('--preview')) {
    const outputDir = resolve('node_modules/.listing-preview');
    const builtHome = await readFile('dist/index.html', 'utf8');
    const template = builtHome.replace(/<div id="root">[\s\S]*?<\/div>\s*<script id="site-page-data" type="application\/json">[\s\S]*?<\/script>/, '<div id="root"></div>');
    const generated = createStaticDocuments({ template, pages: fixtureRoutes, base: './', year: 2026, renderPage, site: siteUrl() });
    await mkdir(outputDir, { recursive: true });
    await cp('dist/assets', join(outputDir, 'assets'), { recursive: true });
    await cp('public', outputDir, { recursive: true });
    for (const [file, content] of Object.entries(seoFiles(fixtureRoutes, siteUrl(), false))) await writeFile(join(outputDir, file), content, 'utf8');
    for (const document of generated) {
      const destination = join(outputDir, document.file);
      await mkdir(dirname(destination), { recursive: true });
      await writeFile(destination, document.html, 'utf8');
    }
    console.log('Local fixture preview prepared in node_modules/.listing-preview/ (excluded from deployment).');
  }
} catch (error) {
  console.error('Listing check failed:', error.message);
  process.exitCode = 1;
} finally {
  await server.close();
}
