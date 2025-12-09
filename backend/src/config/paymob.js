const axios = require('axios');

const paymobClient = axios.create({
  baseURL: 'https://accept.paymob.com/api',
  timeout: 10000,
});

module.exports = paymobClient;
