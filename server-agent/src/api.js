const axios = require('axios');
const config = require('./config');

function url(p) {
    return `${config.get().apiUrl}/${String(p).replace(/^\/+/, '')}`;
}

function opts() {
    return {
        timeout: config.get().requestTimeoutMs,
        ...(process.env.DATABASE_AGENT_KEY ? { headers: { 'x-database-agent-key': process.env.DATABASE_AGENT_KEY } } : {}),
    };
}

exports.get = (p) => axios.get(url(p), opts());
exports.post = (p, data) => axios.post(url(p), data, opts());
exports.url = url;
exports.isNotFound = (err) => !!(err && err.response && err.response.status === 404);
