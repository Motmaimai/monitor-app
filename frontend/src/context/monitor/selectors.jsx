const contextSelectors = (state) => {
  return {
    isModalOpen: () => {
      return state.isModalOpen;
    },
    isPanelOpen: () => {
      return state.isPanelOpen;
    },
    isBoxOpen: () => {
      return state.isBoxOpen;
    },
    isAuto: () => {
      return state.isAuto;
    },
    isFullScreen: () => {
      return state.isFullScreen;
    },
  };
};

export default contextSelectors;
