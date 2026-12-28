import assert from 'node:assert/strict';
import { createServer } from 'vite';

const server = await createServer({
  cacheDir: 'node_modules/.vite-editorial-check',
  optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true, hmr: false, watch: null },
  appType: 'custom',
});

try {
  const { loadEditorialCollection, toEditorialCollection } = await server.ssrLoadModule('/src/sanity/editorial.ts');
  const { toArticleSummary } = await server.ssrLoadModule('/src/editorial/types.ts');
  const { articleBatchSize, editorialArticlesQuery, editorialCategoriesQuery } = await server.ssrLoadModule('/src/sanity/queries.ts');
  const { sanityClient } = await server.ssrLoadModule('/src/sanity/client.ts');

  const category = { _id: 'category-1', name: 'Visa guidance', slug: 'visa-guidance', description: null };
  const author = { _id: 'author-1', name: 'Fixture Author', slug: 'fixture-author', professionalTitle: null, bio: null, photo: null };
  const image = {
    alt: 'Fictional editorial image',
    asset: { _ref: 'image-0123456789abcdef0123456789abcdef01234567-1600x900-jpg' },
    crop: { left: 0.1, right: 0.1, top: 0, bottom: 0 },
    hotspot: { x: 0.5, y: 0.5, width: 0.8, height: 0.8 },
    dimensions: { width: 1600, height: 900 },
  };
  const fixture = {
    _id: 'article-000', title: 'Fixture article', slug: 'fixture-article', contentType: 'blog',
    excerpt: 'Fixture summary', publishedAt: '2026-01-02T12:00:00Z', lastReviewed: '2026-01-01',
    featured: true, featuredImage: image, author, categories: [category],
    body: [
      {
        _type: 'block', _key: 'intro', style: 'h2',
        children: [{ _type: 'span', _key: 'text', text: 'Example text', marks: ['strong', 'valid', 'invalid'] }],
        markDefs: [
          { _type: 'link', _key: 'valid', href: 'https://example.org/guidance' },
          { _type: 'link', _key: 'invalid', href: 'javascript:alert(1)' },
        ],
      },
      { _type: 'editorialImage', _key: 'image', ...image },
    ],
    faqs: [{ _key: 'faq', question: 'Fixture question?', answer: 'Fixture answer.' }],
    sources: [
      { _key: 'source', title: 'Fixture source', url: 'https://example.org/source' },
      { _key: 'invalid-source', title: 'Invalid source', url: 'javascript:alert(1)' },
    ],
    seo: null,
  };

  const collection = toEditorialCollection([fixture], [category]);
  const article = collection.articles[0];
  assert.equal(article.path, '/blog/fixture-article/');
  assert.equal(article.author.id, author._id);
  assert.equal(article.categories[0].id, category._id);
  assert.equal(article.lastReviewed, '2026-01-01');
  assert.equal(article.seo.title, fixture.title);
  assert.equal(article.seo.description, fixture.excerpt);
  assert.equal(article.seo.image.src, article.featuredImage.src);
  assert.equal(article.featuredImage.width, 1280);
  assert.equal(article.featuredImage.height, 900);
  assert.match(article.featuredImage.srcSet, /320w.*640w.*960w.*1280w/);
  assert.equal(new URL(article.featuredImage.src).hostname, 'cdn.sanity.io');
  assert.deepEqual(article.body[0].children[0].marks, ['strong', 'valid']);
  assert.equal(article.body[1]._type, 'image');
  assert.equal(article.body[1].image.alt, image.alt);
  assert.equal(article.faqs.length, 1);
  assert.equal(article.sources.length, 1);
  assert.equal('body' in toArticleSummary(article), false);
  assert.equal('seo' in toArticleSummary(article), false);
  assert.doesNotMatch(JSON.stringify(article), /"_ref"|javascript:/);

  const resource = { ...fixture, _id: 'resource-1', slug: 'fixture-resource', contentType: 'resource', featuredImage: null, seo: { metaTitle: 'Resource title', metaDescription: 'Resource description', socialImage: null } };
  const mappedResource = toEditorialCollection([resource], [category]).articles[0];
  assert.equal(mappedResource.path, '/resources/fixture-resource/');
  assert.equal(mappedResource.seo.title, 'Resource title');
  assert.equal(mappedResource.seo.image, null);
  assert.deepEqual(toEditorialCollection([], []), { articles: [], categories: [] });
  assert.throws(() => toEditorialCollection([{ ...fixture, slug: '../unsafe' }], [category]), /Invalid article slug/);
  assert.throws(() => toEditorialCollection([{ ...fixture, author: null }], [category]), /missing a published author/);
  assert.throws(() => toEditorialCollection([fixture, { ...fixture, _id: 'duplicate' }], [category]), /duplicate URL paths/);

  const records = Array.from({ length: articleBatchSize + 1 }, (_, index) => {
    const suffix = String(index).padStart(3, '0');
    return { ...fixture, _id: `article-${suffix}`, slug: `fixture-${suffix}` };
  });
  const cursors = [];
  const mockClient = {
    async fetch(query, params) {
      if (query === editorialCategoriesQuery) return [category];
      assert.equal(query, editorialArticlesQuery);
      cursors.push(params.after);
      return records.filter(record => record._id > params.after).slice(0, articleBatchSize);
    },
  };
  const paged = await loadEditorialCollection(mockClient);
  assert.equal(paged.articles.length, articleBatchSize + 1);
  assert.deepEqual(cursors, ['', records[articleBatchSize - 1]._id]);
  await assert.rejects(loadEditorialCollection({ async fetch() { throw new Error('Fixture API failure'); } }), /Fixture API failure/);
  console.log('Editorial fixture checks passed: mappings, SEO fallbacks, safe links, images, routes and batch pagination.');

  const config = sanityClient.config();
  assert.equal(config.perspective, 'published');
  assert.equal(config.useCdn, true);
  assert.equal(config.withCredentials, false);
  assert.equal(config.token, undefined);
  const live = await loadEditorialCollection();
  console.log(`Published editorial content verified: ${live.articles.length} articles/resources, ${live.categories.length} categories in ${config.projectId}/${config.dataset}.`);
} catch (error) {
  console.error('Editorial check failed:', error.message);
  process.exitCode = 1;
} finally {
  await server.close();
}
