import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { WorkflowStepBar } from './WorkflowStepBar';
import { ToastContainer } from '../common/ToastContainer';

export const AppLayout: React.FC = () => {
  const location = useLocation();
  const isAnalysisFlow = location.pathname.startsWith('/analysis/');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: 'var(--bg-primary)' }}>
      <Header />
      <div style={{ display: 'flex', flex: 1, minHeight: 'calc(100vh - var(--header-height))' }}>
        <Sidebar />
        <main
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            minWidth: 0,
            overflowY: 'auto',
          }}
        >
          {isAnalysisFlow && <WorkflowStepBar />}
          <div style={{ flex: 1, padding: '1.75rem 2rem', maxWidth: 1400, width: '100%', margin: '0 auto' }}>
            <Outlet />
          </div>
        </main>
      </div>
      <ToastContainer />
    </div>
  );
};
