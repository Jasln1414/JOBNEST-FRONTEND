import * as Yup from 'yup';

// The same rule on every form, so an address that can sign up can also sign in.
const emailRule = () => Yup.string()
  .trim()
  .email('Invalid email')
  .matches(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, 'Invalid email');

export default emailRule;
