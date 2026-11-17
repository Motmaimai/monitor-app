import { Button, Col, Form, Input, Row, Select, Space } from 'antd';
import { DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import useLanguage from '@/locale/useLanguage';
import snmpType from '@/utils/snmpType';
import colSpan from '@/utils/colSpan';

const defaults = [
  { oid: '1.3.6.1.2.1.1.1.0', type: 'string', description: 'System Description', config: [], width: 12, order: 1 },
  { oid: '1.3.6.1.2.1.1.3.0', type: 'timetick', description: 'System Up Time', config: [], width: 12, order: 2 },
];
export default function SnmpOidEditor() {
  const t = useLanguage();
  return <Form.List name="mib_tree" initialValue={defaults}>{(fields, { add, remove }) => <>
    {fields.map((field, index) => <OidRow key={field.key} field={field} index={index} remove={remove} />)}
    <Button className="infra-mib-add" type="dashed" block icon={<PlusOutlined />} onClick={() => add({ type: 'string', width: 1, config: [] })}>{t('add_field')}</Button>
  </>}</Form.List>;
}
function OidRow({ field, index, remove }) {
  const t = useLanguage();
  return <div className="infra-mib-row">
    <div className="infra-mib-row-heading"><strong>OID {index + 1}</strong><Button danger type="text" size="small" icon={<DeleteOutlined />} onClick={() => remove(field.name)} aria-label={`${t('delete')} OID ${index + 1}`}>{t('delete')}</Button></div>
    <Row gutter={[16, 0]}>
      <Col xs={24} md={12} xl={7}><Form.Item name={[field.name, 'oid']} label={t('oid')}><Input placeholder="1.3.6.1.2.1…" /></Form.Item></Col>
      <Col xs={24} md={12} xl={8}><Form.Item name={[field.name, 'description']} label={t('description')}><Input /></Form.Item></Col>
      <Col xs={24} sm={8} xl={3}><Form.Item name={[field.name, 'type']} label={t('type')} initialValue="string"><Select options={snmpType} /></Form.Item></Col>
      <Col xs={12} sm={8} xl={3}><Form.Item name={[field.name, 'width']} label={t('width')} initialValue={1}><Select options={colSpan} /></Form.Item></Col>
      <Col xs={12} sm={8} xl={3}><Form.Item name={[field.name, 'order']} label={t('order')}><Input type="number" /></Form.Item></Col>
    </Row>
    <Form.Item noStyle shouldUpdate={(previous, next) => previous.mib_tree?.[field.name]?.type !== next.mib_tree?.[field.name]?.type}>{({ getFieldValue }) => getFieldValue(['mib_tree', field.name, 'type']) === 'table' ? <div className="infra-mib-config"><Form.List name={[field.name, 'config']}>{(fields, { add, remove: removeColumn }) => <>
      {fields.map((column, columnIndex) => <div className="infra-mib-config-row" key={column.key}>
        <div className="infra-mib-row-heading"><Space><strong>{t('editor_table_column')} {columnIndex + 1}</strong></Space><Button type="text" danger size="small" icon={<DeleteOutlined />} onClick={() => removeColumn(column.name)} aria-label={`${t('delete')} ${t('editor_table_column')} ${columnIndex + 1}`} /></div>
        <Row gutter={[16, 0]}>{[['title', 'title'], ['dataIndex', 'dataIndex'], ['key', 'key']].map(([name, label]) => <Col xs={24} md={8} key={name}><Form.Item name={[column.name, name]} label={t(label)}><Input /></Form.Item></Col>)}<Col span={24}><Form.Item name={[column.name, 'render']} label={t('render')}><Input.TextArea rows={3} /></Form.Item></Col></Row>
      </div>)}
      <Button className="infra-mib-add" type="dashed" block icon={<PlusOutlined />} onClick={() => add()}>{t('editor_add_column')}</Button>
    </>}</Form.List></div> : null}</Form.Item>
  </div>;
}
