import type { SanityClient } from '@sanity/client';
import { articlePath, type Article, type ArticleBodyBlock, type Author, type Category, type EditorialCollection } from '../editorial/types';
import { sanityClient } from './client';
import type { EditorialArticlesQueryResult, EditorialCategoriesQueryResult } from './generated';
import { toEditorialImage } from './images';
import { articleBatchSize, editorialArticlesQuery, editorialCategoriesQuery } from './queries';

type ProjectedArticle = EditorialArticlesQueryResult[number];
type ProjectedAuthor = NonNullable<ProjectedArticle['author']>;
type ProjectedCategory = EditorialCategoriesQueryResult[number];
type ProjectedBodyBlock = NonNullable<ProjectedArticle['body']>[number];

function requiredText(value: string | null, field: string, id: string): string {
  const text = value?.trim();
  if (!text) throw new Error(`Published content ${id} is missing ${field}.`);
  return text;
}

function optionalText(value: string | null | undefined): string | null {
  return value?.trim() || null;
}

function publicUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value.trim());
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null;
  } catch {
    return null;
  }
}

function toCategory(category: ProjectedCategory): Category {
  return {
    id: category._id,
    name: requiredText(category.name, 'category name', category._id),
    slug: requiredText(category.slug, 'category slug', category._id),
    description: optionalText(category.description),
  };
}

function toAuthor(author: ProjectedAuthor): Author {
  return {
    id: author._id,
    name: requiredText(author.name, 'author name', author._id),
    slug: requiredText(author.slug, 'author slug', author._id),
    professionalTitle: optionalText(author.professionalTitle),
    bio: optionalText(author.bio),
    photo: toEditorialImage(author.photo),
  };
}

function toBodyBlock(block: ProjectedBodyBlock): ArticleBodyBlock | null {
  if (block._type === 'editorialImage') {
    const image = toEditorialImage(block);
    return image ? { _type: 'image', _key: block._key, image } : null;
  }

  const markDefs = (block.markDefs ?? []).flatMap(mark => {
    const href = publicUrl(mark.href);
    return href ? [{ _key: mark._key, _type: 'link', href }] : [];
  });
  const allowedMarks = new Set(['strong', 'em', ...markDefs.map(mark => mark._key)]);

  return {
    _type: 'block',
    _key: block._key,
    style: block.style ?? 'normal',
    listItem: block.listItem,
    level: block.level,
    children: (block.children ?? []).map(span => ({
      _type: 'span',
      _key: span._key,
      text: span.text ?? '',
      marks: (span.marks ?? []).filter(mark => allowedMarks.has(mark)),
    })),
    markDefs,
  };
}

function toArticle(raw: ProjectedArticle): Article {
  const id = raw._id;
  if (raw.contentType !== 'blog' && raw.contentType !== 'resource') {
    throw new Error(`Published article ${id} has an invalid content type.`);
  }

  const title = requiredText(raw.title, 'title', id);
  const slug = requiredText(raw.slug, 'slug', id);
  const excerpt = requiredText(raw.excerpt, 'excerpt', id);
  const publicationDate = Date.parse(requiredText(raw.publishedAt, 'publication date', id));
  if (!Number.isFinite(publicationDate)) throw new Error(`Published article ${id} has an invalid publication date.`);
  if (!raw.author) throw new Error(`Published article ${id} is missing a published author.`);

  const categories = (raw.categories ?? []).filter(category => category != null).map(toCategory);
  if (!categories.length) throw new Error(`Published article ${id} is missing a published category.`);

  const body = (raw.body ?? []).map(toBodyBlock).filter(block => block !== null);
  if (!body.some(block => block._type === 'image' || block.children.some(child => typeof child.text === 'string' && child.text.trim()))) {
    throw new Error(`Published article ${id} has no renderable body content.`);
  }

  const featuredImage = toEditorialImage(raw.featuredImage);

  return {
    id,
    title,
    slug,
    contentType: raw.contentType,
    path: articlePath(raw.contentType, slug),
    excerpt,
    publishedAt: new Date(publicationDate).toISOString(),
    lastReviewed: optionalText(raw.lastReviewed),
    featured: raw.featured === true,
    featuredImage,
    author: toAuthor(raw.author),
    categories,
    body,
    faqs: (raw.faqs ?? []).flatMap(faq => {
      const question = optionalText(faq.question);
      const answer = optionalText(faq.answer);
      return question && answer ? [{ id: faq._key, question, answer }] : [];
    }),
    sources: (raw.sources ?? []).flatMap(source => {
      const sourceTitle = optionalText(source.title);
      const url = publicUrl(source.url);
      return sourceTitle && url ? [{ id: source._key, title: sourceTitle, url }] : [];
    }),
    seo: {
      title: optionalText(raw.seo?.metaTitle) ?? title,
      description: optionalText(raw.seo?.metaDescription) ?? excerpt,
      image: toEditorialImage(raw.seo?.socialImage) ?? featuredImage,
    },
  };
}

export function toEditorialCollection(rawArticles: EditorialArticlesQueryResult, rawCategories: EditorialCategoriesQueryResult): EditorialCollection {
  const articles = rawArticles.map(toArticle);
  const uniquePaths = new Set(articles.map(article => article.path));
  if (uniquePaths.size !== articles.length) throw new Error('Published articles have duplicate URL paths.');

  articles.sort((first, second) => second.publishedAt.localeCompare(first.publishedAt) || first.path.localeCompare(second.path));

  return { articles, categories: rawCategories.map(toCategory) };
}

async function fetchArticleBatches(client: Pick<SanityClient, 'fetch'>): Promise<EditorialArticlesQueryResult> {
  const articles: EditorialArticlesQueryResult = [];
  let after = '';

  while (true) {
    const batch = await client.fetch<EditorialArticlesQueryResult>(editorialArticlesQuery, { after });
    articles.push(...batch);
    if (batch.length < articleBatchSize) return articles;

    const next = batch[batch.length - 1]._id;
    if (next <= after) throw new Error('Sanity article pagination did not advance.');
    after = next;
  }
}

export async function loadEditorialCollection(client: Pick<SanityClient, 'fetch'> = sanityClient.withConfig({ useCdn: false })): Promise<EditorialCollection> {
  const [articles, categories] = await Promise.all([
    fetchArticleBatches(client),
    client.fetch<EditorialCategoriesQueryResult>(editorialCategoriesQuery),
  ]);

  return toEditorialCollection(articles, categories);
}
