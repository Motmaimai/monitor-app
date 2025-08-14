import { useMemo, useReducer, createContext, useContext, useEffect } from 'react';
import { initialState, contextReducer } from './reducer';
import contextActions from './actions';
import contextSelectors from './selectors';
import { ConfigProvider, theme } from 'antd';

const MonitorContext = createContext();

function MonitorContextProvider({ children }) {
  const [state, dispatch] = useReducer(contextReducer, initialState);
  const value = useMemo(() => [state, dispatch], [state]);

  const { isLight } = state;

  return (
    <MonitorContext.Provider value={value}>
      <ConfigProvider
        // theme={{
        //   token: {
        //     colorPrimary: '#0F1642',
        //     colorTextBase: '#FFFFFF',
        //     borderRadius: 5,
        //     colorBgBase: '#2B3253',
        //     colorBorder: '#26264F',
        //   },
        // }}
        theme={{
          algorithm: isLight ? theme.defaultAlgorithm : theme.darkAlgorithm,
          // ... other light theme tokens
        }}
      >
        {children}
      </ConfigProvider>
    </MonitorContext.Provider>
  );
}

function useMonitorContext() {
  const context = useContext(MonitorContext);
  if (context === undefined) {
    throw new Error('useMonitorContext must be used within a MonitorContextProvider');
  }
  const [state, dispatch] = context;
  const monitorContextAction = contextActions(dispatch);
  const monitorContextSelector = contextSelectors(state);
  return { state, monitorContextAction, monitorContextSelector };
}

export { MonitorContextProvider, useMonitorContext };
