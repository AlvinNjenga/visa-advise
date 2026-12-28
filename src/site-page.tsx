import App from './App';
import { DetailPage } from './editorial/DetailPage';
import type { DetailPageData } from './editorial/details';
import { ListingPage } from './editorial/ListingPage';
import type { ListingPageData } from './editorial/listings';

export type PageData = { kind: 'home' } | ListingPageData | DetailPageData;

export interface PageProps {
  page: PageData;
  basePath: string;
  year: number;
}

export const homePage: PageData = { kind: 'home' };

export function SitePage({ page, basePath, year }: PageProps) {
  switch (page.kind) {
    case 'home':
      return <App basePath={basePath} year={year} />;
    case 'detail':
      return <DetailPage data={page} basePath={basePath} year={year} />;
    case 'listing':
      return <ListingPage data={page} basePath={basePath} year={year} />;
  }
}
