import { ArrowRight, FileCheck, ListChecks, Mail, Minus, Plus } from 'lucide-react';
import { brand, contact, services } from '../content';
import { SiteFooter, SiteHeader, siteHref } from '../site-chrome';
import { visaGuides, type VisaPageData } from './routes';
import './visa-guide.css';

const launchSignupUrl = import.meta.env.VITE_VISA_LAUNCH_SIGNUP_URL?.trim();

function LaunchSignup({ title }: { title: string }) {
  const subject = encodeURIComponent(`Visa tools launch updates · ${title}`);
  const body = encodeURIComponent(`Please email me when the free eligibility assessment and document checker launch for the ${title} route.`);
  const emailSignup = `mailto:${contact.email}?subject=${subject}&body=${body}`;

  return <section id="launch-updates" className="visa-launch" aria-labelledby="visa-launch-title">
    <div>
      <h2 id="visa-launch-title">Get an email when our visa tools launch</h2>
      <p>We’re building two tools to help you prepare for your {title} application.</p>
    </div>
    <ul>
      <li><ListChecks size={22} aria-hidden="true" /><div><strong>Free eligibility assessment</strong><p>Check how your circumstances fit the route requirements.</p></div></li>
      <li><FileCheck size={22} aria-hidden="true" /><div><strong>Document checker</strong><p>Review what you’ve prepared and see what you may still need.</p></div></li>
    </ul>
    <div>
      <a className="button" href={launchSignupUrl || emailSignup}>
        {launchSignupUrl ? 'Sign up for launch updates' : 'Request launch updates by email'}
        <Mail size={18} aria-hidden="true" />
      </a>
      {!launchSignupUrl && <p className="visa-signup-note">Send the prefilled message from your email app to {contact.email} to join the list.</p>}
      {contact.privacy && <a className="visa-privacy" href={contact.privacy}>Privacy policy</a>}
    </div>
  </section>;
}

export function VisaGuidePage({ data, basePath, year }: { data: VisaPageData; basePath: string; year: number }) {
  const { route } = data;
  const guide = visaGuides[route];
  const service = services.find(({ id }) => id === route)!;
  const sections = [
    { id: 'eligibility', label: 'Eligibility', ...guide.eligibility },
    { id: 'documents', label: 'Documents', ...guide.documents },
    { id: 'how-to-apply', label: 'How to apply', ...guide.application },
  ];

  return <>
    <a className="skip" href="#main-content">Skip to content</a>
    <SiteHeader basePath={basePath} homePage={false} activeSection="resource" launchUpdates />
    <main id="main-content" className="visa-guide">
      <header className="visa-hero">
        <div className="shell">
          <nav className="visa-breadcrumb" aria-label="Breadcrumb">
            <a href={basePath}>Home</a><span aria-hidden="true">/</span>
            <a href={siteHref(basePath, '/resources/')}>Resources</a><span aria-hidden="true">/</span>
            <span aria-current="page">{guide.title}</span>
          </nav>
          <div className="visa-hero-grid">
            <div>
              <h1>{guide.title} from Kenya</h1>
              <p>{guide.intro}</p>
              <a href="#launch-updates" className="button">Get launch updates <ArrowRight size={18} aria-hidden="true" /></a>
            </div>
            <div className={`visa-hero-photo ${route}`}>
              <img src={basePath + service.photo.src} alt={service.photo.alt} fetchPriority="high" />
            </div>
          </div>
          <dl className="visa-facts">
            {guide.facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>
        </div>
      </header>
      <div className="shell visa-layout">
        <aside className="visa-sidebar">
          <nav aria-label="On this page">
            <p>On this page</p>
            <ul>
              {sections.map(({ id, label }) => <li key={id}><a href={`#${id}`}>{label}</a></li>)}
              <li><a href="#faq">Frequently asked questions</a></li>
              <li><a className="inline-link" href="#launch-updates">Get launch updates <ArrowRight size={15} aria-hidden="true" /></a></li>
            </ul>
          </nav>
        </aside>
        <div className="visa-article">
          {sections.map(({ id, title, intro, items, links }) => (
            <section className="visa-section" key={id} id={id} aria-labelledby={`${id}-heading`}>
              <h2 id={`${id}-heading`}>{title}</h2>
              <p>{intro}</p>
              {items && <ul className="visa-evidence">{items.map((item) => <li key={item}>{item}</li>)}</ul>}
              <ul className="visa-sources">
                {links.map(({ label, url }) => <li key={url}><a href={url}>{label}</a></li>)}
              </ul>
            </section>
          ))}
          <section className="visa-section" id="faq" aria-labelledby="visa-faq-title">
            <h2 id="visa-faq-title">Frequently asked questions</h2>
            <div className="faq-list">
              {guide.faqs.map(([question, answer]) => <details key={question}>
                <summary>{question}<Plus className="closed-icon" size={20} aria-hidden="true" /><Minus className="open-icon" size={20} aria-hidden="true" /></summary>
                <p>{answer}</p>
              </details>)}
            </div>
          </section>
          <LaunchSignup title={guide.title} />
          <nav className="visa-related" aria-label={`Other visa guides from ${brand}`}>
            <h2>Other UK visa guides</h2>
            {services.filter(({ id }) => id !== route).map(({ id }) => (
              <a className="inline-link" key={id} href={siteHref(basePath, visaGuides[id].path)}>
                {visaGuides[id].title} <ArrowRight size={16} aria-hidden="true" />
              </a>
            ))}
          </nav>
        </div>
      </div>
    </main>
    <SiteFooter basePath={basePath} year={year} homePage={false} />
  </>;
}
