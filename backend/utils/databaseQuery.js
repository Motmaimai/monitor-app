const fail = (message) => { const error = new Error(message); error.status = 400; throw error; };

function text(value, field = 'q') {
  if (value == null || value === '') return '';
  if (typeof value !== 'string' || value.length > 160) fail(`Invalid ${field}`);
  return value.trim();
}
function integer(value, fallback, maximum) {
  if (value == null || value === '') return fallback;
  if (!['string', 'number'].includes(typeof value)) fail('Invalid pagination');
  const number = Number(value);
  if (!Number.isSafeInteger(number) || number < 1 || number > maximum) fail('Invalid pagination');
  return number;
}
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function options(query, fields, defaultSort = 'created') {
  const page = integer(query.page, 1, 1000000);
  // Legacy monitor clients assume 10 rows when they only send a table name.
  const limit = integer(query.items ?? query.limit, 10, 100);
  const sortBy = text(query.sortBy) || defaultSort;
  if (!fields.includes(sortBy)) fail('Invalid sort field');
  const order = query.order || 'desc';
  if (!['asc', 'desc'].includes(order)) fail('Invalid sort order');
  return { page, limit, skip: (page - 1) * limit, sort: { [sortBy]: order === 'asc' ? 1 : -1, _id: 1 } };
}
function range(query) {
  let start = query.start, end = query.end;
  if (query.created != null) {
    if (!Array.isArray(query.created) || query.created.length !== 2) fail('Invalid date range');
    [start, end] = query.created.map((value) => Number(value));
  }
  const result = {};
  for (const [key, value] of [['$gte', start], ['$lte', end]]) {
    if (value == null || value === '') continue;
    if (typeof value !== 'string' && typeof value !== 'number') fail('Invalid date');
    const date = new Date(value);
    if (!Number.isFinite(date.getTime())) fail('Invalid date');
    result[key] = date;
  }
  if (result.$gte && result.$lte && result.$gte > result.$lte) fail('Invalid date range');
  return Object.keys(result).length ? result : null;
}
const pagination = (opts, count) => ({ page: opts.page, limit: opts.limit, count, total: count, pages: Math.ceil(count / opts.limit) });
module.exports = { text, options, range, escapeRegex, pagination, fail };
