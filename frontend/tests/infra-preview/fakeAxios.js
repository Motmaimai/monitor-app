// Used only by build-file-preview.mjs. No network calls or production imports.
import fixtureData from './fixtureData.js';
const axios = {
  defaults: { headers: { common: {} } },
  async get(url, { signal } = {}) {
    if (signal?.aborted) throw new Error('Cancelled');
    const data = fixtureData(url);
    if (!data.success) throw new Error('No test fixture');
    return { data };
  },
  async post() { throw new Error('Read-only test fixture'); },
  async patch() { throw new Error('Read-only test fixture'); },
};
export default axios;
