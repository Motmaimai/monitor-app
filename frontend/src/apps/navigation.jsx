import {
  DashboardOutlined,
  DeploymentUnitOutlined,
  DesktopOutlined,
  SlidersOutlined,
  WindowsOutlined,
  VideoCameraOutlined,
  DatabaseOutlined,
  CloudServerOutlined,
  ThunderboltOutlined,
  ApartmentOutlined,
  ClusterOutlined,
  TableOutlined,
  HistoryOutlined,
  InfoCircleOutlined,
  PictureOutlined,
  TeamOutlined,
  UserOutlined,
  AlertOutlined,
  SettingOutlined,
  MailOutlined,
  ControlOutlined,
  BarChartOutlined,
  NotificationOutlined,
  UnorderedListOutlined,
} from '@ant-design/icons';
import rolesDef from '@/utils/rolesDef';

// Cấu hình điều hướng dùng chung cho Sidebar và Breadcrumb.
// "access" phải khớp với nhóm route trong router/AppRouter.jsx:
//   read   -> routeReadOnly   (admin, createOnly, readOnly)
//   create -> routeCreateOnly (admin, createOnly)
//   admin  -> routeADmin      (admin)
const ACCESS_BY_ROLE = {
  [rolesDef.ADMIN]: ['read', 'create', 'admin'],
  [rolesDef.CREATE_ONLY]: ['read', 'create'],
  [rolesDef.READ_ONLY]: ['read'],
};

export const NAV_GROUPS = [
  {
    key: 'group-overview',
    label: 'nav_overview',
    items: [
      { key: '/overview', label: 'nav_dashboard', icon: DashboardOutlined, access: 'read' },
      { key: '/infra-map', label: 'nav_infra_map', icon: DeploymentUnitOutlined, access: 'read' },
      { key: '/', label: 'nav_it_room', icon: DesktopOutlined, access: 'read', exact: true },
      { key: '/network', label: 'nav_it_system', icon: SlidersOutlined, access: 'read' },
      { key: '/device', label: 'nav_device_status', icon: WindowsOutlined, access: 'read' },
      { key: '/cctv', label: 'nav_cctv', icon: VideoCameraOutlined, access: 'read' },
      { key: '/database', label: 'nav_database_dashboard', icon: BarChartOutlined, access: 'read' },
    ],
  },
  {
    key: 'group-infra',
    label: 'nav_infrastructure',
    items: [
      {
        key: 'server-group',
        label: 'nav_servers',
        icon: CloudServerOutlined,
        access: 'create',
        children: [
          { key: '/server', label: 'nav_server_list', icon: UnorderedListOutlined, access: 'create' },
          { key: '/server/process', label: 'nav_server_process', icon: BarChartOutlined, access: 'create' },
        ],
      },
      {
        key: 'ups-group',
        label: 'nav_ups',
        icon: ThunderboltOutlined,
        access: 'create',
        children: [
          { key: '/ups', label: 'nav_ups_list', icon: UnorderedListOutlined, access: 'create' },
          { key: '/ups/notification', label: 'nav_ups_notification', icon: NotificationOutlined, access: 'create' },
        ],
      },
      { key: '/switch', label: 'nav_switches', icon: ApartmentOutlined, access: 'create' },
      { key: '/nvr', label: 'nav_nvr', icon: VideoCameraOutlined, access: 'create' },
      { key: '/hub', label: 'nav_hubs', icon: ClusterOutlined, access: 'create' },
    ],
  },
  {
    key: 'group-database',
    label: 'nav_database',
    items: [
      { key: '/table-history', label: 'table-history', icon: TableOutlined, access: 'create' },
      { key: '/database-history', label: 'database-history', icon: HistoryOutlined, access: 'create' },
      { key: '/database-info', label: 'database-info', icon: InfoCircleOutlined, access: 'create' },
    ],
  },
  {
    key: 'group-admin',
    label: 'nav_administration',
    items: [
      { key: '/map', label: 'nav_floor_plans', icon: PictureOutlined, access: 'create' },
      { key: '/part', label: 'nav_departments', icon: TeamOutlined, access: 'create' },
      { key: '/admin', label: 'nav_users', icon: UserOutlined, access: 'admin' },
      { key: '/alter', label: 'nav_alerts', icon: AlertOutlined, access: 'admin' },
      { key: '/settings', label: 'nav_settings', icon: SettingOutlined, access: 'admin', exact: true },
      { key: '/settings/advanced', label: 'nav_advanced_settings', icon: ControlOutlined, access: 'admin' },
      { key: '/email', label: 'nav_email_templates', icon: MailOutlined, access: 'admin' },
    ],
  },
];

const ACTION_LABELS = {
  create: 'nav_action_create',
  update: 'nav_action_update',
  monitor: 'nav_action_detail',
  read: 'nav_action_detail',
  'table-name': 'nav_action_detail',
};

export function allowedGroups(role) {
  const access = ACCESS_BY_ROLE[role] || [];
  return NAV_GROUPS.map((g) => ({
    ...g,
    items: g.items
      .map((item) =>
        item.children
          ? { ...item, children: item.children.filter((c) => access.includes(c.access)) }
          : item
      )
      .filter((item) => access.includes(item.access) && (!item.children || item.children.length)),
  })).filter((g) => g.items.length);
}

function flatten() {
  const out = [];
  NAV_GROUPS.forEach((g) =>
    g.items.forEach((item) => {
      if (item.children) item.children.forEach((c) => out.push({ ...c, group: g, parent: item }));
      else out.push({ ...item, group: g });
    })
  );
  return out;
}

const FLAT = flatten();

/** Mục menu khớp nhất với đường dẫn (tiền tố dài nhất). */
export function matchNav(pathname) {
  let best = null;
  FLAT.forEach((item) => {
    const hit = item.exact
      ? pathname === item.key
      : pathname === item.key || pathname.startsWith(item.key === '/' ? '/__none__' : `${item.key}/`);
    if (hit && (!best || item.key.length > best.key.length)) best = item;
  });
  return best;
}

/**
 * Breadcrumb: [nhóm, (mục cha), mục, (thao tác), (tham số)] dạng { key, label, path?, raw? }
 * label là khoá dịch; raw=true nghĩa là hiển thị nguyên văn (vd: IP).
 */
export function navTrail(pathname) {
  const item = matchNav(pathname);
  if (!item) return [];
  const trail = [{ key: item.group.key, label: item.group.label }];
  if (item.parent) trail.push({ key: item.parent.key, label: item.parent.label });
  trail.push({ key: item.key, label: item.label, path: item.key });
  const rest = pathname.slice(item.key.length).split('/').filter(Boolean);
  if (rest.length) {
    const action = ACTION_LABELS[rest[0]];
    if (action) trail.push({ key: `${item.key}-${rest[0]}`, label: action });
    if (rest[1] && rest[0] !== 'update') {
      trail.push({ key: `${item.key}-${rest[1]}`, label: decodeURIComponent(rest[1]), raw: true });
    }
  }
  return trail;
}

/** Người dùng có route này không (theo vai trò), dùng để ẩn link dẫn tới trang không có quyền. */
export function canAccess(role, pathname) {
  const item = matchNav(pathname);
  if (!item) return false;
  return (ACCESS_BY_ROLE[role] || []).includes(item.access);
}
