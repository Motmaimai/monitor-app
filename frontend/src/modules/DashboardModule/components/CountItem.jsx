import React, { useEffect, useState, useId } from 'react';
import { Card, Progress } from 'antd';
import { request } from '@/request';
import { generate as uniqueId } from 'shortid';

export default function CountItem({ entity = 'device' }) {
  const [parts, setParts] = useState([]);
  const [total, setTotal] = useState();

  const id = useId();

  const listAllParts = () => {
    let url = `/part/listAll`;
    request.get({ entity: url }).then((response) => {
      setParts(response.result);
    });
  };

  const listAll = () => {
    let url = `${entity}/listAll`;
    request.get({ entity: url }).then((response) => {
      setTotal(response.result?.length ? response.result.length : 0);
    });
  };

  useEffect(() => {
    listAllParts();
    listAll();
  }, [entity]);

  return (
    <Card title={`${entity} (${total})`.toUpperCase()} bordered={false}>
      {parts.map((item, i) => {
        return <CountPart entity={entity} total={total} part={item} key={uniqueId()} />;
      })}
    </Card>
  );
}

function CountPart({ entity, total, part }) {
  const [count, setCount] = useState();

  useEffect(() => {
    let url = `${entity}/countPart/${part._id}`;
    request.get({ entity: url }).then((response) => {
      setCount(response.result?.length ? response.result.length : 0);
    });
  }, [entity]);

  return (
    <p>
      Part : {part.name} ({count}){' '}
      <Progress key={uniqueId()} percent={Math.ceil((count / total) * 100)} />
    </p>
  );
}
