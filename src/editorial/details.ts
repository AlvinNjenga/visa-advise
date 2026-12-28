import { brand } from '../content';
import { toArticleSummary, type Article, type ArticleSummary, type EditorialCollection } from './types';

export interface DetailPageData {
  kind: 'detail';
  article: Article;
  related: ArticleSummary[];
}

export function createDetailPages(collection: EditorialCollection) {
  return collection.articles.map(article => {
    const topics = new Set(article.categories.map(category => category.id));
    const related = collection.articles.filter(candidate => candidate.id !== article.id && candidate.categories.some(category => topics.has(category.id))).slice(0, 3).map(toArticleSummary);
    return {
      path: article.path,
      title: `${article.seo.title} | ${brand}`,
      page: { kind: 'detail', article, related } satisfies DetailPageData,
    };
  });
}
