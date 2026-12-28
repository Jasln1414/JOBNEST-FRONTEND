import * as Yup from 'yup';
import emailRule from './emailRule';

export const initialValues={
    username:"",
    email:"",
    password:"",
    confirm_password:""
  }

  export const SignupSchema = Yup.object().shape({
    username: Yup.string()
                .min(3,'Too Short!')
                .matches(/^[A-Z][a-zA-Z]/,'First letter should be a capital')
                .max(100,'Too Long!')
                .required('Required'),
    email: emailRule()
                .required('Required'),

    password: Yup.string()
                .min(8,'Password should be at least 8 characters')
                .matches(/[A-Z]/,'Password should have at least one uppercase')
                .matches(/[a-z]/,'Password should have at least one lowercase')
                .matches(/[0-9]/,'Password should have at least one number')
                .matches(/[!@#$%^&*]/,'Password should have at least one special character')
                .required('Required'),
    confirm_password: Yup.string()
                .oneOf([Yup.ref('password'),null],'Password must match')
                .required('Required')
  });