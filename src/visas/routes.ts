import { brand, services } from '../content';

interface GuideSection {
  title: string;
  intro: string;
  items?: string[];
  links: { label: string; url: string }[];
}

interface VisaGuide {
  path: string;
  title: string;
  description: string;
  intro: string;
  facts: [string, string][];
  eligibility: GuideSection;
  documents: GuideSection;
  application: GuideSection;
  faqs: [string, string][];
}

const processing = { label: 'UKVI processing times for applications outside the UK', url: 'https://www.gov.uk/guidance/visa-processing-times-applications-outside-the-uk' };
const tb = { label: 'Check the UK visa TB test requirements', url: 'https://www.gov.uk/tb-test-visa' };

export type VisaRoute = (typeof services)[number]['id'];

export const visaGuides: Record<VisaRoute, VisaGuide> = {
  visitor: {
    path: '/resources/uk-visitor-visa/',
    title: 'UK Standard Visitor visa',
    description: 'Applying for a UK visitor visa from Kenya? Learn who qualifies, how to show you can fund your trip and which supporting documents to prepare.',
    intro: 'Planning a holiday, visiting family or attending a business meeting? Find out what the UK Standard Visitor route allows and how to prepare an application from Kenya.',
    facts: [['For', 'Holidays, family visits and other permitted activities'], ['Typical stay', 'Up to 6 months'], ['Earliest you can apply', '3 months before travel']],
    eligibility: {
      title: 'Who can apply for a UK visitor visa?',
      intro: 'Kenyan passport holders generally need a visa before travelling to the UK for a visit. Check that your plans fit the Standard Visitor route before you apply.',
      items: [
        'Explain why you are visiting, what you plan to do and how long you intend to stay.',
        'Show how you or your sponsor will cover the trip, including the return or onward journey.',
        'Show why you expect to leave at the end of the visit. Work, studies or other commitments can help explain your plans.',
      ],
      links: [
        { label: 'Standard Visitor eligibility and permitted activities', url: 'https://www.gov.uk/standard-visitor' },
        { label: 'Check if you need a UK visa', url: 'https://www.gov.uk/check-uk-visa' },
      ],
    },
    documents: {
      title: 'UK visitor visa documents',
      intro: 'Start with a passport or travel document valid for your whole stay. Choose supporting evidence that explains the purpose, cost and timing of your specific visit.',
      items: [
        'Trip details, including intended dates and where you plan to stay.',
        'Financial records that explain how you will pay for the visit and where the money comes from.',
        'Evidence of commitments outside the UK, such as a letter confirming employment or enrolment, where relevant.',
        'If someone is paying for your trip or hosting you, evidence of your relationship and what they will provide. Include evidence that they can provide the support they offer.',
      ],
      links: [{ label: 'UKVI guide to visitor supporting documents', url: 'https://www.gov.uk/government/publications/visitor-visa-guide-to-supporting-documents/guide-to-supporting-documents-visiting-the-uk' }],
    },
    application: {
      title: 'Applying for a visitor visa from Kenya',
      intro: 'Apply online before travelling. You will pay the visa fee and book an appointment at a visa application centre to prove your identity. Check the current fees and allow time for both the appointment and the decision.',
      links: [
        { label: 'Standard Visitor application and fees', url: 'https://www.gov.uk/standard-visitor/apply-standard-visitor-visa' },
        processing,
      ],
    },
    faqs: [
      ['Is there a minimum bank balance for a UK visitor visa?', 'There is no fixed minimum balance for a Standard Visitor. The money available should make sense for your trip costs, commitments and who is paying.'],
      ['Can family in the UK sponsor my visit?', 'Yes. A family member can offer accommodation or pay for some or all of the visit. You will still need to explain your own circumstances, including why you will leave after the visit.'],
      ['Can I use a Standard Visitor visa to live with my partner?', 'A Standard Visitor visa is for temporary visits. If you intend to make your home in the UK with an eligible partner, check the family visa route.'],
    ],
  },
  student: {
    path: '/resources/uk-student-visa/',
    title: 'UK Student visa',
    description: 'Applying for a UK Student visa from Kenya? Understand your CAS, financial evidence, English requirement and application timeline.',
    intro: 'If you plan to study in the UK, start with your course offer and work back from your start date. Here is what to check about your sponsor, funds and documents before applying from Kenya.',
    facts: [['For', 'Eligible courses with a licensed student sponsor'], ['Before you apply', 'Get your CAS reference'], ['Earliest you can apply from abroad', '6 months before your course starts']],
    eligibility: {
      title: 'Who can apply for a UK Student visa?',
      intro: 'The Student route is available from age 16 for eligible courses. You need an unconditional offer from a licensed student sponsor and a Confirmation of Acceptance for Studies (CAS) from that sponsor.',
      items: [
        'Check how you will meet the English language requirement. The evidence depends on your course level and circumstances.',
        'Work out the eligible course fees and living costs you must cover. The living-cost calculation depends on whether you study in London.',
        'If you are 16 or 17, prepare the required consent from your parent or legal guardian and check whether the Child Student route would suit your course.',
      ],
      links: [
        { label: 'Student visa eligibility and application dates', url: 'https://www.gov.uk/student-visa' },
        { label: 'Eligible courses and the CAS', url: 'https://www.gov.uk/student-visa/course' },
        { label: 'Student visa English requirements', url: 'https://www.gov.uk/student-visa/knowledge-of-english' },
      ],
    },
    documents: {
      title: 'UK Student visa documents',
      intro: 'Start with your valid passport and CAS reference. Check your name and course details, and check how the CAS records your course fees and payments.',
      items: [
        'Financial evidence where required. Check which funds you can use, whose account can hold them and what evidence you need for a student loan or official sponsorship.',
        'If you are relying on cash funds, these usually need to be held for 28 consecutive days. The final day must fall within 31 days before you apply.',
        'Depending on your circumstances, prepare a TB certificate, an Academic Technology Approval Scheme (ATAS) certificate for a course that requires it, or written consent from a recent financial sponsor.',
      ],
      links: [
        { label: 'Current maintenance amounts and financial evidence rules', url: 'https://www.gov.uk/student-visa/money' },
        { label: 'Using a parent’s funds or other student financial evidence', url: 'https://www.gov.uk/guidance/financial-evidence-for-student-and-child-student-route-applicants' },
        { label: 'Official Student visa document checklist', url: 'https://www.gov.uk/student-visa/documents-you-must-provide' },
        tb,
      ],
    },
    application: {
      title: 'Applying for a Student visa from Kenya',
      intro: 'Once you have your CAS and evidence ready, apply online. Budget for the visa fee and any immigration health surcharge, and follow the instructions to prove your identity. Factor in the time it takes to gather documents before your course starts.',
      links: [
        { label: 'How to apply for a Student visa from outside the UK', url: 'https://www.gov.uk/student-visa/apply-online' },
        { label: 'Student visa rules for partners and children', url: 'https://www.gov.uk/student-visa/family-members' },
        processing,
      ],
    },
    faqs: [
      ['Can I apply using only my university offer letter?', 'You need a CAS reference from your licensed student sponsor before applying. Ask the sponsor when it will issue your CAS and what it needs from you first.'],
      ['Can I use a parent’s bank account for my Student visa?', 'You may be able to use a parent’s funds. Check the rules on eligible accounts and be ready to provide proof of your relationship and written permission to use the money.'],
      ['Can my partner or children come with me?', 'Dependant eligibility is limited. Check the rules for your course type, start date and sponsorship before making plans for your family.'],
    ],
  },
  partner: {
    path: '/resources/uk-spouse-visa/',
    title: 'UK Spouse and Partner visa',
    description: 'Applying for a UK spouse or partner visa from Kenya? Learn about sponsor status, relationship evidence, finances and the family visa application.',
    intro: 'If you plan to live in the UK with your spouse or partner, the family visa route may fit your circumstances. Start by checking your partner’s status and what you need to show about your relationship, finances and home in the UK.',
    facts: [['For', 'Joining an eligible spouse or partner in the UK'], ['Minimum age', 'Both partners must be 18 or over'], ['If applying from abroad', 'Use the family visa application']],
    eligibility: {
      title: 'Who can apply for a UK spouse or partner visa?',
      intro: 'Your partner must have a status that qualifies under the family visa rules. Examples include being a British or Irish citizen or having settled status. You must plan to live together in the UK.',
      items: [
        'If you are married or in a civil partnership, check that it is recognised in the UK. Unmarried partners can qualify under separate relationship rules.',
        'Check which financial rules apply to you. The evidence depends on the source of income or savings, and different rules can apply to some extensions and to partners receiving certain benefits.',
        'Check how you will meet the English language and accommodation requirements, including any applicable English exemption.',
      ],
      links: [
        { label: 'Family visa eligibility for a partner or spouse', url: 'https://www.gov.uk/uk-family-visa/partner-spouse' },
        { label: 'Current family visa financial requirements', url: 'https://www.gov.uk/uk-family-visa/proof-income-partner' },
        { label: 'Family visa English requirements', url: 'https://www.gov.uk/uk-family-visa/knowledge-of-english' },
      ],
    },
    documents: {
      title: 'UK spouse visa documents',
      intro: 'Prepare your passport and proof of your partner’s status. The rest of your evidence should reflect the relationship and financial circumstances you describe in your application.',
      items: [
        'If relevant, a marriage or civil partnership certificate and evidence that previous marriages or civil partnerships ended.',
        'Evidence of your ongoing relationship, such as shared bills or tenancy records. If you live apart, gather evidence that explains why and shows how you keep in touch or support each other.',
        'Financial records for the category you rely on. For example, employment evidence can include payslips, corresponding bank statements and an employer letter.',
        'Evidence of where you will live in the UK, plus any English evidence, TB certificate and certified translations required for your application.',
      ],
      links: [
        { label: 'Family visa information and evidence', url: 'https://www.gov.uk/uk-family-visa/provide-information' },
        tb,
      ],
    },
    application: {
      title: 'Applying for a spouse visa from Kenya',
      intro: 'Use the application for a partner or spouse applying from outside the UK. Check the visa fee and any immigration health surcharge before applying. Follow the instructions to provide your evidence and prove your identity.',
      links: [
        { label: 'Official application for partners and spouses', url: 'https://www.gov.uk/uk-family-visa/partner-spouse' },
        { label: 'Marriage Visitor visa overview', url: 'https://www.gov.uk/marriage-visa' },
        processing,
      ],
    },
    faqs: [
      ['Can I apply if we are unmarried or living apart?', 'Possibly. An unmarried partner generally needs to show a relationship of at least two years. If you have not been able to live together, explain the circumstances and show that your relationship has continued.'],
      ['Can we rely on savings for a spouse visa?', 'Eligible cash savings may count towards or meet the financial requirement. Check the rules for the amount, ownership and how long the savings have been held.'],
      ['Does a UK marriage visit use the spouse visa route?', 'If you plan to marry or form a civil partnership in the UK and leave after the ceremony, check the Marriage Visitor visa. If you plan to settle in the UK after marrying there, check the fiancé, fiancée or proposed civil partner category.'],
    ],
  },
};

export type VisaPageData = { kind: 'visa'; route: VisaRoute };

export function createVisaPages() {
  return services.map(({ id: route, photo }) => {
    const { path, title: name, description } = visaGuides[route];
    const page: VisaPageData = { kind: 'visa', route };
    return { path, page, name, title: `${name} from Kenya | ${brand}`, description, image: photo };
  });
}
