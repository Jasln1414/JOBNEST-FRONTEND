import * as Yup from 'yup';
import emailRule from './emailRule';

export const initialValues={
    email :"",
    password:""
}

export const LoginSchema = Yup.object().shape({
    email: emailRule()
        .required('Required'),
    
    password: Yup.string()
        .min(8,'Password should be at least 8 characters')
        .matches(/[A-Z]/,'Password should have at least one uppercase')
        .matches(/[a-z]/,'Password should have at least one lowercase')
        .matches(/[0-9]/,'Password should have at least one number')
        .matches(/[!@#$%^&*]/,'Password should have at least one special character')
        .required('Required'),
})