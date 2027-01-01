export const brand = 'Visa Advise Me';

export const contact = {
  whatsapp: '+254 187 038 240',
  email: import.meta.env.VITE_CONTACT_EMAIL?.trim() || 'info@visaadviseme.co.uk',
  phone: import.meta.env.VITE_CONTACT_PHONE?.trim(),
  privacy: import.meta.env.VITE_PRIVACY_URL?.trim(),
  terms: import.meta.env.VITE_TERMS_URL?.trim(),
};

export const whatsappUrl = 'https://wa.me/' + contact.whatsapp.replace(/\D/g, '');

export const nav = [
  ['Home', 'home'], ['Our Services', 'services'], ['Pricing', 'pricing'], ['How It Works', 'process'],
  ['About Us', 'about'], ['Contact', 'contact'],
];

export const principles = [
  ['Personalised assessment', 'We take the time to understand your plans and the circumstances that shape your application.'],
  ['Practical guidance', 'Understand the requirements, documents and considerations relevant to your application.'],
  ['Careful preparation', 'Spot potential weaknesses early and organise your evidence so it tells a clear story.'],
];

export const services = [
  {
    id: 'visitor', title: 'Visitor Visa', purpose: 'Visit the UK',
    photo: { src: 'visa-visitor.jpg', alt: 'A family taking a selfie beside the Thames with Big Ben in the background' },
    description: 'Planning a holiday, family visit or special occasion in the UK from Kenya?',
    topics: ['Eligibility and visitor visa requirements', 'Financial evidence and supporting documents', 'Genuine visitor considerations', 'Preparing a clear, well-supported application'],
  },
  {
    id: 'partner', title: 'Spouse & Partner Visa', purpose: 'Join your partner',
    photo: { src: 'visa-partner.jpg', alt: 'A couple embracing and smiling outdoors' },
    description: 'For people planning to join their spouse or partner in the UK.',
    topics: ['Relationship and eligibility requirements', 'Financial and accommodation evidence', 'Supporting evidence of your relationship', 'The application process and documents'],
  },
  {
    id: 'student', title: 'Student Visa', purpose: 'Study in the UK',
    photo: { src: 'visa-student.jpg', alt: 'A graduate celebrating in her cap and gown' },
    description: 'For students planning to study at an eligible UK educational institution.',
    topics: ['Student visa eligibility', 'Financial and supporting documents', 'Confirmation of Acceptance for Studies (CAS)', 'Preparing for the application process'],
  },
] as const;

export const fees = [
  {
    action: 'Ask about an assessment',
    id: 'assessment', title: 'Initial Assessment', price: 'KSh 5,000',
    includes: [
      'Assess your eligibility for a UK visa.',
      'Check whether you meet the requirements for your chosen visa category.',
      'Advise you on your next steps.',
    ],
  },
  {
    action: 'Ask about full processing',
    id: 'processing', title: 'Full Visa Application Processing', price: 'KSh 50,000',
    includes: [
      'Review the visa requirements in detail.',
      'Prepare and complete your application.',
      'Create a personalised document checklist.',
      'Review your supporting documents.',
      'Prepare your cover letters.',
    ],
  },
  {
    action: 'Enquire for a quote',
    id: 'complex', title: 'Complex Case Consulting', price: 'KSh 70,000+',
    includes: [
      'Everything in Full Visa Application Processing.',
      'An in-depth review of previous visa refusals, complex immigration history, tight deadlines or exceptional circumstances.',
      'Research into what makes your case complex.',
      'Practical advice on how to address each issue and which evidence could help.',
    ],
  },
];

export const steps = [
  ['Tell us about your situation', 'Share your plans and the circumstances that matter for your application.'],
  ['Understand your options', 'We discuss the visa route, requirements and considerations relevant to you.'],
  ['Prepare your application', 'Work through the supporting evidence and organise your application.'],
  ['Submit with confidence', 'Move forward with a carefully prepared application and a clear understanding of the next step.'],
];

export const faqs = [
  ['What types of UK visas do you specialise in?', 'Our core services cover UK Standard Visitor, Spouse and Partner, and Student visas.'],
  ['Can you assess my circumstances before I apply?', 'Yes. An initial enquiry lets you share your plans so we can discuss what kind of support may suit your situation.'],
  ['Can you help if I have previously been refused a visa?', 'Mention the previous refusal when you get in touch. The circumstances and reasons for the decision help determine what support is appropriate.'],
  ['Do you guarantee visa approval?', 'Visa decisions are made by UK Visas and Immigration (UKVI). Our role is to help you understand the process and prepare your application.'],
  ['What documents will I need?', 'The documents depend on the visa route and your circumstances. We help you understand which evidence is relevant to your application.'],
  ['How do I get started?', 'Choose Enquire on WhatsApp in the Contact section and tell us which visa route you are considering and what you would like help with.'],
];
