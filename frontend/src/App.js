import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { setSearchOpen } from './store';
import Layout from './components/layout/Layout';
import LoginPage from './pages/LoginPage';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import PatientsPage from './pages/PatientsPage';
import PatientDetail from './pages/PatientDetail';
import DoctorsPage from './pages/DoctorsPage';
import DepartmentsPage from './pages/DepartmentsPage';
import RecordsPage from './pages/RecordsPage';
import BillsPage from './pages/BillsPage';
import NursesPage from './pages/NursesPage';
import RegisterPage from './pages/RegisterPage';
import GlobalSearch from './components/ui/GlobalSearch';

function PrivateRoute({ children }) {
  const { isAuthenticated } = useSelector((s) => s.auth);
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

export default function App() {
  const dispatch = useDispatch();
  const { searchOpen } = useSelector((s) => s.ui);

  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        dispatch(setSearchOpen(true));
      }
      if (e.key === 'Escape') dispatch(setSearchOpen(false));
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [dispatch]);

  return (
    <BrowserRouter>
      {searchOpen && <GlobalSearch onClose={() => dispatch(setSearchOpen(false))} />}
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route element={<PrivateRoute><Layout /></PrivateRoute>}>
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="patients" element={<PatientsPage />} />
          <Route path="patients/:id" element={<PatientDetail />} />
          <Route path="doctors" element={<DoctorsPage />} />
          <Route path="nurses" element={<NursesPage />} />
          <Route path="departments" element={<DepartmentsPage />} />
          <Route path="records" element={<RecordsPage />} />
          <Route path="bills" element={<BillsPage />} />
          <Route path="register" element={<RegisterPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
