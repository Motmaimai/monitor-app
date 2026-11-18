export const columnKey = (column, index) => String(column.key || (Array.isArray(column.dataIndex) ? column.dataIndex.join('.') : column.dataIndex) || index);
export function loadHidden(entity) {
  try { const value = JSON.parse(localStorage.getItem(`admin-columns-${entity}`) || '[]'); return Array.isArray(value) ? value.filter((key) => typeof key === 'string') : []; }
  catch { return []; }
}
export function listOptions(pagination = {}) {
  const page = Number(pagination.current), items = Number(pagination.pageSize);
  return { page: Number.isInteger(page) && page > 0 ? page : 1, items: [10, 20, 50, 100].includes(items) ? items : 20 };
}
export function roleActions(role) {
  return {
    create: ['admin', 'staffAdmin', 'staff', 'createOnly'].includes(role),
    edit: ['admin', 'staffAdmin', 'staff'].includes(role),
    delete: ['admin', 'staffAdmin'].includes(role),
    password: role === 'admin',
  };
}
