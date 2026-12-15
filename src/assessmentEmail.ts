export function assessmentEmail(data: FormData, recipient: string, topic?: string) {
  const field = (name: string) => String(data.get(name) ?? '').trim() || 'Not provided';
  const rows = [
    ['Full name', field('Name')],
    ['Email', field('Email')],
    ['Phone', field('Phone')],
    ...(topic ? [['Service', topic]] : []),
    ['Application type', field('Application')],
    ['Travel date', field('Travel date')],
    ['Reason for travelling', field('Purpose')],
    ['Circumstances', data.getAll('Circumstances').join('\n') || 'None selected'],
    ['Message', field('Message')],
  ];
  const subject = 'UK visa assessment - ' + field('Application').replace(/[\r\n]/g, ' ');
  const body = rows.map(([label, value]) => label + ': ' + value)
    .join('\n\n').replace(/\r?\n/g, '\r\n');
  const href = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  return { rows, body, href };
}
