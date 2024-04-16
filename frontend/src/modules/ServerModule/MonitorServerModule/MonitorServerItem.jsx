import React, { useEffect, useRef, useState } from 'react';
import useLanguage from '@/locale/useLanguage';
import { useDispatch } from 'react-redux';
import ServerInformation from './ServerInfomation';
import ProcessTable from './ProcessTable';

export default function MonitorServerItem({ config, selectedItem }) {
  const translate = useLanguage();
  const dispatch = useDispatch();
  const { entity, ENTITY_NAME } = config;

  useEffect(() => {
    if (selectedItem) {
      console.log('selectedItem : ', selectedItem);
    }
  }, [selectedItem]);

  return (
    <>
      <ServerInformation selectedItem={selectedItem} />
      <ProcessTable selectedItem={selectedItem} />
    </>
  );
}
