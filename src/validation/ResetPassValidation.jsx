import * as Yup from 'yup';

export const initialValues = {
    password:"",
    confirm_password:"",
}

export const ResetPasswordSchema = Yup.object().shape({
    password:Yup.string()
        .min(8,'Password should be at least 8 characters')
        .matches(/[A-Z]/,'Password should have at least one uppercase')
        .matches(/[a-z]/,'Password should have at least one lowercase')
        .matches(/[0-9]/,'Password should have at least one number')
        .matches(/[!@#$%^&*]/,'Password should have at least one special character')
        .required('Required'),
    confirm_password: Yup.string()
        .oneOf([Yup.ref('password'),null],'Password must match')
        .required('Required')
})