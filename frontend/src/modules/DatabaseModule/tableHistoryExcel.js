import { Excel } from 'antd-table-saveas-excel';
import { formatDatetime, formatSizeUnits } from '@/utils/helpers';

// Preserve the existing TableInfoModal workbook: sheet, column order, titles,
// formatters, conversion options and filename. Export only the displayed page.
export function historyExcelColumns(translate, rows) {
  return [
    { title: translate('created'), dataIndex: 'created', key: 'created', render: formatDatetime },
    { title: translate('table_name'), dataIndex: 'name', key: 'name' },
    { title: translate('numberRow'), dataIndex: 'numberRow', key: 'numberRow', render: (value) => value == null ? '' : value.toFixed(0) },
    { title: translate('totalSpace'), dataIndex: 'totalSpace', key: 'totalSpace', render: (value) => formatSizeUnits(value * 1024) },
    { title: translate('usedSpace'), dataIndex: 'usedSpace', key: 'usedSpace', render: (value) => formatSizeUnits(value * 1024) },
    { title: translate('status'), dataIndex: 'status', key: 'statusText', hidden: true, render: (_, record, index) => {
      let status = 'up';
      let between = 0;
      if (index < rows.length - 1) {
        const before = rows[index + 1];
        if (record.usedSpace < before.usedSpace) status = 'down';
        between = (record.usedSpace - before.usedSpace) * 1024;
      }
      return `${status === 'up' ? '+' : '-'}${formatSizeUnits(Math.abs(between))}`;
    } },
  ];
}

export function exportHistoryPage(columns, rows) {
  if (!rows.length) return;
  new Excel().addSheet('table-history').addColumns(columns)
    .addDataSource(rows, { str2Percent: true }).saveAs('table-history.xlsx');
}
