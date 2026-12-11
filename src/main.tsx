import React from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ConfigProvider, theme, App as AntdApp } from 'antd';
import App from './App';
import './index.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <ConfigProvider
        theme={{
          algorithm: theme.darkAlgorithm,
          token: {
            colorPrimary: '#8b5cf6',
            colorInfo: '#38bdf8',
            colorBgBase: '#07080d',
            colorBgContainer: '#121521',
            colorBgElevated: '#15192a',
            colorBorder: 'rgba(255, 255, 255, 0.1)',
            borderRadius: 12,
            fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
          },
          components: {
            Button: {
              primaryShadow: '0 0 18px rgba(139, 92, 246, 0.35)',
            },
            Tabs: {
              inkBarColor: '#8b5cf6',
              itemSelectedColor: '#ffffff',
              itemHoverColor: '#c4b5fd',
            },
          },
        }}
      >
        <AntdApp>
          <App />
        </AntdApp>
      </ConfigProvider>
    </QueryClientProvider>
  </React.StrictMode>
);
