import { ArrowLeft, ArrowRight } from 'lucide-react';
import { SiteFooter, SiteHeader, siteHref } from '../site-chrome';
import { listingPath, listingSections, type ListingPageData } from './listings';
import type { ArticleSummary } from './types';
import { createVisaPages } from '../visas/routes';
import './listing.css';

const dateFormatter = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

function ArticleCard({ article, basePath, featured = false }: { article: ArticleSummary; basePath: string; featured?: boolean }) {
  const image = article.featuredImage;
  const section = listingSections[article.contentType];
  const date = article.contentType === 'resource' && article.lastReviewed ? article.lastReviewed : article.publishedAt;
  const reviewDate = article.contentType === 'resource' && article.lastReviewed;
  return <article className={`editorial-card${featured ? ' editorial-featured-card' : ''}`}>
    {image && <div className="editorial-card-image">
      <img src={image.src} srcSet={image.srcSet} alt={image.alt} width={image.width} height={image.height}
        sizes={featured ? '(min-width: 900px) 48vw, 100vw' : '(min-width: 1100px) 29vw, (min-width: 680px) 46vw, 100vw'}
        loading={featured ? 'eager' : 'lazy'} decoding="async" />
    </div>}
    <div className="editorial-card-copy">
      <p className="editorial-card-categories">{article.categories.map(category => category.name).join(' / ')}</p>
      <h3><a href={siteHref(basePath, article.path)}>{article.title}</a></h3>
      <p className="editorial-card-excerpt">{article.excerpt}</p>
      <p className="editorial-card-meta"><span>{article.author.name}</span><span>{reviewDate ? 'Reviewed ' : ''}<time dateTime={date}>{dateFormatter.format(new Date(date))}</time></span></p>
      <a className="inline-link editorial-card-action" href={siteHref(basePath, article.path)} aria-label={`Read ${article.title}`}>Read {section.singular} <ArrowRight size={17} aria-hidden="true" /></a>
    </div>
  </article>;
}

function Pagination({ data, basePath }: { data: ListingPageData; basePath: string }) {
  if (data.pageCount <= 1) return null;
  const pageUrl = (number: number) => siteHref(basePath, listingPath(data.contentType, data.activeCategory, number));

  return <nav className="editorial-pagination" aria-label="Content pages">
    {data.pageNumber > 1 ? <a className="editorial-pagination-link" href={pageUrl(data.pageNumber - 1)} rel="prev"><ArrowLeft size={17} aria-hidden="true" /> Previous</a> : <span />}
    <span aria-current="page">Page {data.pageNumber} of {data.pageCount}</span>
    {data.pageNumber < data.pageCount ? <a className="editorial-pagination-link" href={pageUrl(data.pageNumber + 1)} rel="next">Next <ArrowRight size={17} aria-hidden="true" /></a> : <span />}
  </nav>;
}

export function ListingPage({ data, basePath, year }: { data: ListingPageData; basePath: string; year: number }) {
  const section = listingSections[data.contentType];
  const selectedFilter = data.filters.find(filter => filter.slug === data.activeCategory);
  const listingTitle = data.activeCategory ? selectedFilter?.label ?? section.listTitle : section.listTitle;

  return <>
    <a className="skip" href="#main">Skip to content</a>
    <SiteHeader basePath={basePath} homePage={false} activeSection={data.contentType} />
    <main id="main" tabIndex={-1}>
      <section className="editorial-intro">
        <div className="shell editorial-intro-inner">
          <nav className="editorial-section-nav" aria-label="Editorial sections">
            <a href={siteHref(basePath, listingSections.blog.path)} aria-current={data.contentType === 'blog' ? 'page' : undefined}>Blog</a>
            <a href={siteHref(basePath, listingSections.resource.path)} aria-current={data.contentType === 'resource' ? 'page' : undefined}>Resources</a>
          </nav>
          <h1>{section.title}</h1>
          <p>{section.description}</p>
        </div>
      </section>
      <section className="shell editorial-listing" aria-label={section.title}>
        {data.contentType === 'resource' && !data.activeCategory && data.pageNumber === 1 && (
          <section className="editorial-visa-guides" aria-labelledby="editorial-visa-guides-heading">
            <h2 id="editorial-visa-guides-heading" className="editorial-section-heading">UK visa route guides</h2>
            <ul>{createVisaPages().map(({ path, name }) => <li key={path}>
              <a className="inline-link" href={siteHref(basePath, path)}>{name} <ArrowRight size={16} aria-hidden="true" /></a>
            </li>)}</ul>
          </section>
        )}
        {data.filters.length > 1 && <nav className="editorial-filters" aria-label="Filter by topic">
          {data.filters.map(filter => <a key={filter.id ?? 'all'} href={siteHref(basePath, filter.path)} aria-current={filter.slug === data.activeCategory ? 'page' : undefined}>
            {filter.label} <span>{filter.count}</span>
          </a>)}
        </nav>}
        {data.total === 0 ? <div className="editorial-empty">
          <h2>{section.emptyTitle}</h2>
          <p>New guidance will appear here as it is published. In the meantime, explore our visa services.</p>
          <a className="button" href={siteHref(basePath, '/#services')}>Explore visa services <ArrowRight size={17} aria-hidden="true" /></a>
        </div> : <>
          {data.featured && <section className="editorial-featured" aria-labelledby="editorial-featured-heading">
            <h2 id="editorial-featured-heading" className="editorial-section-heading">Featured {section.singular}</h2>
            <ArticleCard article={data.featured} basePath={basePath} featured />
          </section>}
          {data.articles.length > 0 && <section className="editorial-grid-section" aria-labelledby="editorial-list-heading">
            <div className="editorial-list-heading">
              <h2 id="editorial-list-heading" className="editorial-section-heading">{listingTitle}</h2>
              <p>{data.total} {data.total === 1 ? section.singular : section.plural}</p>
            </div>
            <div className="editorial-card-grid">
              {data.articles.map(article => <ArticleCard key={article.id} article={article} basePath={basePath} />)}
            </div>
          </section>}
          <Pagination data={data} basePath={basePath} />
        </>}
      </section>
    </main>
    <SiteFooter basePath={basePath} year={year} homePage={false} />
  </>;
}
