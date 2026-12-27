import * as Yup from 'yup';
import { SALARY, yearlySalary } from '../utils/salary';

const SALARY_HELP = 'Write the salary like ₹4 LPA, ₹20K, ₹20,000/month or $20/hour';
const MAX_SALARY_TEXT = 20; // "from-to" as stored by the server

// "₹20000/month" to "₹30000/month" is stored as "₹20000-₹30000/month" when the full text does not fit.
export const salaryRange = ({ saleryfrom, saleryto }) => {
  const [from, to] = [saleryfrom, saleryto].map((salary) => salary.trim().replace(/,/g, ''));
  const [unit] = to.match(/\/.*$/) || [''];
  const tooLong = `${from}-${to}`.length > MAX_SALARY_TEXT;
  return tooLong && unit && from.endsWith(unit) ? `${from.slice(0, -unit.length)}-${to}` : `${from}-${to}`;
};

export const tidyTitle = (title) => {
  const text = title.trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
};

export const initialValue = {
  title: "",
  location: "",
  saleryfrom: "", // e.g., "₹4 LPA" or "$20/hour"
  saleryto: "",   // e.g., "₹6 LPA" or "$30/hour"
  applyBefore: "",
  experience: "",
  jobmode: "",
  jobtype: "",
  about: "",
  responsibility: ""
};

export const PostJobValidationSchema = Yup.object().shape({
  // title: Yup.string()
  //   .required('Title is required')
  //   .matches(/^[A-Z]/, 'Start with an uppercase letter'),
  // title: Yup.string()
  // .required('Title is required')
  // .matches(/^[A-Z]/, 'Title must start with an uppercase letter')
  // .min(5, 'Title must be at least 5 characters')
  // .max(100, 'Title must be less than 150 characters'),
  // // .matches(/^[A-Za-z0-9\s]+$/, 'Title can only contain letters, numbers, and spaces')
  // // .notOneOf(['Job', 'Post', 'New'], 'Title cannot be a generic word like "Job", "Post", or "New"'),
  title: Yup.string()
  .trim()
  .required('Title is required')
  .min(5, 'Title must be at least 5 characters')
  .max(60, 'Title must be at most 60 characters')
  .matches(/^[A-Za-z0-9\s\-.,/&()+#]+$/, 'Title can only contain letters, numbers, spaces and - . , / & ( ) + #')  // Allowing specific special characters
  .notOneOf(['Job', 'Post', 'New'], 'Title cannot be a generic word like "Job", "Post", or "New"'),


  location: Yup.string()
    .required('Location is required')
    .max(100, 'Location must be at most 100 characters')
    .matches(/^[a-zA-Z0-9\s,.-]*$/, 'Location can only contain letters, numbers, spaces, commas, periods, and hyphens'),
  saleryfrom: Yup.string()
    .trim()
    .required('Salary from is required')
    .matches(SALARY, SALARY_HELP)
    .test('positive', 'Salary from must be greater than 0', value => !SALARY.test(value || '') || yearlySalary(value) > 0),
  saleryto: Yup.string()
    .trim()
    .required('Salary to is required')
    .matches(SALARY, SALARY_HELP)
    .test('short-enough', 'These salaries are too long together. Use a short form such as ₹20K or ₹4 LPA', function (value) {
      const { saleryfrom } = this.parent;
      return !saleryfrom || !value || salaryRange({ saleryfrom, saleryto: value }).length <= MAX_SALARY_TEXT;
    })
    .test('greater-than-from', 'Must be greater than Salary from',
      function (value) {
        const saleryfrom = this.parent.saleryfrom;
        if (!saleryfrom || !value) return true;
        return yearlySalary(value) > yearlySalary(saleryfrom);
      }),
  applyBefore: Yup.date()
    .required('Apply before date is required')
    .min(new Date(), 'Apply before date must be in the future'),
  experience: Yup.string().required('Experience is required'),
  jobmode: Yup.string().required('Job mode is required'),
  jobtype: Yup.string().required('Job type is required'),
  about: Yup.string()
    .required('About is required')
    .min(20, 'About must be at least 20 characters')
    .max(5000, 'About must be less than 5000 characters'),
  responsibility: Yup.string()
    .required('Responsibilities are required')
    .min(20, 'Responsibilities must be at least 20 characters')
    .max(5000, 'Responsibilities must be less than 5000 characters')
});