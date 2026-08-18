import * as actionTypes from './types';

export const initialState = {
  create: {
    isOpen: false,
  },
  update: {
    isOpen: false,
  },
  read: {
    isOpen: false,
  },
  deleteModal: {
    isOpen: false,
  },
  confirmModal: {
    isOpen: false,
  },
  tableInfoModal: {
    isOpen: false,
  },
  pingModal: {
    isOpen: false,
    element: null,
  },
  capacityModal: {
    isOpen: false,
    element: null,
  },
  capacityMultiModal: {
    isOpen: false,
    element: null,
  },
  fullScreenModal: {
    isOpen: false,
  },
  dataTableList: {
    isOpen: true,
  },
  last: null,
  isAuto: true,
  isFullScreen: false,
  theme: window.localStorage.getItem('theme') ? window.localStorage.getItem('theme') : 'DARK',
};

export function contextReducer(state, action) {
  const { keyState = null } = action;
  switch (action.type) {
    case actionTypes.OPEN_MODAL:
      return {
        ...state,
        deleteModal: { isOpen: true },
      };
    case actionTypes.CLOSE_MODAL:
      return {
        ...state,
        deleteModal: { isOpen: false },
      };
    case actionTypes.OPEN_MODAL_CONFIRM:
      return {
        ...state,
        confirmModal: { isOpen: true, action: action.action },
      };
    case actionTypes.CLOSE_MODAL_CONFIRM:
      return {
        ...state,
        confirmModal: { isOpen: false, action: action.action },
      };
    case actionTypes.OPEN_MODAL_PING:
      return {
        ...state,
        pingModal: { isOpen: true, element: action?.element },
      };
    case actionTypes.CLOSE_MODAL_PING:
      return {
        ...state,
        pingModal: { isOpen: false, element: action?.element },
      };
    case actionTypes.OPEN_MODAL_CAPACITY:
      return {
        ...state,
        capacityModal: { isOpen: true, element: action?.element },
      };
    case actionTypes.CLOSE_MODAL_CAPACITY:
      return {
        ...state,
        capacityModal: { isOpen: false, element: action?.element },
      };
    case actionTypes.OPEN_MODAL_TABLE_INFO:
      return {
        ...state,
        tableInfoModal: { isOpen: true, element: action?.element },
      };
    case actionTypes.CLOSE_MODAL_TABLE_INFO:
      return {
        ...state,
        tableInfoModal: { isOpen: false, element: action?.element },
      };
    case actionTypes.OPEN_MODAL_SERVER_PROCESS:
      return {
        ...state,
        serverProcessModal: { isOpen: true, element: action?.element },
      };
    case actionTypes.CLOSE_MODAL_SERVER_PROCESS:
      return {
        ...state,
        serverProcessModal: { isOpen: false, element: action?.element },
      };
    case actionTypes.OPEN_MODAL_CAPACITY_MULTI:
      return {
        ...state,
        capacityMultiModal: { isOpen: true, element: action?.element },
      };
    case actionTypes.CLOSE_MODAL_CAPACITY_MULTI:
      return {
        ...state,
        capacityMultiModal: { isOpen: false, element: action?.element },
      };
    case actionTypes.OPEN_PANEL:
      return {
        ...initialState,
        dataTableList: {
          isOpen: false,
        },
        [keyState]: { isOpen: true },
      };
    case actionTypes.CLOSE_PANEL:
      return {
        ...initialState,
      };
    case actionTypes.START_IS_AUTO:
      return { ...state, isAuto: true };
    case actionTypes.STOP_IS_AUTO:
      return { ...state, isAuto: false };
    case actionTypes.THEME_LIGHT:
      window.localStorage.setItem('theme', 'LIGHT');
      return { ...state, theme: 'LIGHT' };
    case actionTypes.THEME_DARK:
      window.localStorage.setItem('theme', 'DARK');
      return { ...state, theme: 'DARK' };
    case actionTypes.START_IS_FULL_SCREEN:
      return { ...state, isFullScreen: true };
    case actionTypes.STOP_IS_FULL_SCREEN:
      return { ...state, isFullScreen: false };
    default: {
      throw new Error(`Unhandled action type: ${action.type}`);
    }
  }
}
