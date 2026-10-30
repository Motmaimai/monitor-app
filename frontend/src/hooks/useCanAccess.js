import { useSelector } from 'react-redux';
import { selectCurrentAdmin } from '@/redux/auth/selectors';
import { canAccess } from '@/apps/navigation';

/** Trả về hàm kiểm tra quyền vào một đường dẫn (khớp với phân quyền route hiện tại). */
export default function useCanAccess() {
  const { role } = useSelector(selectCurrentAdmin) || {};
  return (path) => !!path && canAccess(role, path);
}
