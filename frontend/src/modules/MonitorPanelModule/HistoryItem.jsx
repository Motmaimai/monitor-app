import { useState, useEffect, useLayoutEffect } from 'react';
import { Divider } from 'antd';

import { Button } from 'antd';
import { PageHeader } from '@ant-design/pro-layout';
import { CloseCircleOutlined } from '@ant-design/icons';
import useLanguage from '@/locale/useLanguage';
import { generate as uniqueId } from 'shortid';
import { useNavigate, useParams } from 'react-router-dom';

export default function HistoryItem({ config, HistoryView }) {
  const translate = useLanguage();
  const { entity, ENTITY_NAME } = config;
  const navigate = useNavigate();
  return (
    <>
      <PageHeader
        onBack={() => {
          navigate(`/${entity.toLowerCase()}`);
        }}
        title={`${ENTITY_NAME}`}
        // subTitle="This is cuurent erp page"
        extra={[
          <Button
            key={`${uniqueId()}`}
            onClick={() => {
              navigate(`/${entity.toLowerCase()}`);
            }}
            icon={<CloseCircleOutlined />}
          >
            {translate('Close')}
          </Button>,
        ]}
        style={{
          padding: '20px 0px',
        }}
      ></PageHeader>
      <Divider dashed />
      <div>
        <HistoryView config={config} />
      </div>
    </>
  );
}
