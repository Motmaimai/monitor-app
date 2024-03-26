import { useEffect } from 'react';
import { List, Modal } from 'antd';

import { useDispatch, useSelector } from 'react-redux';

import useLanguage from '@/locale/useLanguage';
import { selectListAllItem } from '@/redux/monitor/selectors';

export default function ProgramListModal({ config }) {
  const translate = useLanguage();
  let { entity, modalTitle = translate('delete_confirmation') } = config;
  const dispatch = useDispatch();
  const { result: listAll, isLoading, isSuccess } = useSelector(selectListAllItem);

  useEffect(() => {
    console.log('listAll : ', listAll);
  }, [listAll]);

  const handleOk = () => {};
  const handleCancel = () => {};
  return (
    <Modal
      title={modalTitle}
      open={isSuccess}
      onOk={handleOk}
      onCancel={handleCancel}
      confirmLoading={isLoading}
      width={1000}
    >
      <List
        itemLayout="vertical"
        size="large"
        pagination={{
          onChange: (page) => {
            console.log(page);
          },
          pageSize: 3,
        }}
        dataSource={data}
        footer={
          <div>
            <b>List program </b> footer part
          </div>
        }
        renderItem={(item) => (
          <List.Item key={item.title} actions={[<a key="list-loadmore-edit">Uninstall</a>]}>
            <List.Item.Meta
              title={<a href={item.href}>{item.title}</a>}
              description={item.description}
            />
            {item.content}
          </List.Item>
        )}
      />
    </Modal>
  );
}

const data = Array.from({
  length: 23,
}).map((_, i) => ({
  title: `ant design part ${i}`,
}));
