import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ConfigProvider, Spin } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import Layout from './components/Layout';
import ErrorBoundary from './components/ErrorBoundary';

// 懒加载页面组件
const Dashboard = lazy(() => import('./pages/Dashboard'));
const InvoiceManagement = lazy(() => import('./pages/InvoiceManagement'));
const DataAnalysis = lazy(() => import('./pages/DataAnalysis'));
const AIAnalysis = lazy(() => import('./pages/AIAnalysis'));
const ReportGeneration = lazy(() => import('./pages/ReportGeneration'));

// 加载组件
const LoadingSpinner = () => (
  <div style={{
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '200px'
  }}>
    <Spin size="large" />
  </div>
);

const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <ConfigProvider locale={zhCN}>
        <Router>
          <Layout>
            <Suspense fallback={<LoadingSpinner />}>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/invoices" element={<InvoiceManagement />} />
                <Route path="/analysis" element={<DataAnalysis />} />
                <Route path="/ai" element={<AIAnalysis />} />
                <Route path="/reports" element={<ReportGeneration />} />
              </Routes>
            </Suspense>
          </Layout>
        </Router>
      </ConfigProvider>
    </ErrorBoundary>
  );
};

export default App;