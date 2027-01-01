import { renderToString } from 'react-dom/server';
import { homePage, SitePage, type PageData, type PageProps } from './site-page';
import { createDetailPages } from './editorial/details';
import { createListingPages } from './editorial/listings';
import { loadEditorialCollection } from './sanity/editorial';
import { createVisaPages } from './visas/routes';

export interface StaticPage {
  path: string;
  page: PageData;
  name?: string;
  title?: string;
  description?: string;
  image?: { src: string; alt: string };
}

export async function getStaticPages(): Promise<StaticPage[]> {
  const editorial = await loadEditorialCollection();
  return [{ path: '/', page: homePage }, ...createVisaPages(), ...createListingPages(editorial), ...createDetailPages(editorial)];
}

export function renderPage(props: PageProps): string {
  return renderToString(<SitePage {...props} />);
}
