export const zohoAction = 'https://forms.zohopublic.eu/alvinnjengavisaad1/form/UKVisaAssessment/formperma/fiGgo8DVIwr1i3Smri4guUs7FZdP0wE3wfxTFmo5_Zo/htmlRecords/submit';

export const flags = [
  "I've had a visa refusal.",
  'I have a tight deadline.',
  'I have a complex immigration history or other exceptional circumstances.',
];

// Zoho expects English dd-MMM-yyyy. Keep the calendar date independent of time zone.
const months = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');

export function zohoFields(data: FormData): [string, string][] {
  const field = (name: string) => String(data.get(name) ?? '').trim();
  const [year, month, day] = field('Travel date').split('-');
  return [
    ['zf_referrer_name', ''],
    ['zf_redirect_url', ''],
    ['zc_gad', ''],
    ['SingleLine1', field('Name')],
    ['Email', field('Email')],
    ['SingleLine', field('Phone')],
    ['Dropdown', field('Application')],
    ['Date', day ? `${day}-${months[Number(month) - 1]}-${year}` : ''],
    ['MultiLine', field('Purpose')],
    ...data.getAll('Circumstances').map((value): [string, string] => ['Checkbox', String(value)]),
    ['MultiLine1', field('Message')],
  ];
}
