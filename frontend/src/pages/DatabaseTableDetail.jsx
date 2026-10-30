import { Navigate, useParams } from 'react-router-dom';
import TableDetailPage from '@/modules/DatabaseModule/TableDetailPage';
import { tablePath } from '@/modules/DatabaseModule/paths';

export default function DatabaseTableDetail() {
  return <TableDetailPage />;
}

/** URL cũ /database-info/table-name/:tableName -> /database/tables/:name */
export function LegacyTableRedirect() {
  const { tableName } = useParams();
  return <Navigate to={tablePath(tableName)} replace />;
}
