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
  fullScreenModal: {
    isOpen: false,
  },
  dataTableList: {
    isOpen: true,
  },
  last: null,
  isAuto: false,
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
    case actionTypes.OPEN_MODAL_FULLSCREEN:
      console.log(action);
      return {
        ...state,
        fullScreenModal: { isOpen: true, action: action.action },
      };
    case actionTypes.CLOSE_MODAL_FULLSCREEN:
      return {
        ...state,
        fullScreenModal: { isOpen: false, action: action.action },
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
      return {
        isAuto: true,
      };
    case actionTypes.STOP_IS_AUTO:
      return {
        isAuto: false,
      };
    default: {
      throw new Error(`Unhandled action type: ${action.type}`);
    }
  }
}
