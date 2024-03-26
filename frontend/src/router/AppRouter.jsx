import { lazy } from 'react';

import { useRoutes } from 'react-router-dom';
import PublicRoute from './PublicRoute';

const Logout = lazy(() => import('@/pages/Logout.jsx'));
const NotFound = lazy(() => import('@/pages/NotFound.jsx'));

const Dashboard = lazy(() => import('@/pages/Dashboard'));

const Employee = lazy(() => import('@/pages/Employee'));
const Admin = lazy(() => import('@/pages/Admin'));
const Settings = lazy(() => import('@/pages/Settings/Settings'));
const Email = lazy(() => import('@/pages/Email/index'));
const EmailRead = lazy(() => import('@/pages/Email/EmailRead'));
const EmailUpdate = lazy(() => import('@/pages/Email/EmailUpdate'));
const AdvancedSettings = lazy(() => import('@/pages/AdvancedSettings'));
const Profile = lazy(() => import('@/pages/Profile'));

const Offer = lazy(() => import('@/pages/Offer/index'));
const OfferCreate = lazy(() => import('@/pages/Offer/OfferCreate'));
const OfferRead = lazy(() => import('@/pages/Offer/OfferRead'));
const OfferUpdate = lazy(() => import('@/pages/Offer/OfferUpdate'));

const Device = lazy(() => import('@/pages/Device/index'));
const DeviceCreate = lazy(() => import('@/pages/Device/DeviceCreate'));
const DeviceUpdate = lazy(() => import('@/pages/Device/DeviceUpdate'));
const DeviceMonitor = lazy(() => import('@/pages/Device/DeviceMonitor'));
const DeviceHistory = lazy(() => import('@/pages/Device/DeviceHistory'));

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
const ServerProcess = lazy(() => import('@/pages/Server/ServerProcess'));

const Part = lazy(() => import('@/pages/Part'));
const Map = lazy(() => import('@/pages/Map'));
const SoftwareCheck = lazy(() => import('@/pages/SoftwareCheck'));

export default function AppRouter() {
  let element = useRoutes([
    {
      path: '/login',
      element: <PublicRoute />,
    },
    {
      path: '/logout',
      element: <Logout />,
    },
    {
      path: '/',
      element: <Dashboard />,
    },
    {
      path: '/admin',
      element: <Admin />,
    },
    {
      path: '/employee',
      element: <Employee />,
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
      path: '/profile',
      element: <Profile />,
    },
    // Offer
    // {
    //   path: '/offer',
    //   element: <Offer />,
    // },
    // {
    //   path: '/offer/create',
    //   element: <OfferCreate />,
    // },
    // {
    //   path: '/offer/read/:id',
    //   element: <OfferRead />,
    // },
    // {
    //   path: '/offer/update/:id',
    //   element: <OfferUpdate />,
    // },
    // Device
    // {
    //   path: '/device',
    //   element: <Device />,
    // },
    // {
    //   path: '/device/create',
    //   element: <DeviceCreate />,
    // },
    // {
    //   path: '/device/update/:id',
    //   element: <DeviceUpdate />,
    // },
    // {
    //   path: '/device/monitor/:id',
    //   element: <DeviceMonitor />,
    // },
    // {
    //   path: '/device/history/:id',
    //   element: <DeviceHistory />,
    // },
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
      path: '/switch/monitor/:id',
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
      path: '/ups/monitor/:id',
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
      path: '/server/monitor/:id',
      element: <ServerMonitor />,
    },
    {
      path: '/server/process',
      element: <ServerProcess />,
    },
    // Part
    // {
    //   path: '/part',
    //   element: <Part />,
    // },
    // Map
    {
      path: '/map',
      element: <Map />,
    },
    {
      path: '/software-check',
      element: <SoftwareCheck />,
    },
    {
      path: '*',
      element: <NotFound />,
    },
  ]);

  return element;
}
