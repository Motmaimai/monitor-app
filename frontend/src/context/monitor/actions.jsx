import * as actionTypes from './types';

const contextActions = (dispatch) => {
  return {
    modal: {
      open: () => {
        dispatch({ type: actionTypes.OPEN_MODAL });
      },
      close: () => {
        dispatch({ type: actionTypes.CLOSE_MODAL });
      },
    },
    modalConfirm: {
      open: (action = 'ACTION') => {
        dispatch({ type: actionTypes.OPEN_MODAL_CONFIRM, action: action });
      },
      close: (action = 'ACTION') => {
        dispatch({ type: actionTypes.CLOSE_MODAL_CONFIRM, action: action });
      },
    },
    modalPing: {
      open: (element = null) => {
        dispatch({ type: actionTypes.OPEN_MODAL_PING, element: element });
      },
      close: (element = null) => {
        dispatch({ type: actionTypes.CLOSE_MODAL_PING, element: element });
      },
    },
    modalCapacity: {
      open: (element = null) => {
        dispatch({ type: actionTypes.OPEN_MODAL_CAPACITY, element: element });
      },
      close: (element = null) => {
        dispatch({ type: actionTypes.CLOSE_MODAL_CAPACITY, element: element });
      },
    },
    modalTableInfo: {
      open: (element = null) => {
        dispatch({ type: actionTypes.OPEN_MODAL_TABLE_INFO, element: element });
      },
      close: (element = null) => {
        dispatch({ type: actionTypes.CLOSE_MODAL_TABLE_INFO, element: element });
      },
    },
    modalServerProcess: {
      open: (element = null) => {
        dispatch({ type: actionTypes.OPEN_MODAL_SERVER_PROCESS, element: element });
      },
      close: (element = null) => {
        dispatch({ type: actionTypes.CLOSE_MODAL_SERVER_PROCESS, element: element });
      },
    },
    modalCapacityMulti: {
      open: (element = null) => {
        dispatch({ type: actionTypes.OPEN_MODAL_CAPACITY_MULTI, element: element });
      },
      close: (element = null) => {
        dispatch({ type: actionTypes.CLOSE_MODAL_CAPACITY_MULTI, element: element });
      },
    },
    readPanel: {
      open: () => {
        dispatch({ type: actionTypes.OPEN_PANEL, keyState: 'read' });
      },
      close: () => {
        dispatch({ type: actionTypes.CLOSE_PANEL });
      },
    },
    updatePanel: {
      open: () => {
        dispatch({ type: actionTypes.OPEN_PANEL, keyState: 'update' });
      },
      close: () => {
        dispatch({ type: actionTypes.CLOSE_PANEL });
      },
    },
    createPanel: {
      open: () => {
        dispatch({ type: actionTypes.OPEN_PANEL, keyState: 'create' });
      },
      close: () => {
        dispatch({ type: actionTypes.CLOSE_PANEL });
      },
    },
    isAuto: {
      start: () => {
        dispatch({ type: actionTypes.START_IS_AUTO });
      },
      stop: () => {
        dispatch({ type: actionTypes.STOP_IS_AUTO });
      },
    },
    isLight: {
      start: () => {
        dispatch({ type: actionTypes.START_IS_LIGHT });
      },
      stop: () => {
        dispatch({ type: actionTypes.STOP_IS_LIGHT });
      },
    },
    isFullScreen: {
      start: () => {
        dispatch({ type: actionTypes.START_IS_FULL_SCREEN });
      },
      stop: () => {
        dispatch({ type: actionTypes.STOP_IS_FULL_SCREEN });
      },
    },
  };
};

export default contextActions;
