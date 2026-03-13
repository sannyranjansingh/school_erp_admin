import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Dashboard from './pages/dashboard/Dashboard';
import ClassSection from './pages/ClassSection/ClassSection';
import Admissions from './pages/Admissions/Admissions';
import PrivateRoute from './components/PrivateRoute';
import Students from './pages/Students/Students';
import Layout from './components/Layout/Layout';
import Fees from './pages/Fees/Fees';
import FeeStructure from './pages/Fees/FeeStructure';
import StudentFeeDetails from './pages/Fees/StudentFeeDetails';
import FeeReports from './pages/Fees/FeeReports';
import styles from './App.module.css';

function App() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <BrowserRouter>
      <AuthProvider>
        <div className={styles.app}>
          <Toaster 
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: {
                background: '#fff',
                color: '#0f172a',
                boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
              },
            }}
          />
          
          <Routes>
            {/* ========== PUBLIC ROUTES ========== */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            {/* ========== PRIVATE ROUTES WITH LAYOUT ========== */}
            <Route path="/dashboard" element={
              <PrivateRoute>
                <Layout sidebarCollapsed={sidebarCollapsed} setSidebarCollapsed={setSidebarCollapsed}>
                  <Dashboard />
                </Layout>
              </PrivateRoute>
            } />
            
            <Route path="/class-section" element={
              <PrivateRoute>
                <Layout sidebarCollapsed={sidebarCollapsed} setSidebarCollapsed={setSidebarCollapsed}>
                  <ClassSection />
                </Layout>
              </PrivateRoute>
            } />
            
            <Route path="/admissions" element={
              <PrivateRoute>
                <Layout sidebarCollapsed={sidebarCollapsed} setSidebarCollapsed={setSidebarCollapsed}>
                  <Admissions />
                </Layout>
              </PrivateRoute>
            } />
            
            <Route path="/students" element={
              <PrivateRoute>
                <Layout sidebarCollapsed={sidebarCollapsed} setSidebarCollapsed={setSidebarCollapsed}>
                  <Students />
                </Layout>
              </PrivateRoute>
            } />
            
            <Route path="/teachers" element={
              <PrivateRoute>
                <Layout sidebarCollapsed={sidebarCollapsed} setSidebarCollapsed={setSidebarCollapsed}>
                  <div className="coming-soon">Teachers Page (Coming Soon)</div>
                </Layout>
              </PrivateRoute>
            } />
            
            <Route path="/attendance" element={
              <PrivateRoute>
                <Layout sidebarCollapsed={sidebarCollapsed} setSidebarCollapsed={setSidebarCollapsed}>
                  <div className="coming-soon">Attendance Page (Coming Soon)</div>
                </Layout>
              </PrivateRoute>
            } />
            
            {/* ========== FEE MANAGEMENT ROUTES ========== */}
            <Route path="/fees" element={
              <PrivateRoute>
                <Layout sidebarCollapsed={sidebarCollapsed} setSidebarCollapsed={setSidebarCollapsed}>
                  <Fees />
                </Layout>
              </PrivateRoute>
            } />

            <Route path="/fees/structure" element={
              <PrivateRoute>
                <Layout sidebarCollapsed={sidebarCollapsed} setSidebarCollapsed={setSidebarCollapsed}>
                  <FeeStructure />
                </Layout>
              </PrivateRoute>
            } />

            <Route path="/fees/student/:studentId" element={
              <PrivateRoute>
                <Layout sidebarCollapsed={sidebarCollapsed} setSidebarCollapsed={setSidebarCollapsed}>
                  <StudentFeeDetails />
                </Layout>
              </PrivateRoute>
            } />

            <Route path="/fees/reports" element={
              <PrivateRoute>
                <Layout sidebarCollapsed={sidebarCollapsed} setSidebarCollapsed={setSidebarCollapsed}>
                  <FeeReports />
                </Layout>
              </PrivateRoute>
            } />
            
            <Route path="/reports" element={
              <PrivateRoute>
                <Layout sidebarCollapsed={sidebarCollapsed} setSidebarCollapsed={setSidebarCollapsed}>
                  <div className="coming-soon">Reports Page (Coming Soon)</div>
                </Layout>
              </PrivateRoute>
            } />
            
            <Route path="/settings" element={
              <PrivateRoute>
                <Layout sidebarCollapsed={sidebarCollapsed} setSidebarCollapsed={setSidebarCollapsed}>
                  <div className="coming-soon">Settings Page (Coming Soon)</div>
                </Layout>
              </PrivateRoute>
            } />
            
            {/* ========== DEFAULT ROUTE ========== */}
            <Route path="/" element={<Navigate to="/dashboard" />} />
          </Routes>
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;