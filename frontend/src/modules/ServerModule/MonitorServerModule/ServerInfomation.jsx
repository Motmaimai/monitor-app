import { Card, Col, Row, Table } from 'antd';
import React, { useEffect, useRef, useState } from 'react';
import useLanguage from '@/locale/useLanguage';
import { formatDatetime } from '@/utils/helpers';

export default function ServerInformation({ selectedItem }) {
  const translate = useLanguage();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(false);
  }, [selectedItem]);

  return (
    <Card
      loading={loading}
      title={translate('server_information')}
      bordered={false}
      style={{ width: '100%', margin: '10px 0px 10px 0px' }}
    >
      <div>
        {translate('server')} : {selectedItem?.ip4}
      </div>
      <div>
        {translate('part')} : {selectedItem?.part?.name}
      </div>
      <div>
        {translate('created')} : {formatDatetime(selectedItem?.created)}
      </div>
    </Card>
  );
}
