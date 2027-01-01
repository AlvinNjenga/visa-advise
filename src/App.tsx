import { useEffect, useState } from 'react';
import { ArrowDown, ArrowRight, Check, Minus, Plus } from 'lucide-react';
import { brand, contact, faqs, fees, principles, services, steps, whatsappUrl } from './content';
import { assessmentEmail } from './assessmentEmail';
import { zohoAction, zohoFields, flags } from './zoho';
import { SiteHeader, SiteFooter, siteHref } from './site-chrome';
import { visaGuides } from './visas/routes';

const photoSource = 'https://commons.wikimedia.org/wiki/File:Palace_of_Westminster_from_the_dome_on_Methodist_Central_Hall.jpg';

function Hero({ resetEnquiry, basePath }: { resetEnquiry: () => void; basePath: string }) {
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
          <img src={basePath + 'westminster.jpg'} alt="The Palace of Westminster and Elizabeth Tower overlooking the Thames" width="1280" height="853" fetchPriority="high" />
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

function Services({ selectService, basePath }: { selectService: (id: string) => void; basePath: string }) {
  return <section id="services" className="service-section">
    <div className="shell section">
      <p className="section-label">Our services</p>
      <h2>Guidance for your next<br className="hidden sm:block" /> chapter in the UK.</h2>
      <div className="service-grid">
        {services.map(({ id, title, purpose, description, topics, photo }) => (
          <article className={'service ' + id} id={id} key={id}>
            <div className="service-photo">
              <img src={basePath + photo.src} alt={photo.alt} loading="lazy" decoding="async" />
            </div>
            <p className="service-purpose">{purpose}</p>
            <h3>{title}</h3>
            <p className="service-description">{description}</p>
            <ul>{topics.map((topic) => <li key={topic}>{topic}</li>)}</ul>
            <div className="service-actions">
              <a className="inline-link" href={siteHref(basePath, visaGuides[id].path)} aria-label={title + ' guide'}>Read the visa guide <ArrowRight size={16} aria-hidden="true" /></a>
              <a href="#contact" aria-label={'Enquire about ' + title} onClick={() => selectService(id)}>Enquire now</a>
            </div>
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
      {fees.map(({ id, title, price, includes, action }) => <article key={id}>
        <h3>{title}</h3>
        <p className="fee-amount">{price}</p>
        <ul>{includes.map(item => <li key={item}><Check size={17} aria-hidden="true" />{item}</li>)}</ul>
        <a className="inline-link" href="#contact" onClick={() => selectService(id)}>
          {action} <ArrowRight size={16} />
        </a>
      </article>)}
    </div>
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

function About({ basePath }: { basePath: string }) {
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
        <img src={basePath + 'nairobi.jpg'} width="612" height="408" loading="lazy" decoding="async" alt="Pedestrians and traffic at a palm-lined intersection in central Nairobi" />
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

function AssessmentForm({ selected }: { selected?: string }) {
  const route = services.find(s => s.id === selected)?.title;
  const [answers, setAnswers] = useState<FormData>();
  const draft = answers && assessmentEmail(answers, contact.email);
  useEffect(() => setAnswers(undefined), [selected]);
  return <div className="intake">
    <h3>Before your assessment</h3>
    <p>{draft ? 'Check your answers before submitting your initial assessment enquiry through Zoho Forms.' : 'You’ll review your answers before submitting your enquiry.'}</p>
    <form hidden={!!answers} onSubmit={event => {
      event.preventDefault();
      setAnswers(new FormData(event.currentTarget));
      event.currentTarget.parentElement?.scrollIntoView({ block: 'start' });
    }}>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="sm:col-span-2">Full name<input name="Name" maxLength={255} autoComplete="name" required pattern=".*\S.*" /></label>
        <label>Email address<input name="Email" maxLength={255} type="email" autoComplete="email" required /></label>
        <label>Phone with country code<input name="Phone" type="tel" autoComplete="tel" placeholder="+254 712 345 678" required pattern="\+?(?: *[0-9]){7,15} *" title="Enter 7 to 15 digits with optional spaces and a leading +" /></label>
        <label>Application type
          <select key={route || 'general'} name="Application" required defaultValue={route || ''}>
            <option value="" disabled>Choose a route</option>
            {services.map(s => <option key={s.id}>{s.title}</option>)}
            <option>Other</option><option>Not sure yet</option>
          </select>
        </label>
        <label>Travel date (optional)<input type="date" name="Travel date" /></label>
        <label className="sm:col-span-2">Why are you travelling to the UK?
          <input name="Purpose" required pattern=".*\S.*" maxLength={200} placeholder="For example, to attend my sister’s wedding" />
        </label>
      </div>
      <fieldset className="my-6">
        <legend className="font-semibold">Do any of these apply? Tick all that fit.</legend>
        {flags.map(flag => <label key={flag} className="mt-3 flex items-start gap-3">
          <input type="checkbox" name="Circumstances" value={flag} />{flag}
        </label>)}
      </fieldset>
      <label>Short message (optional)
        <textarea name="Message" rows={3} maxLength={500} placeholder="Include any deadline or question you’d like us to consider." />
      </label>
      <p>Up to 500 characters. Leave out passport numbers and financial details.</p>
      <button className="button">Review answers <ArrowRight size={18} /></button>
    </form>
    {answers && draft && <form action={zohoAction} method="post" encType="multipart/form-data" acceptCharset="UTF-8">
      {zohoFields(answers).map(([name, value], i) => <input key={i} type="hidden" name={name} value={value} />)}
      <dl>{draft.rows.map(([key, value]) => <div key={key} className="border-b border-line py-3">
        <dt className="font-semibold">{key}</dt>
        <dd className="whitespace-pre-wrap wrap-anywhere">{value}</dd>
      </div>)}</dl>
      <div className="flex flex-wrap items-center gap-5">
        <button className="button" type="submit">Submit enquiry <ArrowRight size={18} /></button>
        <button className="text-sm underline" type="button" onClick={() => setAnswers(undefined)}>Edit answers</button>
      </div>
      <details className="mt-5 text-sm">
        <summary className="cursor-pointer">Prefer to send your answers by email?</summary>
        <p><a className="underline" href={draft.href}>Open an email draft</a> or copy the text below into an email to {contact.email}.</p>
        <textarea aria-label="Email text to copy" readOnly rows={8} onFocus={e => e.target.select()} value={draft.body} />
      </details>
    </form>}
  </div>;
}

function Contact({ selected }: { selected?: string }) {
  const service = [...services, ...fees].find(({ id }) => id === selected);
  const subject = encodeURIComponent(service?.id === 'complex'
    ? 'Quote request for ' + service.title
    : service ? service.title + ' enquiry' : 'UK visa enquiry');
  return <section id="contact" className="contact-section">
    <div className="shell section grid gap-10 lg:grid-cols-[2fr_3fr] lg:gap-20">
      <div className="contact-copy">
        <p className="section-label">Contact</p>
        <h2 className="pb-6">Tell us about your UK plans.</h2>
        <p>Use the form to prepare your assessment enquiry, or contact us directly by WhatsApp or email.</p>
        <p className="selected-service" aria-live="polite">{service ? 'Enquiry topic: ' + service.title : ''}</p>
        <a className="button" href={whatsappUrl + '?text=' + subject}>Enquire on WhatsApp <ArrowRight size={18} /></a>
        {contact.email && <a className="phone-link" href={`mailto:${contact.email}?subject=${subject}`}>Email us</a>}
        {contact.phone ? <a className="phone-link" href={'tel:' + contact.phone.replace(/[\s()-]/g, '')}>{contact.phone}</a> : null}
      </div>
      <AssessmentForm selected={selected} />
    </div>
  </section>;
}

export default function App({ basePath, year }: { basePath: string; year: number }) {
  const [service, setService] = useState<string>();
  const resetEnquiry = () => setService(undefined);
  return <>
    <a className="skip" href="#main">Skip to content</a>
    <SiteHeader resetEnquiry={resetEnquiry} basePath={basePath} />
    <main id="main" tabIndex={-1}>
      <Hero resetEnquiry={resetEnquiry} basePath={basePath} />
      <Approach />
      <Services selectService={setService} basePath={basePath} />
      <Pricing selectService={setService} />
      <Process />
      <About basePath={basePath} />
      <Faq />
      <Contact selected={service} />
    </main>
    <SiteFooter basePath={basePath} year={year} />
  </>;
}
