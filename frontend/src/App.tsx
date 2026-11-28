import { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import { useAuthStore } from './store/authStore';
import { ToastProvider } from './components/Toast';

// 导入 themeStore 以确保主题初始化代码执行
import './store/themeStore';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const Channels = lazy(() => import('./pages/Channels'));
const Playground = lazy(() => import('./pages/Playground'));
const Admin = lazy(() => import('./pages/Admin'));
const Settings = lazy(() => import('./pages/Settings'));
const Logs = lazy(() => import('./pages/Logs'));
const BackendLogs = lazy(() => import('./pages/BackendLogs'));
const Workspace = lazy(() => import('./pages/Workspace'));
const Plugins = lazy(() => import('./pages/Plugins'));
const Login = lazy(() => import('./pages/Login'));
const Setup = lazy(() => import('./pages/Setup'));

function RouteFallback() {
  return (
    <div className="flex min-h-[50vh] w-full items-center justify-center text-sm text-muted-foreground">
      加载中...
    </div>
  );
}

function App() {
  const { isAuthenticated } = useAuthStore();

  return (
    <ToastProvider>
    <BrowserRouter>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/setup" element={<Setup />} />
          <Route path="/login" element={isAuthenticated ? <Navigate to="/" /> : <Login />} />

          <Route path="/" element={isAuthenticated ? <Layout /> : <Navigate to="/login" />}>
            <Route index element={<Dashboard />} />
            <Route path="channels" element={<Channels />} />
            <Route path="playground" element={<Playground />} />
            <Route path="plugins" element={<Plugins />} />
            <Route path="admin" element={<Admin />} />
            <Route path="settings" element={<Settings />} />
            <Route path="logs" element={<Logs />} />
            <Route path="backend-logs" element={<BackendLogs />} />
            <Route path="workspace" element={<Workspace />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
    </ToastProvider>
  );
}

export default App;
