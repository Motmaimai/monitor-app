import { lazy } from 'react';

import { Navigate, useParams, useRoutes } from 'react-router-dom';
import PublicRoute from './PublicRoute';
import { useSelector } from 'react-redux';
import { selectCurrentAdmin } from '@/redux/auth/selectors';
import rolesDef from '@/utils/rolesDef';

const Logout = lazy(() => import('@/pages/Logout.jsx'));
const NotFound = lazy(() => import('@/pages/NotFound.jsx'));

const ItRoom = lazy(() => import('@/pages/ItRoom'));
const ItSystem = lazy(() => import('@/pages/ItSystem'));
const Device = lazy(() => import('@/pages/Device'));
const Database = lazy(() => import('@/pages/Database'));
const Cctv = lazy(() => import('@/pages/Cctv'));

const Admin = lazy(() => import('@/pages/Admin'));
const Settings = lazy(() => import('@/pages/Settings/Settings'));
const Email = lazy(() => import('@/pages/Email/index'));
const Alert = lazy(() => import('@/pages/Alert/index'));
const AlertCenter = lazy(() => import('@/modules/AlertCenter'));
const AlertRules = lazy(() => import('@/modules/AlertCenter/AlertRules'));
const EmailRead = lazy(() => import('@/pages/Email/EmailRead'));
const EmailUpdate = lazy(() => import('@/pages/Email/EmailUpdate'));
const AdvancedSettings = lazy(() => import('@/pages/AdvancedSettings'));
const Profile = lazy(() => import('@/pages/Profile'));

const Switch = lazy(() => import('@/pages/Switch/index'));
const SwitchCreate = lazy(() => import('@/pages/Switch/SwitchCreate'));
const SwitchUpdate = lazy(() => import('@/pages/Switch/SwitchUpdate'));
const SwitchMonitor = lazy(() => import('@/pages/Switch/SwitchMonitor'));

const Ups = lazy(() => import('@/pages/Ups/index'));
const UpsCreate = lazy(() => import('@/pages/Ups/UpsCreate'));
const UpsUpdate = lazy(() => import('@/pages/Ups/UpsUpdate'));
const UpsMonitor = lazy(() => import('@/pages/Ups/UpsMonitor'));
const UpsNotification = lazy(() => import('@/pages/Ups/UpsNotification'));

const Server = lazy(() => import('@/pages/Server/index'));
const ServerCreate = lazy(() => import('@/pages/Server/ServerCreate'));
const ServerUpdate = lazy(() => import('@/pages/Server/ServerUpdate'));
const ServerMonitor = lazy(() => import('@/pages/Server/ServerMonitor'));

const Nvr = lazy(() => import('@/pages/Nvr/index'));
const NvrCreate = lazy(() => import('@/pages/Nvr/NvrCreate'));
const NvrUpdate = lazy(() => import('@/pages/Nvr/NvrUpdate'));
const NvrMonitor = lazy(() => import('@/pages/Nvr/NvrMonitor'));

const Hub = lazy(() => import('@/pages/Hub/index'));
const HubCreate = lazy(() => import('@/pages/Hub/HubCreate'));
const HubUpdate = lazy(() => import('@/pages/Hub/HubUpdate'));
const HubMonitor = lazy(() => import('@/pages/Hub/HubMonitor'));

const TableHistoryDetail = lazy(() => import('@/pages/TableHistory/TableHistoryDetail'));

const Part = lazy(() => import('@/pages/Part'));
const Map = lazy(() => import('@/pages/Map'));
const Overview = lazy(() => import('@/pages/Overview'));
const InfraMap = lazy(() => import('@/pages/InfraMap'));

function LegacyDatabaseDetail() {
  const { tableName } = useParams();
  return <Navigate to={`/database/table-name/${encodeURIComponent(tableName)}`} replace />;
}

