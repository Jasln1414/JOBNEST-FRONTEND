// One place for how an application status is named and explained, on every page.
const STATUSES = {
  'Application Send': {
    label: 'Applied', tone: 'info', stage: 0,
    meaning: 'Your application reached the employer.',
    next: 'The employer will open it. You do not need to do anything now.',
  },
  'Application Viewed': {
    label: 'Viewed', tone: 'info', stage: 1,
    meaning: 'The employer opened your application.',
    next: 'They may read your resume next. Keep your profile up to date.',
  },
  'Resume Viewed': {
    label: 'Resume read', tone: 'info', stage: 1,
    meaning: 'The employer opened your resume.',
    next: 'You will hear here if you are shortlisted.',
  },
  Pending: {
    label: 'In review', tone: 'wait', stage: 1,
    meaning: 'The employer is still deciding.',
    next: 'You will get a notification when there is news.',
  },
  ShortListed: {
    label: 'Shortlisted', tone: 'good', stage: 2,
    meaning: 'Good news! You are among the candidates the employer prefers.',
    next: 'The employer may invite you to an interview. You can ask questions in the chat.',
  },
  'Interview Scheduled': {
    label: 'Interview', tone: 'good', stage: 3,
    meaning: 'You are invited to an interview.',
    next: 'Open Interviews to see the time. The room opens 10 minutes before the start.',
  },
  'Interview Cancelled': {
    label: 'Interview cancelled', tone: 'wait', stage: 3,
    meaning: 'The employer cancelled the interview.',
    next: 'They may offer a new time. You can ask in the chat.',
  },
  Accepted: {
    label: 'Selected', tone: 'good', stage: 4,
    meaning: 'Congratulations! The employer chose you for this job.',
    next: 'The employer will contact you about the next steps.',
  },
  Rejected: {
    label: 'Not selected', tone: 'bad', stage: 4,
    meaning: 'The employer chose another candidate this time.',
    next: 'Keep going: look at similar jobs, or use the resume check before you apply again.',
  },
};

export const STAGES = ['Applied', 'Viewed', 'Shortlisted', 'Interview', 'Result'];

export const statusInfo = (status) =>
  STATUSES[status] || { label: status || 'Applied', tone: 'info', stage: 0, meaning: '', next: '' };

export const dateTimeText = (value) =>
  new Date(value).toLocaleString(undefined, { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
