import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Invoices from './pages/Invoices';
import Clients from './pages/Clients';
import Profile from './pages/Profile';
import Quotes from './pages/Quotes';
import TaxReport from './pages/TaxReport';
import Layout from './components/Layout';
import ClientLogin     from './pages/ClientLogin';
import ClientRegister  from './pages/ClientRegister';
import ClientDashboard from './pages/ClientDashboard';

const Private = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return (
    <div style={{ color:'#00e5a0', textAlign:'center', marginTop:100, fontFamily:'Syne,sans-serif', fontSize:20 }}>
      Loading...
    </div>
  );
  return user ? children : <Navigate to="/login" replace />;
};

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* SMME routes */}
            <Route path="/login"    element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/" element={<Private><Layout /></Private>}>
              <Route index              element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard"   element={<Dashboard />} />
              <Route path="invoices"    element={<Invoices />} />
              <Route path="quotes"      element={<Quotes />} />
              <Route path="clients"     element={<Clients />} />
              <Route path="profile"     element={<Profile />} />
              <Route path="tax-report"  element={<TaxReport />} />
            </Route>

            {/* Client portal routes */}
            <Route path="/client/login"     element={<ClientLogin />} />
            <Route path="/client/register"  element={<ClientRegister />} />
            <Route path="/client/dashboard" element={<ClientDashboard />} />

            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}