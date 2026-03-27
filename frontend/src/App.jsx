import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import MasterSetup from './pages/MasterSetup';
import SeatMatrix from './pages/SeatMatrix';
import Applicants from './pages/Applicants';
import ApplicantForm from './pages/ApplicantForm';
import ApplicantDetail from './pages/ApplicantDetail';
import Admissions from './pages/Admissions';
import Users from './pages/Users';

const ProtectedRoute = ({ children, roles }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return <Layout>{children}</Layout>;
};

function AppRoutes() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <Login />} />
      <Route path="/" element={<Navigate to={user ? '/dashboard' : '/login'} replace />} />

      <Route path="/dashboard" element={
        <ProtectedRoute><Dashboard /></ProtectedRoute>
      } />
      <Route path="/master" element={
        <ProtectedRoute roles={['admin']}><MasterSetup /></ProtectedRoute>
      } />
      <Route path="/seat-matrix" element={
        <ProtectedRoute roles={['admin', 'officer']}><SeatMatrix /></ProtectedRoute>
      } />
      <Route path="/applicants" element={
        <ProtectedRoute roles={['admin', 'officer']}><Applicants /></ProtectedRoute>
      } />
      <Route path="/applicants/new" element={
        <ProtectedRoute roles={['admin', 'officer']}><ApplicantForm /></ProtectedRoute>
      } />
      <Route path="/applicants/:id" element={
        <ProtectedRoute roles={['admin', 'officer']}><ApplicantDetail /></ProtectedRoute>
      } />
      <Route path="/admissions" element={
        <ProtectedRoute><Admissions /></ProtectedRoute>
      } />
      <Route path="/users" element={
        <ProtectedRoute roles={['admin']}><Users /></ProtectedRoute>
      } />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#1e293b',
              color: '#f8fafc',
              border: '1px solid #334155',
              borderRadius: '10px',
              fontSize: '14px',
            },
            success: { iconTheme: { primary: '#10b981', secondary: '#f8fafc' } },
            error: { iconTheme: { primary: '#ef4444', secondary: '#f8fafc' } },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  );
}