export default function AppRouter() {
  const currentAdmin = useSelector(selectCurrentAdmin);
  const { role } = currentAdmin;

  const routeDefault = [
    { path: '/alerts', element: <AlertCenter /> },
    ...(role === 'staffAdmin' ? [{ path: '/alert-rules', element: <AlertRules /> }] : []),
    {
      path: '/login',
      element: <PublicRoute />,
    },
    {
      path: '/logout',
      element: <Logout />,
    },
    {
      path: '/profile',
      element: <Profile />,
    },
    {
      path: '*',
      element: <NotFound />,
    },
  ];
  const routeReadOnly = [
    // Trang chủ là Dashboard tổng quan mới
    {
      path: '/',
      element: <Navigate to="/overview" replace />,
    },
    {
      path: '/it-room',
      element: <ItRoom />,
    },
    {
      path: '/it-system',
      element: <ItSystem />,
    },
    // URL cũ: chuyển hướng để không hỏng bookmark / màn hình treo tường đang mở
    {
      path: '/network',
      element: <Navigate to="/it-system" replace />,
    },
    {
      path: '/device',
      element: <Device />,
    },
    {
      path: '/database',
      element: <Database />,
    },
    { path: '/database-info', element: <Navigate to="/database" replace /> },
    {
      path: '/cctv',
      element: <Cctv />,
    },
    {
      path: '/overview',
      element: <Overview />,
    },
    {
      path: '/infra-map',
      element: <InfraMap />,
    },
  ];
  const routeCreateOnly = [
    // Switch
    {
      path: '/switch',
      element: <Switch />,
    },
    {
      path: '/switch/create',
      element: <SwitchCreate />,
    },
    {
      path: '/switch/update/:id',
      element: <SwitchUpdate />,
    },
    {
      path: '/switch/monitor/:ip4',
      element: <SwitchMonitor />,
    },
    // Ups
    {
      path: '/ups',
      element: <Ups />,
    },
    {
      path: '/ups/create',
      element: <UpsCreate />,
    },
    {
      path: '/ups/update/:id',
      element: <UpsUpdate />,
    },
    {
      path: '/ups/monitor/:ip4',
      element: <UpsMonitor />,
    },
    {
      path: '/ups/notification',
      element: <UpsNotification />,
    },
    // Server
    {
      path: '/server',
      element: <Server />,
    },
    {
      path: '/server/create',
      element: <ServerCreate />,
    },
    {
      path: '/server/update/:id',
      element: <ServerUpdate />,
    },
    {
      path: '/server/monitor/:ip4',
      element: <ServerMonitor />,
    },
    {
      path: '/server/process',
      element: <Navigate to="/server" replace />,
    },
    // NVR
    {
      path: '/nvr',
      element: <Nvr />,
    },
    {
      path: '/nvr/create',
      element: <NvrCreate />,
    },
    {
      path: '/nvr/update/:id',
      element: <NvrUpdate />,
    },
    {
      path: '/nvr/monitor/:ip4',
      element: <NvrMonitor />,
    },
    // HUB
    {
      path: '/hub',
      element: <Hub />,
    },
    {
      path: '/hub/create',
      element: <HubCreate />,
    },
    {
      path: '/hub/update/:id',
      element: <HubUpdate />,
    },
    {
      path: '/hub/monitor/:ip4',
      element: <HubMonitor />,
    },
    // Part
    {
      path: '/part',
      element: <Part />,
    },

    // Map
    {
      path: '/map',
      element: <Map />,
    },
    {
      path: '*',
      element: <NotFound />,
    },
    // Table history
    {
      path: '/table-history',
      element: <Navigate to="/database" replace />,
    },
    // Database History
    {
      path: '/database-history',
      element: <Navigate to="/database" replace />,
    },
    // Database History
    {
      path: '/database/table-name/:tableName',
      element: <TableHistoryDetail />,
    },
    {
      path: '/database-info/table-name/:tableName',
      element: <LegacyDatabaseDetail />,
    },
    // NotFound
    {
      path: '*',
      element: <NotFound />,
    },
  ];
  const routeADmin = [
    { path: '/alert-rules', element: <AlertRules /> },
    {
      path: '/admin',
      element: <Admin />,
    },
    {
      path: '/settings',
      element: <Settings />,
    },
    {
      path: '/email',
      element: <Email />,
    },
    {
      path: '/email/read/:id',
      element: <EmailRead />,
    },
    {
      path: '/email/update/:id',
      element: <EmailUpdate />,
    },
    {
      path: '/settings/advanced',
      element: <AdvancedSettings />,
    },
    {
      path: '/alter',
      element: <Alert />,
    },
  ];
  let routes = routeDefault;

  switch (role) {
    case rolesDef.ADMIN:
      // eslint-disable-next-line no-const-assign
      routes = [...routes, ...routeReadOnly, ...routeCreateOnly, ...routeADmin];
      break;
    case rolesDef.CREATE_ONLY:
      // eslint-disable-next-line no-const-assign
      routes = [...routes, ...routeCreateOnly, ...routeReadOnly];
      break;
    case rolesDef.READ_ONLY:
      // eslint-disable-next-line no-const-assign
      routes = [...routes, ...routeReadOnly];
      break;
    default:
      break;
  }

  let element = useRoutes(routes);

  return element;
}
