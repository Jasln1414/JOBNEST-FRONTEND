import { API_URL } from './config';
import axios from "axios"
import { announceLocalCode } from '../utils/localCode';
export const BaseUrl = API_URL

export const BaseApi = axios.create({
    baseURL:BaseUrl,
    timeout:20000,
})

BaseApi.interceptors.response.use(announceLocalCode);
