import { useContext } from 'react';
import ConnectionContext from './connectionContext';
export default function useDeviceConnection() { return useContext(ConnectionContext); }
