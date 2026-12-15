import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowDown, ArrowRight, Check, Menu, Minus, Plus, X } from 'lucide-react';
import { brand, consulting, contact, faqs, fees, nav, principles, services, steps } from './content';
import './styles.css';

const photoSource = 'https://commons.wikimedia.org/wiki/File:Palace_of_Westminster_from_the_dome_on_Methodist_Central_Hall.jpg';

function Brand() {
  return <a className="brand" href="#home" aria-label={brand + ' home'}>
    <img src={import.meta.env.BASE_URL + 'emblem.jpg'} alt="" width="52" height="42" />
    <span>Visa <b>Advise</b> Me</span>
  </a>;
}

function Header({ resetEnquiry }: { resetEnquiry: () => void }) {
  const [open, setOpen] = useState(false);
  return <header className="site-header" onKeyDown={(event) => {
    if (event.key === 'Escape' && open) {
      setOpen(false);
      document.getElementById('menu-toggle')?.focus();
    }
  }}>
    <div className="shell header-inner">
      <Brand />
      <button className="menu-toggle" id="menu-toggle" type="button" aria-expanded={open} aria-controls="primary-nav"
        aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
        {open ? <X size={23} /> : <Menu size={23} />}
      </button>
      <nav id="primary-nav" aria-label="Main navigation" className={open ? 'navigation is-open' : 'navigation'}>
        {nav.map(([label, id]) => <a href={'#' + id} key={id} onClick={() => {
          setOpen(false);
          if (id === 'contact') resetEnquiry();
        }}>{label}</a>)}
        <a href="#contact" className="button button-small" onClick={() => {
          setOpen(false);
          resetEnquiry();
        }}>Get Started <ArrowRight size={16} /></a>
      </nav>
    </div>
  </header>;
}

function Hero({ resetEnquiry }: { resetEnquiry: () => void }) {
  return <section id="home" className="hero">
    <div className="shell hero-grid">
      <div className="hero-copy">
        <p className="tag"><span /> UK visa guidance for applicants in Kenya</p>
        <h1>Your UK journey starts with the right advice.</h1>
        <p className="hero-lede">Planning to visit the UK, join your partner or study there? We help people in Kenya understand their visa options, prepare supporting documents and take the next step with confidence.</p>
        <div className="flex flex-wrap items-center gap-x-7 gap-y-4">
          <a className="button" href="#contact" onClick={resetEnquiry}>Get Started <ArrowRight size={18} /></a>
          <a className="inline-link" href="#services">Explore Our Services <ArrowDown size={16} /></a>
        </div>
      </div>
      <figure className="hero-figure">
        <div className="hero-photo">
          <img src={import.meta.env.BASE_URL + 'westminster.jpg'} alt="The Palace of Westminster and Elizabeth Tower overlooking the Thames" width="1280" height="853" fetchPriority="high" />
        </div>
        <figcaption><span>Westminster, London</span><a href={photoSource}>Photo © Colin / Wikimedia Commons</a></figcaption>
      </figure>
    </div>
  </section>;
}

function Approach() {
  return <section className="shell section split" aria-labelledby="approach-heading">
    <div>
      <p className="section-label">Our approach</p>
      <h2 id="approach-heading">More than just filling in forms.</h2>
      <p className="lede">A well-prepared application starts with understanding what matters in your situation and gathering evidence that supports it.</p>
    </div>
    <dl className="principles">
      {principles.map(([title, description]) => <div key={title}><dt>{title}</dt><dd>{description}</dd></div>)}
    </dl>
  </section>;
}

function Services({ selectService }: { selectService: (id: string) => void }) {
  return <section id="services" className="service-section">
    <div className="shell section">
      <p className="section-label">Our services</p>
      <h2>Guidance for your next<br className="hidden sm:block" /> chapter in the UK.</h2>
      <div className="service-grid">
        {services.map(({ id, title, purpose, description, topics, photo }) => (
          <article className={'service ' + id} id={id} key={id}>
            <div className="service-photo">
              <img src={photo.src} alt={photo.alt} loading="lazy" decoding="async" />
            </div>
            <p className="service-purpose">{purpose}</p>
            <h3>{title}</h3>
            <p className="service-description">{description}</p>
            <ul>{topics.map((topic) => <li key={topic}>{topic}</li>)}</ul>
            <a className="inline-link" href="#contact" aria-label={'Enquire about ' + title} onClick={() => selectService(id)}>Enquire Now <ArrowRight size={16} /></a>
          </article>
        ))}
      </div>
    </div>
  </section>;
}

function Pricing({ selectService }: { selectService: (id: string) => void }) {
  return <section id="pricing" className="shell section pricing" aria-labelledby="pricing-title">
    <h2 id="pricing-title">Our service fees</h2>
    <div className="fee-options">
      {fees.map(({ id, title, price, includes }) => <article key={id}>
        <h3>{title}</h3>
        <p className="fee-amount">{price}</p>
        <ul>{includes.map(item => <li key={item}><Check size={17} aria-hidden="true" />{item}</li>)}</ul>
        <a className="inline-link" href="#contact" onClick={() => selectService(id)}>
          {id === 'assessment' ? 'Ask about an assessment' : 'Ask about full processing'} <ArrowRight size={16} />
        </a>
      </article>)}
    </div>
    <article className="consulting">
      <div>
        <h3>{consulting.title}</h3>
        <p>This service is for applicants with previous visa refusals, a complex immigration history, tight deadlines or exceptional circumstances.</p>
      </div>
      <div>
        <p>Includes everything in <strong>Full Visa Application Processing</strong>.</p>
        <p>We research your personal circumstances in depth to understand what has made your case more complex. We then identify practical ways to address each issue, including which supporting evidence could help.</p>
      </div>
      <a className="button" href="#contact" onClick={() => selectService(consulting.id)}>
        Enquire for a quote <ArrowRight size={16} />
      </a>
    </article>
    <div className="fee-notes">
      <p>These prices do not include UK government visa application fees.</p>
      <p>Fees for more complex applications may be higher depending on your circumstances.</p>
      <p><strong>Document uploading</strong> is available for an additional charge.</p>
    </div>
  </section>;
}

