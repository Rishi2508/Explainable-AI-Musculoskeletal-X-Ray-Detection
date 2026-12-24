import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AnalysisProvider } from './context/AnalysisContext';
import { ToastProvider } from './context/ToastContext';
import { AppLayout } from './components/layout/AppLayout';

// Pages
import { LoginPage } from './pages/auth/LoginPage';
import { DashboardPage } from './pages/dashboard/DashboardPage';
import { Step1UploadPage } from './pages/analysis/Step1UploadPage';
import { Step2QualityPage } from './pages/analysis/Step2QualityPage';
import { Step3PreprocessingPage } from './pages/analysis/Step3PreprocessingPage';
import { Step4RoutingPage } from './pages/analysis/Step4RoutingPage';
import { Step5VisionPage } from './pages/analysis/Step5VisionPage';
import { Step6ExplainabilityPage } from './pages/analysis/Step6ExplainabilityPage';
import { Step7VerificationPage } from './pages/analysis/Step7VerificationPage';
import { Step8FindingsPage } from './pages/analysis/Step8FindingsPage';
import { Step9GenAiReportPage } from './pages/analysis/Step9GenAiReportPage';
import { Step10SafetyCheckPage } from './pages/analysis/Step10SafetyCheckPage';
import { Step11FinalReportPage } from './pages/analysis/Step11FinalReportPage';
import { Step12HumanReviewPage } from './pages/analysis/Step12HumanReviewPage';
import { HistoryPage } from './pages/history/HistoryPage';
import { HistoryDetailPage } from './pages/history/HistoryDetailPage';
import { BlueprintViewerPage } from './pages/blueprint/BlueprintViewerPage';
import { NotFoundPage } from './pages/notfound/NotFoundPage';

// Clinical session route guard with origin tracking
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading, isExpired } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <div style={{ background: '#070b13', minHeight: '100vh' }} />;
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location, expired: isExpired }} replace />;
  }
  return <>{children}</>;
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <AnalysisProvider>
            <Routes>
              {/* Flow 02: Authentication */}
              <Route path="/login" element={<LoginPage />} />

              {/* Main Application Shell */}
              <Route
                element={
                  <ProtectedRoute>
                    <AppLayout />
                  </ProtectedRoute>
                }
              >
                {/* Flow 03: Dashboard */}
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/dashboard" element={<DashboardPage />} />

                {/* Flow 01 & Sub-flows 04 to 15: Master System Workflow */}
                <Route path="/analysis" element={<Navigate to="/analysis/upload" replace />} />
                <Route path="/analysis/new" element={<Navigate to="/analysis/upload" replace />} />
                <Route path="/analysis/upload" element={<Step1UploadPage />} />
                <Route path="/analysis/quality" element={<Step2QualityPage />} />
                <Route path="/analysis/preprocessing" element={<Step3PreprocessingPage />} />
                <Route path="/analysis/routing" element={<Step4RoutingPage />} />
                <Route path="/analysis/vision" element={<Step5VisionPage />} />
                <Route path="/analysis/explainability" element={<Step6ExplainabilityPage />} />
                <Route path="/analysis/verification" element={<Step7VerificationPage />} />
                <Route path="/analysis/findings" element={<Step8FindingsPage />} />
                <Route path="/analysis/genai-report" element={<Step9GenAiReportPage />} />
                <Route path="/analysis/safety-check" element={<Step10SafetyCheckPage />} />
                <Route path="/analysis/final-report" element={<Step11FinalReportPage />} />
                <Route path="/analysis/human-review" element={<Step12HumanReviewPage />} />

                {/* Flow 17: History & Case Details */}
                <Route path="/history" element={<HistoryPage />} />
                <Route path="/history/:analysisId" element={<HistoryDetailPage />} />

                {/* Flow 19 & 23: Complete 24-flow Blueprint Viewer */}
                <Route path="/blueprint" element={<BlueprintViewerPage />} />

                {/* 404 Not Found fallback within layout */}
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Routes>
          </AnalysisProvider>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
