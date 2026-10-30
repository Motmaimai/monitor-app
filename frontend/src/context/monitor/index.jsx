import { useMemo, useReducer, createContext, useContext, useEffect, useState } from 'react';
import { initialState, contextReducer } from './reducer';
import contextActions from './actions';
import contextSelectors from './selectors';
import { ConfigProvider, theme } from 'antd';

const MonitorContext = createContext();

const darkTheme = {
  algorithm: [theme.darkAlgorithm, theme.compactAlgorithm],
  token: {
    colorPrimary: '#1890ff',
    colorSuccess: '#52c41a',
    colorWarning: '#faad14',
    colorError: '#f5222d',
    colorInfo: '#13c2c2',

    colorBgBase: '#070a10',       // Nền tổng thể tối sâu hơn nữa
    colorTextBase: '#e6edf3',     // Chữ sáng rõ hơn
    colorBorder: '#30363d',
    borderRadius: 6,

    fontSize: 14,
    fontFamily: "'Segoe UI', 'Inter', Roboto, 'Helvetica Neue', Arial, sans-serif",
  },
  components: {
    Card: {
      colorBgContainer: '#111726', // Tăng độ tương phản cho card ở chế độ Dark
      colorBorderSecondary: '#212d42', // Viền card rõ nét hơn, không bị chìm
    },
    Layout: {
      bodyBg: '#070a10',
      headerBg: '#0b111e',
      siderBg: '#0b111e',
    }
  }
};

const lightTheme = {
  algorithm: [theme.defaultAlgorithm, theme.compactAlgorithm],
  token: {
    colorPrimary: '#1890ff',
    colorSuccess: '#52c41a',
    colorWarning: '#faad14',
    colorError: '#f5222d',
    colorInfo: '#13c2c2',

    colorBgBase: '#f0f2f5',       // Nền tổng thể sáng có độ xám nhẹ
    colorTextBase: '#1f1f1f',
    colorBorder: '#d9d9d9',
    borderRadius: 6,

    fontSize: 14,
    fontFamily: "'Segoe UI', 'Inter', Roboto, 'Helvetica Neue', Arial, sans-serif",
  },
  components: {
    Card: {
      colorBgContainer: '#ffffff', // Card trắng nổi bật trên nền xám nhẹ
      colorBorderSecondary: '#e5e7eb', // Viền card sáng nhẹ nhàng, sạch sẽ
    },
    Layout: {
      bodyBg: '#f0f2f5',
      headerBg: '#ffffff',
      siderBg: '#ffffff',
    }
  }
};

function MonitorContextProvider({ children }) {
  const [state, dispatch] = useReducer(contextReducer, initialState);
  const value = useMemo(() => [state, dispatch], [state]);
  const [configTheme, setConfigTheme] = useState(lightTheme);

  const { theme } = state;

  useEffect(() => {
    setConfigTheme(theme === 'LIGHT' ? lightTheme : darkTheme);
  }, [theme]);

  return (
    <MonitorContext.Provider value={value}>
      <ConfigProvider
        theme={configTheme}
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
