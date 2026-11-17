const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { test } = require('node:test');
const { transformSync } = require('esbuild');

function loadExporter() {
  const calls = [];
  class Excel {
    addSheet(value) { calls.push(['sheet', value]); return this; }
    addColumns(value) { calls.push(['columns', value]); return this; }
    addDataSource(value, options) { calls.push(['data', value, options]); return this; }
    saveAs(value) { calls.push(['filename', value]); return this; }
  }
  const code = transformSync(fs.readFileSync(path.join(__dirname, '../src/modules/DatabaseModule/tableHistoryExcel.js'), 'utf8'), { format: 'cjs' }).code;
  const context = vm.createContext({ module: { exports: {} }, require: (name) => {
    if (name === 'antd-table-saveas-excel') return { Excel };
    if (name === '@/utils/helpers') return { formatDatetime: (value) => `date:${value}`, formatSizeUnits: (value) => `${value} bytes` };
    throw new Error(name);
  } });
  vm.runInContext(code, context);
  return { ...context.module.exports, calls };
}
test('Excel preserves the existing sheet, column order, title keys, options and filename', () => {
  const excel = loadExporter();
  const rows = [{ usedSpace: 10 }, { usedSpace: 8 }];
  const columns = excel.historyExcelColumns((key) => key, rows);
  assert.deepEqual(Array.from(columns, (column) => column.dataIndex), ['created', 'name', 'numberRow', 'totalSpace', 'usedSpace', 'status']);
  assert.deepEqual(Array.from(columns, (column) => column.title), ['created', 'table_name', 'numberRow', 'totalSpace', 'usedSpace', 'status']);
  assert.equal(columns[2].render(20), '20');
  assert.equal(columns[5].hidden, true);
  assert.equal(columns[3].render(2), '2048 bytes');
  assert.equal(columns[5].render(null, rows[0], 0), '+2048 bytes');
  excel.exportHistoryPage(columns, rows);
  assert.equal(excel.calls[0][1], 'table-history');
  assert.equal(excel.calls[2][1], rows);
  assert.equal(excel.calls[2][2].str2Percent, true);
  assert.equal(excel.calls[3][1], 'table-history.xlsx');
});
test('empty pages do not create a misleading empty Excel file', () => {
  const excel = loadExporter();
  excel.exportHistoryPage([], []);
  assert.equal(excel.calls.length, 0);
});
