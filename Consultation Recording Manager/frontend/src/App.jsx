import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/Common/ProtectedRoute';
import MainLayout from './layouts/MainLayout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Consultations from './pages/Consultations';
import ConsultationDetails from './pages/ConsultationDetails';
import Recordings from './pages/Recordings';
import ConsultantAnalytics from './pages/ConsultantAnalytics';
import AdminDashboard from './pages/AdminDashboard';
import ConsultantsManagement from './pages/ConsultantsManagement';
import AdminConsultations from './pages/AdminConsultations';
import AdminRecordings from './pages/AdminRecordings';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <Routes>
            {/* Public Entry Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Protected Workspace Views */}
            <Route element={<ProtectedRoute />}>
              <Route element={<MainLayout />}>
                {/* Consultant Main Routes */}
                <Route element={<ProtectedRoute consultantOnly={true} />}>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/consultations" element={<Consultations />} />
                  <Route path="/consultations/:id" element={<ConsultationDetails />} />
                  <Route path="/recordings" element={<Recordings />} />
                  <Route path="/analytics" element={<ConsultantAnalytics />} />
                </Route>
                
                {/* Admin Exclusive Views */}
                <Route element={<ProtectedRoute adminOnly={true} />}>
                  <Route path="/admin" element={<AdminDashboard />} />
                  <Route path="/admin/consultants" element={<ConsultantsManagement />} />
                  <Route path="/admin/consultations" element={<AdminConsultations />} />
                  <Route path="/admin/recordings" element={<AdminRecordings />} />
                </Route>
              </Route>
            </Route>

            {/* Fallback Redirect */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
        
        {/* Toast Notification Container */}
        <ToastContainer 
          position="bottom-right" 
          autoClose={3000} 
          hideProgressBar 
          newestOnTop 
          closeOnClick 
          rtl={false} 
          pauseOnFocusLoss 
          draggable 
          pauseOnHover 
          theme="colored" 
        />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
