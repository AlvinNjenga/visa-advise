import { createRoot, hydrateRoot } from 'react-dom/client';
import { homePage, SitePage, type PageProps } from './site-page';
import { createVisaPages } from './visas/routes';
import './styles.css';

const root = document.getElementById('root')!;
const generatedData = document.getElementById('site-page-data');

if (generatedData?.textContent) {
  const props: PageProps = JSON.parse(generatedData.textContent);
  hydrateRoot(root, <SitePage {...props} />);
} else {
  const browserRoot = createRoot(root);
  const basePath = import.meta.env.BASE_URL;
  const year = new Date().getFullYear();
  const pathname = window.location.pathname.startsWith(basePath) ? '/' + window.location.pathname.slice(basePath.length) : window.location.pathname;
  const path = pathname.endsWith('/') ? pathname : pathname + '/';

  const visaRoute = createVisaPages().find((route) => route.path === path);

  if (visaRoute) {
    document.title = visaRoute.title;
    browserRoot.render(<SitePage page={visaRoute.page} basePath={basePath} year={year} />);
  } else if (import.meta.env.DEV && /^\/(blog|resources)\//.test(path)) {
    browserRoot.render(<main className="shell section" role="status">Loading published content…</main>);
    void Promise.all([
      import('./editorial/listings'),
      import('./editorial/details'),
      import('./sanity/editorial'),
      import('./sanity/client'),
    ]).then(async ([{ createListingPages }, { createDetailPages }, { loadEditorialCollection }, { sanityClient }]) => {
      const collection = await loadEditorialCollection(sanityClient);
      const route = [...createListingPages(collection), ...createDetailPages(collection)].find(route => route.path === path);
      if (!route) {
        browserRoot.render(<main className="shell section"><h1>Page not found</h1><a className="inline-link" href={basePath}>Return to the homepage</a></main>);
        return;
      }
      document.title = route.title;
      browserRoot.render(<SitePage page={route.page} basePath={basePath} year={year} />);
    }).catch(error => {
      console.error('Unable to load editorial content:', error);
      browserRoot.render(<main className="shell section"><h1>Content unavailable</h1><p>Refresh the page to try again.</p></main>);
    });
  } else {
    browserRoot.render(<SitePage page={homePage} basePath={basePath} year={year} />);
  }
}
