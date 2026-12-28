import { PortableText, type PortableTextComponents } from '@portabletext/react';
import { ArrowLeft, ArrowRight, Plus, Minus } from 'lucide-react';
import { SiteHeader, SiteFooter, siteHref } from '../site-chrome';
import { listingPath, listingSections } from './listings';
import type { DetailPageData } from './details';
import type { EditorialImage } from './types';
import './detail.css';

const dateFormatter = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

function Image({ image, eager = false }: { image: EditorialImage; eager?: boolean }) {
  return <img src={image.src} srcSet={image.srcSet} alt={image.alt} width={image.width} height={image.height}
    sizes="(min-width: 900px) 760px, 100vw" loading={eager ? 'eager' : 'lazy'} decoding="async" />;
}

const portableComponents: PortableTextComponents = {
  types: { image: ({ value }) => <figure><Image image={value.image} /></figure> },
  marks: { link: ({ value, children }) => <a href={value?.href}>{children}</a> },
};

function DateLabel({ label, date }: { label: string; date: string }) {
  const parsed = new Date(date);
  if (!Number.isFinite(parsed.getTime())) return null;
  return <span>{label} <time dateTime={date}>{dateFormatter.format(parsed)}</time></span>;
}

export function DetailPage({ data, basePath, year }: { data: DetailPageData; basePath: string; year: number }) {
  const { article, related } = data;
  const section = listingSections[article.contentType];
  return <>
    <a className="skip" href="#main">Skip to content</a>
    <SiteHeader basePath={basePath} homePage={false} activeSection={article.contentType} />
    <main id="main" tabIndex={-1}>
      <article className="editorial-detail">
        <header className="detail-intro">
          <div className="shell detail-column">
            <nav aria-label="Breadcrumb" className="detail-breadcrumb"><a href={siteHref(basePath, section.path)}><ArrowLeft size={17} aria-hidden="true" /> {section.title}</a></nav>
            <div className="detail-topics">{article.categories.map(category => <a key={category.id} href={siteHref(basePath, listingPath(article.contentType, category.slug))}>{category.name}</a>)}</div>
            <h1>{article.title}</h1>
            <p className="detail-excerpt">{article.excerpt}</p>
            <div className="detail-meta"><span>By {article.author.name}</span><DateLabel label="Published" date={article.publishedAt} />{article.lastReviewed && <DateLabel label="Reviewed" date={article.lastReviewed} />}</div>
          </div>
        </header>
        <div className="shell detail-column detail-content">
          {article.featuredImage && <figure className="detail-lead-image"><Image image={article.featuredImage} eager /></figure>}
          <div className="detail-prose"><PortableText value={article.body} components={portableComponents} /></div>
          {article.faqs.length > 0 && <section className="detail-section" aria-labelledby="detail-faqs"><h2 id="detail-faqs">Frequently asked questions</h2>{article.faqs.map(faq => <details key={faq.id}><summary>{faq.question}<Plus className="closed-icon" size={18} aria-hidden="true" /><Minus className="open-icon" size={18} aria-hidden="true" /></summary><p>{faq.answer}</p></details>)}</section>}
          {article.sources.length > 0 && <section className="detail-section" aria-labelledby="detail-sources"><h2 id="detail-sources">Sources and further reading</h2><ul className="detail-sources">{article.sources.map(source => <li key={source.id}><a href={source.url}>{source.title}</a></li>)}</ul></section>}
          <section className="detail-author" aria-label="About the author">
            {article.author.photo && <Image image={article.author.photo} />}
            <div><h2>About the author</h2><p className="detail-author-name">{article.author.name}</p>{article.author.professionalTitle && <p>{article.author.professionalTitle}</p>}{article.author.bio && <p>{article.author.bio}</p>}</div>
          </section>
          <aside className="detail-cta"><h2>Need help with your UK visa application?</h2><p>Explore our personalised visa guidance and support.</p><a className="button" href={siteHref(basePath, '/#services')}>Explore visa services <ArrowRight size={17} aria-hidden="true" /></a></aside>
          {related.length > 0 && <section className="detail-section" aria-labelledby="detail-related"><h2 id="detail-related">Related reading</h2><ul className="detail-related">{related.map(item => <li key={item.id}><span>{listingSections[item.contentType].title}</span><a href={siteHref(basePath, item.path)}>{item.title}<ArrowRight size={17} aria-hidden="true" /></a></li>)}</ul></section>}
          <a className="inline-link" href={siteHref(basePath, section.path)}><ArrowLeft size={17} aria-hidden="true" /> Back to {section.title.toLowerCase()}</a>
        </div>
      </article>
    </main>
    <SiteFooter basePath={basePath} year={year} homePage={false} />
  </>;
}
