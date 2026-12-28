import { renderToString } from 'react-dom/server';
import { homePage, SitePage, type PageData, type PageProps } from './site-page';
import { createDetailPages } from './editorial/details';
import { createListingPages } from './editorial/listings';
import { loadEditorialCollection } from './sanity/editorial';

export interface StaticPage {
  path: string;
  page: PageData;
  title?: string;
}

export async function getStaticPages(): Promise<StaticPage[]> {
  const editorial = await loadEditorialCollection();
  return [{ path: '/', page: homePage }, ...createListingPages(editorial), ...createDetailPages(editorial)];
}

export function renderPage(props: PageProps): string {
  return renderToString(<SitePage {...props} />);
}
