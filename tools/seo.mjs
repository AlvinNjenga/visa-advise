const brand = 'Visa Advise Me';
const homeTitle = `${brand} | UK Visa Guidance`;
const homeDescription = 'Based in Nairobi, Visa Advise Me helps people in Kenya prepare UK visitor, spouse and partner, and student visa applications.';
const defaultSite = 'https://visaadviseme.co.uk/';

export function siteUrl(value = defaultSite) {
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) {
    throw new Error('SITE_URL must be an absolute HTTPS website URL without credentials, query or fragment.');
  }
  if (!url.pathname.endsWith('/')) url.pathname += '/';
  return url.href;
}

export function canonicalUrl(site, path) {
  return new URL(path.replace(/^\//, ''), site).href;
}

function escapeAttribute(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}

function meta(attribute, name, content) {
  return `<meta ${attribute}="${name}" content="${escapeAttribute(content)}" />`;
}

function imageUrl(site, source) {
  if (!source) return canonicalUrl(site, '/westminster.jpg');
  const url = new URL(source.replace(/^\//, ''), site);
  if (url.protocol !== 'https:') throw new Error('SEO images must use HTTPS URLs.');
  return url.href;
}

function breadcrumb(site, ...trail) {
  const items = [{ name: 'Home', path: '/' }, ...trail];
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map(({ name, path }, index) => ({ '@type': 'ListItem', position: index + 1, name, item: canonicalUrl(site, path) })),
  };
}

export function pageSeo(route, site, indexable = false) {
  const { page, path } = route;
  const canonical = canonicalUrl(site, path);
  const organization = { '@type': 'Organization', '@id': `${site}#organization`, name: brand, url: site, logo: canonicalUrl(site, '/emblem.jpg') };
  const graph = [organization];
  let title = route.title ?? homeTitle;
  let description = homeDescription;
  let image = imageUrl(site);
  let imageAlt = 'Westminster, London';
  let type = 'website';
  if (page.kind === 'home') {
    graph.push({ '@type': 'WebSite', name: brand, url: site, publisher: { '@id': organization['@id'] } });
  } else if (page.kind === 'visa') {
    description = route.description;
    image = imageUrl(site, route.image.src);
    imageAlt = route.image.alt;
    graph.push(
      { '@type': 'WebPage', name: title, description, url: canonical, publisher: { '@id': organization['@id'] } },
      breadcrumb(site, { name: 'Resources', path: '/resources/' }, { name: route.name, path }),
    );
  } else if (page.kind === 'listing' || page.kind === 'detail') {
    const contentType = page.kind === 'detail' ? page.article.contentType : page.contentType;
    const section = contentType === 'blog' ? 'Blog' : 'Educational resources';
    const sectionPath = contentType === 'blog' ? '/blog/' : '/resources/';
    const sectionCrumb = { name: section, path: sectionPath };
    if (page.kind === 'listing') {
      const topic = page.filters.find(filter => filter.slug === page.activeCategory && filter.slug !== null);
      description = contentType === 'blog' ? 'UK visa updates, explanations and practical advice for applicants in Kenya.' : 'Guides, checklists and educational resources to help you prepare for your UK visa application.';
      if (topic) description = `${topic.label} — ${description}`;
      if (page.pageNumber > 1) description += ` Page ${page.pageNumber}.`;
      graph.push({ '@type': 'CollectionPage', name: title, description, url: canonical });
      const listingName = [topic?.label, page.pageNumber > 1 ? `Page ${page.pageNumber}` : null].filter(Boolean).join(' – ') || section;
      graph.push(path === sectionPath ? breadcrumb(site, sectionCrumb) : breadcrumb(site, sectionCrumb, { name: listingName, path }));
    } else {
      const article = page.article;
      description = article.seo.description;
      image = imageUrl(site, article.seo.image?.src);
      imageAlt = article.seo.image?.alt ?? imageAlt;
      type = 'article';
      const structuredArticle = {
        '@type': contentType === 'blog' ? 'BlogPosting' : 'Article',
        '@id': `${canonical}#article`, mainEntityOfPage: canonical, headline: article.title, description,
        datePublished: article.publishedAt, author: { '@type': 'Person', name: article.author.name, ...(article.author.professionalTitle ? { jobTitle: article.author.professionalTitle } : {}) },
        publisher: { '@id': organization['@id'] }, articleSection: article.categories.map(category => category.name),
        ...(article.featuredImage ? { image: imageUrl(site, article.featuredImage.src) } : {}),
        ...(article.sources.length ? { citation: article.sources.map(source => source.url) } : {}),
      };
      graph.push(structuredArticle, breadcrumb(site, sectionCrumb, { name: article.title, path }));
      if (article.faqs.length) graph.push({ '@type': 'FAQPage', '@id': `${canonical}#detail-faqs`, mainEntity: article.faqs.map(faq => ({ '@type': 'Question', name: faq.question, acceptedAnswer: { '@type': 'Answer', text: faq.answer } })) });
    }
  }
  const tags = [
    meta('name', 'description', description),
    meta('name', 'robots', indexable ? 'index, follow' : 'noindex'),
    `<link rel="canonical" href="${escapeAttribute(canonical)}" />`,
    meta('property', 'og:type', type), meta('property', 'og:site_name', brand),
    meta('property', 'og:title', title), meta('property', 'og:description', description), meta('property', 'og:url', canonical),
    meta('property', 'og:image', image), meta('property', 'og:image:alt', imageAlt), meta('property', 'og:locale', 'en_GB'),
    meta('name', 'twitter:card', 'summary_large_image'), meta('name', 'twitter:title', title), meta('name', 'twitter:description', description), meta('name', 'twitter:image', image), meta('name', 'twitter:image:alt', imageAlt),
    `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`,
  ];
  return { title, tags: tags.join('\n') };
}

export function seoFiles(pages, site, indexable) {
  const urls = pages.map(page => `  <url><loc>${escapeAttribute(canonicalUrl(site, page.path))}</loc></url>`);
  return {
    'sitemap.xml': `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
    'robots.txt': `User-agent: *\nAllow: /\n${indexable ? `Sitemap: ${canonicalUrl(site, '/sitemap.xml')}\n` : ''}`,
  };
}
