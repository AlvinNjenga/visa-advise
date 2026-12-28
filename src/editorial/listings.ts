import { brand } from '../content';
import { toArticleSummary, type ArticleSummary, type ContentType, type EditorialCollection } from './types';

export const listingSections = {
  blog: {
    path: '/blog/',
    title: 'Blog',
    description: 'UK visa updates, explanations and practical advice for applicants in Kenya.',
    listTitle: 'Latest articles',
    emptyTitle: 'No articles published yet',
    singular: 'article',
    plural: 'articles',
  },
  resource: {
    path: '/resources/',
    title: 'Educational resources',
    description: 'Guides, checklists and educational resources to help you prepare for your UK visa application.',
    listTitle: 'All resources',
    emptyTitle: 'No resources published yet',
    singular: 'resource',
    plural: 'resources',
  },
} as const;

export const listingPageSize = 9;

export interface ListingFilter {
  id: string | null;
  label: string;
  slug: string | null;
  count: number;
  path: string;
}

export interface ListingPageData {
  kind: 'listing';
  contentType: ContentType;
  filters: ListingFilter[];
  activeCategory: string | null;
  featured: ArticleSummary | null;
  articles: ArticleSummary[];
  total: number;
  pageNumber: number;
  pageCount: number;
}

export interface ListingRoute {
  path: string;
  title: string;
  page: ListingPageData;
}

export function listingPath(contentType: ContentType, categorySlug: string | null = null, pageNumber = 1): string {
  const sectionPath = listingSections[contentType].path;
  const categoryPath = categorySlug ? `category/${categorySlug}/` : '';
  const paginationPath = pageNumber > 1 ? `page/${pageNumber}/` : '';
  return sectionPath + categoryPath + paginationPath;
}

function listingFilters(contentType: ContentType, articles: ArticleSummary[]): ListingFilter[] {
  const filters = new Map<string, ListingFilter>();
  for (const article of articles) {
    for (const category of new Map(article.categories.map(category => [category.id, category])).values()) {
      const existing = filters.get(category.id);
      if (existing) {
        existing.count += 1;
      } else {
        filters.set(category.id, {
          id: category.id, label: category.name, slug: category.slug,
          count: 1, path: listingPath(contentType, category.slug),
        });
      }
    }
  }

  return [
    { id: null, label: 'All topics', slug: null, count: articles.length, path: listingPath(contentType) },
    ...[...filters.values()].sort((first, second) => first.label.localeCompare(second.label)),
  ];
}

function pagesForFilter(contentType: ContentType, articles: ArticleSummary[], filters: ListingFilter[], filter: ListingFilter): ListingRoute[] {
  const matching = filter.id === null ? articles : articles.filter(article => article.categories.some(category => category.id === filter.id));
  const featured = matching.find(article => article.featured) ?? null;
  const remaining = featured ? matching.filter(article => article.id !== featured.id) : matching;
  const pageCount = Math.max(1, Math.ceil(remaining.length / listingPageSize));

  return Array.from({ length: pageCount }, (_, index) => {
    const pageNumber = index + 1;
    const title = [
      listingSections[contentType].title,
      filter.id !== null ? filter.label : null,
      pageNumber > 1 ? `Page ${pageNumber}` : null,
      brand,
    ].filter(Boolean).join(' | ');

    return {
      path: listingPath(contentType, filter.slug, pageNumber),
      title,
      page: {
        kind: 'listing',
        contentType,
        filters,
        activeCategory: filter.slug,
        featured: pageNumber === 1 ? featured : null,
        articles: remaining.slice(index * listingPageSize, pageNumber * listingPageSize),
        total: matching.length,
        pageNumber,
        pageCount,
      },
    };
  });
}

export function createListingPages(collection: EditorialCollection): ListingRoute[] {
  const articles = collection.articles.map(toArticleSummary);
  const contentTypes: ContentType[] = ['blog', 'resource'];

  return contentTypes.flatMap(contentType => {
    const sectionArticles = articles.filter(article => article.contentType === contentType);
    const filters = listingFilters(contentType, sectionArticles);
    return filters.flatMap(filter => pagesForFilter(contentType, sectionArticles, filters, filter));
  });
}
