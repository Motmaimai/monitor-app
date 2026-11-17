export const BASE_URL = `${(import.meta.env.VITE_BACKEND_SERVER || 'http://localhost:8001/').replace(/\/+$/, '')}/`;
export const API_BASE_URL = BASE_URL + 'api/';
export const DOWNLOAD_BASE_URL = BASE_URL + 'download/';
export const ACCESS_TOKEN_NAME = 'x-auth-token';

export const FILE_BASE_URL = import.meta.env.VITE_FILE_BASE_URL;
