export const DB_PATH = '/database';
export const TABLES_PATH = '/database/tables';
export const tablePath = (name) => `${TABLES_PATH}/${encodeURIComponent(name)}`;
