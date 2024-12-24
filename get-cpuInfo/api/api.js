const axios = require('axios').default;
require('dotenv').config();

exports.get = (url, data = null) => {
    return axios.get(`${process.env.API_URL}/${url}`, data);
}

exports.post = (url, data = null) => {
    return axios.post(`${process.env.API_URL}/${url}`, data);
}

exports.put = (url, data = null) => {
    return axios.put(`${process.env.API_URL}/${url}`, data);
}

exports.delete = (url, data = null) => {
    return axios.delete(`${process.env.API_URL}/${url}`, data);
}