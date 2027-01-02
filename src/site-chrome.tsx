import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, Menu, X } from 'lucide-react';
import { brand, contact, nav, services, whatsappUrl } from './content';
import type { ContentType } from './editorial/types';
import { createVisaPages, visaGuides, type VisaRoute } from './visas/routes';

const editorialNav = [{ label: 'Blog', path: '/blog/', section: 'blog' }, { label: 'Resources', path: '/resources/', section: 'resource' }] as const;
const visaNav = createVisaPages();

export function siteHref(basePath: string, path: string) {
  return basePath + path.replace(/^\//, '');
}

function homeHref(basePath: string, homePage: boolean, section: string) {
  return `${homePage ? '' : basePath}#${section}`;
}

function Brand({ basePath, homePage }: { basePath: string; homePage: boolean }) {
  return <a className="brand" href={homeHref(basePath, homePage, 'home')} aria-label={brand + ' home'}>
    <img src={basePath + 'emblem.jpg'} alt="" width="52" height="42" />
    <span>Visa <b>Advise</b> Me</span>
  </a>;
}

export function SiteHeader({ basePath, homePage = true, resetEnquiry, activeSection, activeVisa, launchUpdates = false }: { basePath: string; homePage?: boolean; resetEnquiry?: () => void; activeSection?: ContentType; activeVisa?: VisaRoute; launchUpdates?: boolean }) {
  const [open, setOpen] = useState(false);
  const menuToggle = useRef<HTMLButtonElement>(null);
  const visaDropdown = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    function closeOnOutsideClick(event: PointerEvent) {
      const dropdown = visaDropdown.current;
      if (dropdown?.open && event.target instanceof Node && !dropdown.contains(event.target)) {
        dropdown.open = false;
      }
    }
    document.addEventListener('pointerdown', closeOnOutsideClick);
    return () => document.removeEventListener('pointerdown', closeOnOutsideClick);
  }, []);

  function closeNavigation() {
    if (visaDropdown.current) visaDropdown.current.open = false;
    setOpen(false);
  }

  return <header className="site-header" onKeyDown={(event) => {
    if (event.key !== 'Escape') return;
    const dropdown = visaDropdown.current;
    if (dropdown?.open) {
      dropdown.open = false;
      dropdown.querySelector('summary')?.focus();
    } else if (open) {
      closeNavigation();
      menuToggle.current?.focus();
    }
  }}>
    <div className="shell header-inner">
      <Brand basePath={basePath} homePage={homePage} />
      <button ref={menuToggle} className="menu-toggle" id="menu-toggle" type="button" aria-expanded={open} aria-controls="primary-nav"
        aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => open ? closeNavigation() : setOpen(true)}>
        {open ? <X size={23} /> : <Menu size={23} />}
      </button>
      <nav id="primary-nav" aria-label="Main navigation" className={open ? 'navigation is-open' : 'navigation'}>
        {nav.map(([label, id]) => id === 'process' ? (
          <details key={id} ref={visaDropdown} className="nav-visa-dropdown" onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
          }}>
            <summary>Visa Guides <ChevronDown size={16} aria-hidden="true" /></summary>
            <ul>
              {visaNav.map(({ path, name, page }) => <li key={path}>
                <a href={siteHref(basePath, path)} aria-current={activeVisa === page.route ? 'page' : undefined} onClick={closeNavigation}>{name}</a>
              </li>)}
            </ul>
          </details>
        ) : (
          <a href={homeHref(basePath, homePage, id)} key={id} onClick={() => {
            closeNavigation();
            if (id === 'contact') resetEnquiry?.();
          }}>{label}</a>
        ))}
        {editorialNav.map(({ label, path, section }) => <a key={path} href={siteHref(basePath, path)} aria-current={activeSection === section ? 'location' : undefined} onClick={closeNavigation}>{label}</a>)}
        <a href={launchUpdates ? '#launch-updates' : homeHref(basePath, homePage, 'contact')} className="button button-small" onClick={() => {
          closeNavigation();
          resetEnquiry?.();
        }}>{launchUpdates ? 'Get launch updates' : 'Get Started'} <ArrowRight size={16} aria-hidden="true" /></a>
      </nav>
    </div>
  </header>;
}

function FooterLink({ label, href }: { label: string; href?: string }) {
  return href ? <a href={href}>{label}</a> : <span className="placeholder">{label} (pending)</span>;
}

export function SiteFooter({ basePath, year, homePage = true }: { basePath: string; year: number; homePage?: boolean }) {
  return <footer className="shell footer">
    <div className="footer-grid">
      <div><Brand basePath={basePath} homePage={homePage} /><p className="footer-description">Personalised guidance for your UK visa application.</p></div>
      <div><h2>Explore</h2>{nav.slice(1).map(([label, id]) => <a href={homeHref(basePath, homePage, id)} key={id}>{label}</a>)}{editorialNav.map(({ label, path }) => <a href={siteHref(basePath, path)} key={path}>{label}</a>)}</div>
      <div><h2>Visa services</h2>{services.map(({ id, title }) => <a href={siteHref(basePath, visaGuides[id].path)} key={id}>{title}</a>)}</div>
      <div><h2>Get in touch</h2>
        <p className="placeholder">Nairobi, Kenya<br />London, United Kingdom</p>
        <FooterLink label={'WhatsApp ' + contact.whatsapp} href={whatsappUrl} />
        <FooterLink label={contact.email || 'Email'} href={contact.email ? 'mailto:' + contact.email : undefined} />
        {contact.phone && <FooterLink label={contact.phone} href={'tel:' + contact.phone.replace(/[\s()-]/g, '')} />}
      </div>
    </div>
    <div className="footer-base">
      <span>© {year} {brand}</span>
      <div className="flex flex-wrap gap-x-5 gap-y-2">
        <FooterLink label="Privacy Policy" href={contact.privacy} />
        <FooterLink label="Terms & Conditions" href={contact.terms} />
        <a href="https://creativecommons.org/licenses/by-sa/4.0/">Photo licence</a>
      </div>
    </div>
  </footer>;
}
