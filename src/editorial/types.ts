import type { PortableTextBlock } from '@portabletext/react';

export type ContentType = 'blog' | 'resource';

export interface EditorialImage {
  src: string;
  srcSet: string;
  alt: string;
  width: number;
  height: number;
}

export interface Author {
  id: string;
  name: string;
  slug: string;
  professionalTitle: string | null;
  bio: string | null;
  photo: EditorialImage | null;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
}

export type EditorialTextBlock = PortableTextBlock & { _type: 'block'; _key: string };

export interface EditorialImageBlock {
  _type: 'image';
  _key: string;
  image: EditorialImage;
}

export type ArticleBodyBlock = EditorialTextBlock | EditorialImageBlock;

export interface ArticleFaq {
  id: string;
  question: string;
  answer: string;
}

export interface ArticleSource {
  id: string;
  title: string;
  url: string;
}

export interface ArticleSeo {
  title: string;
  description: string;
  image: EditorialImage | null;
}

export interface ArticleSummary {
  id: string;
  contentType: ContentType;
  title: string;
  slug: string;
  path: string;
  excerpt: string;
  featuredImage: EditorialImage | null;
  author: Author;
  categories: Category[];
  publishedAt: string;
  lastReviewed: string | null;
  featured: boolean;
}

export interface Article extends ArticleSummary {
  body: ArticleBodyBlock[];
  faqs: ArticleFaq[];
  sources: ArticleSource[];
  seo: ArticleSeo;
}

export interface EditorialCollection {
  articles: Article[];
  categories: Category[];
}

export function articlePath(contentType: ContentType, slug: string): string {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 96) {
    throw new Error(`Invalid article slug: ${slug}`);
  }
  return `/${contentType === 'blog' ? 'blog' : 'resources'}/${slug}/`;
}

export function toArticleSummary(article: Article): ArticleSummary {
  const { body: _body, faqs: _faqs, sources: _sources, seo: _seo, ...summary } = article;
  return summary;
}