function Process() {
  return <section id="process" className="shell section">
    <p className="section-label">How it works</p>
    <h2>A clearer path to your UK visa application.</h2>
    <ol className="timeline">
      {steps.map(([title, description], index) => <li key={title}>
        <span className="step-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
        <h3>{title}</h3><p>{description}</p>
      </li>)}
    </ol>
  </section>;
}

function About() {
  return <section id="about" className="about">
    <div className="shell section split">
      <div className="about-copy">
        <p className="section-label">About us</p>
        <h2>Guidance built around your circumstances.</h2>
        <p className="office-location">Our office is in Nairobi, Kenya.</p>
        <p>{brand} exists to make the UK visa process easier to understand. We listen to your plans, explain the requirements in plain English and help you work through the evidence relevant to your situation.</p>
        <p>We explain what we can help with and where more information may be needed, so you can make informed decisions at each stage.</p>
      </div>
      <figure className="hero-figure nairobi-figure">
        <img src={import.meta.env.BASE_URL + 'nairobi.jpg'} width="612" height="408" loading="lazy" decoding="async" alt="Pedestrians and traffic at a palm-lined intersection in central Nairobi" />
        <figcaption>
          <span>Central Nairobi, Kenya</span>
        </figcaption>
      </figure>
    </div>
  </section>;
}

function Faq() {
  return <section id="faq" className="shell section split" aria-labelledby="faq-heading">
    <div><p className="section-label">FAQs</p><h2 id="faq-heading">Frequently asked questions.</h2></div>
    <div className="faq-list">
      {faqs.map(([question, answer]) => <details name="visa-faq" key={question}>
        <summary>{question}<Plus className="closed-icon" size={20} aria-hidden="true" /><Minus className="open-icon" size={20} aria-hidden="true" /></summary>
        <p>{answer}</p>
      </details>)}
    </div>
  </section>;
}

const whatsappUrl = 'https://wa.me/' + contact.whatsapp.replace(/\D/g, '');

function Contact({ selected }: { selected?: string }) {
  const service = [...services, ...fees, consulting].find(({ id }) => id === selected);
  const subject = encodeURIComponent(service === consulting
    ? 'Quote request for ' + consulting.title
    : service ? service.title + ' enquiry' : 'UK visa enquiry');
  return <section id="contact" className="contact-section">
    <div className="shell section split">
      <div><p className="section-label">Contact</p><h2>Let’s make your next step a clearer one.</h2></div>
      <div className="contact-copy">
        <p>Whether you’re planning a visit, joining your partner or pursuing your education in the UK, tell us what you’re planning and where you’d like guidance.</p>
        <p className="selected-service" aria-live="polite">{service ? 'Enquiry topic: ' + service.title : ''}</p>
        <a className="button" href={whatsappUrl + '?text=' + subject}>Enquire on WhatsApp <ArrowRight size={18} /></a>
        {contact.email && <a className="phone-link" href={`mailto:${contact.email}?subject=${subject}`}>Email us</a>}
        {contact.phone ? <a className="phone-link" href={'tel:' + contact.phone.replace(/[\s()-]/g, '')}>{contact.phone}</a> : null}
      </div>
    </div>
  </section>;
}

function FooterLink({ label, href }: { label: string; href?: string }) {
  return href ? <a href={href}>{label}</a> : <span className="placeholder">{label} (pending)</span>;
}

function Footer() {
  return <footer className="shell footer">
    <div className="footer-grid">
      <div><Brand /><p className="footer-description">Personalised guidance for your UK visa application.</p></div>
      <div><h2>Explore</h2>{nav.slice(1).map(([label, id]) => <a href={'#' + id} key={id}>{label}</a>)}</div>
      <div><h2>Visa services</h2>{services.map(({ id, title }) => <a href={'#' + id} key={id}>{title}</a>)}</div>
      <div><h2>Get in touch</h2>
        <p className="placeholder">Nairobi, Kenya<br />London, United Kingdom</p>
        <FooterLink label={'WhatsApp ' + contact.whatsapp} href={whatsappUrl} />
        <FooterLink label={contact.email || 'Email'} href={contact.email ? 'mailto:' + contact.email : undefined} />
        {contact.phone && <FooterLink label={contact.phone} href={'tel:' + contact.phone.replace(/[\s()-]/g, '')} />}
      </div>
    </div>
    <div className="footer-base">
      <span>© {new Date().getFullYear()} {brand}</span>
      <div className="flex flex-wrap gap-x-5 gap-y-2">
        <FooterLink label="Privacy Policy" href={contact.privacy} />
        <FooterLink label="Terms & Conditions" href={contact.terms} />
        <a href="https://creativecommons.org/licenses/by-sa/4.0/">Photo licence</a>
      </div>
    </div>
  </footer>;
}

function App() {
  const [service, setService] = useState<string>();
  const resetEnquiry = () => setService(undefined);
  return <>
    <a className="skip" href="#main">Skip to content</a>
    <Header resetEnquiry={resetEnquiry} />
    <main id="main" tabIndex={-1}>
      <Hero resetEnquiry={resetEnquiry} />
      <Approach />
      <Services selectService={setService} />
      <Pricing selectService={setService} />
      <Process />
      <About />
      <Faq />
      <Contact selected={service} />
    </main>
    <Footer />
  </>;
}

createRoot(document.getElementById('root')!).render(<App />);
