import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import DashboardLayout from './layouts/DashboardLayout';
import AdminDashboard from './pages/AdminDashboard';
import StudentsPage from './pages/StudentsPage';
import LeadsPage from './pages/LeadsPage';
import DocumentsPage from './pages/DocumentsPage';
import AccountsPage from './pages/AccountsPage';
import CompanyDocsPage from './pages/CompanyDocsPage';
import AttendancePage from './pages/AttendancePage';
import StudentAttendanceDetail from './pages/StudentAttendanceDetail';
import AIPage from './pages/AIPage';
import LoginPage from './pages/LoginPage';
import StudentUploadPage from './pages/StudentUploadPage';
import LeadImportPage from './pages/LeadImportPage';
import AttendanceImportPage from './pages/AttendanceImportPage';
import CertificatePage from './pages/CertificatePage';
import SettingsPage from './pages/SettingsPage';
import UserManagementPage from './pages/UserManagementPage';
import RegisterPage from './pages/RegisterPage';
import LandingPage from './pages/LandingPage';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';

const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.is_student) return <Navigate to="/admin" replace />;
  
  return <>{children}</>;
};

const SuperAdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) return <div>Loading...</div>;
  if (!user || !user.is_superuser) return <Navigate to="/admin" replace />;
  
  return <>{children}</>;
};

// Certificates: visible to super admin and manager only
const CertificateRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (!user.is_superuser && user.role !== 'Manager') return <Navigate to="/admin" replace />;

  return <>{children}</>;
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
        <Routes>
          {/* Auth routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected routes */}
          <Route path="/admin" element={
            <DashboardLayout>
              <AdminDashboard />
            </DashboardLayout>
          } />

          <Route path="/admin/users" element={
            <SuperAdminRoute>
              <DashboardLayout>
                <UserManagementPage />
              </DashboardLayout>
            </SuperAdminRoute>
          } />

          <Route path="/admin/students" element={
            <DashboardLayout>
              <StudentsPage />
            </DashboardLayout>
          } />

          <Route path="/admin/leads" element={
            <AdminRoute>
              <DashboardLayout>
                <LeadsPage />
              </DashboardLayout>
            </AdminRoute>
          } />

          <Route path="/admin/leads/import" element={
            <AdminRoute>
              <DashboardLayout>
                <LeadImportPage />
              </DashboardLayout>
            </AdminRoute>
          } />

          <Route path="/admin/documents" element={
            <DashboardLayout>
              <DocumentsPage />
            </DashboardLayout>
          } />

          <Route path="/admin/accounts" element={
            <DashboardLayout>
              <AccountsPage />
            </DashboardLayout>
          } />

          <Route path="/admin/company-documents" element={
            <AdminRoute>
              <DashboardLayout>
                <CompanyDocsPage />
              </DashboardLayout>
            </AdminRoute>
          } />

          <Route path="/admin/attendance" element={
            <DashboardLayout>
              <AttendancePage />
            </DashboardLayout>
          } />

          <Route path="/admin/attendance/student/:studentId" element={
            <DashboardLayout>
              <StudentAttendanceDetail />
            </DashboardLayout>
          } />

          <Route path="/admin/attendance/import" element={
            <DashboardLayout>
              <AttendanceImportPage />
            </DashboardLayout>
          } />

          <Route path="/admin/ai" element={
            <AdminRoute>
              <DashboardLayout>
                <AIPage />
              </DashboardLayout>
            </AdminRoute>
          } />

          <Route path="/admin/certificates" element={
            <CertificateRoute>
              <DashboardLayout>
                <CertificatePage />
              </DashboardLayout>
            </CertificateRoute>
          } />

          <Route path="/admin/students/:studentId/upload" element={
            <AdminRoute>
              <DashboardLayout>
                <StudentUploadPage />
              </DashboardLayout>
            </AdminRoute>
          } />

          <Route path="/settings" element={
            <DashboardLayout>
              <SettingsPage />
            </DashboardLayout>
          } />

          {/* Redirect from root to landing page */}
          <Route path="/" element={<LandingPage />} />
        </Routes>
      </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
