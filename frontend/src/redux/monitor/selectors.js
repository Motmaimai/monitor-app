import { createSelector } from 'reselect';

const selectMonitor = (state) => state.monitor;

export const selectCurrentItem = createSelector([selectMonitor], (monitor) => monitor.current);

export const selectListAllItem = createSelector([selectMonitor], (monitor) => monitor.listAll);

export const selectListCapacityItem = createSelector(
  [selectMonitor],
  (monitor) => monitor.listCapacity
);

export const selectListItems = createSelector([selectMonitor], (monitor) => monitor.list);
export const selectItemById = (itemId) =>
  createSelector(selectListItems, (list) => list.result.items.find((item) => item._id === itemId));

export const selectCreatedItem = createSelector([selectMonitor], (monitor) => monitor.create);

export const selectUpdatedItem = createSelector([selectMonitor], (monitor) => monitor.update);

export const selectReadItem = createSelector([selectMonitor], (monitor) => monitor.read);

export const selectDeletedItem = createSelector([selectMonitor], (monitor) => monitor.delete);

export const selectSearchedItems = createSelector([selectMonitor], (monitor) => monitor.search);

export const selectMapItems = createSelector([selectMonitor], (monitor) => monitor.map);

export const selectPingMapItems = createSelector([selectMonitor], (monitor) => monitor.pingMap);

export const selectCommonPingItem = createSelector(
  [selectMonitor],
  (monitor) => monitor.commonPing
);

export const selectSnmpItems = createSelector([selectMonitor], (monitor) => monitor.snmp);

export const selectHistoryItems = createSelector([selectMonitor], (monitor) => monitor.history);
