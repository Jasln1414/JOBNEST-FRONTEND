export const QUESTION_TYPES = [
  { value: 'TEXT', label: 'Written answer', hint: 'The candidate explains in their own words.' },
  { value: 'SINGLE', label: 'Choose one', hint: 'The candidate picks one of your options.' },
  { value: 'MULTIPLE', label: 'Choose several', hint: 'The candidate picks all options that fit.' },
  { value: 'YES_NO', label: 'Yes or no', hint: 'A quick answer.' },
  { value: 'NUMBER', label: 'Number', hint: 'For example years or an amount.' },
];

export const MAX_OPTIONS = 10;
export const MAX_QUESTIONS = 15;

export const hasOptions = (type) => type === 'SINGLE' || type === 'MULTIPLE';

export const newQuestion = (fields = {}) =>
  ({ text: '', question_type: 'TEXT', options: ['', ''], help_text: '', required: true, ...fields });

// Ready-made questions that suit most jobs
export const SUGGESTIONS = [
  newQuestion({ text: 'How many years of experience do you have in this work?', question_type: 'NUMBER' }),
  newQuestion({ text: 'When can you start?', question_type: 'SINGLE', options: ['Immediately', 'Within 15 days', 'Within 1 month', 'Later than 1 month'] }),
  newQuestion({ text: 'Are you willing to relocate?', question_type: 'YES_NO' }),
  newQuestion({ text: 'Describe a project or task you are proud of.', help_text: 'What was the problem, what did you do, and what was the result?' }),
];

export const cleanOptions = (options = []) =>
  [...new Set(options.map((option) => option.replace(/\s+/g, ' ').trim()).filter(Boolean))];

export const questionProblem = ({ text, question_type, options }) => {
  if (!text.trim()) return 'Write the question, or remove it.';
  if (hasOptions(question_type) && cleanOptions(options).length < 2) return 'Give at least two different options.';
  return '';
};

// What the server expects
export const questionData = ({ text, question_type, options, help_text, required }) => ({
  text: text.trim(),
  question_type,
  options: hasOptions(question_type) ? cleanOptions(options) : [],
  help_text: help_text.trim(),
  required,
});

export const typeLabel = (type) => QUESTION_TYPES.find(({ value }) => value === type)?.label || 'Written answer';
