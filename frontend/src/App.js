import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, NavLink } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

// Auth pages
import RoleSelect from './pages/auth/RoleSelect';
import Login from './pages/auth/Login';
import RegisterManager from './pages/auth/RegisterManager';
import RegisterEmployee from './pages/auth/RegisterEmployee';

// App pages
import Dashboard from './pages/Dashboard';
import AdminEmployees from './pages/admin/AdminEmployees';
import SalaryPage from './pages/admin/SalaryPage';
import AttendancePage from './pages/admin/AttendancePage';
import MySalary from './pages/employee/MySalary';
import { MyAttendance, MyProfile } from './pages/employee/MyPages';
import ChangePassword from './pages/ChangePassword';

// ── Route Guard ────────────────────────────────────────────────────────────────
function Guard({ children, roles }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading"><div className="spin" />Loading...</div>;
  if (!user) return <Navigate to="/" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return children;
}

// ── Sidebar ────────────────────────────────────────────────────────────────────
function Sidebar() {
  const { user, logout } = useAuth();

  const isAdmin = user?.role === 'admin';
  const isManager = user?.role === 'manager';
  const isEmployee = user?.role === 'employee';

  const avCls = isAdmin ? 's-av-admin' : isManager ? 's-av-manager' : 's-av-employee';

  return (
    <div className="sidebar">
      <div className="sidebar-logo">
        <h1>EMS<span>.</span></h1>
        <p>Management System</p>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section-label">Overview</div>
        <NavLink to="/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          <span className="ni">⊞</span> Dashboard
        </NavLink>

        {(isAdmin || isManager) && (
          <>
            <div className="nav-section-label">Management</div>
            {isAdmin && (
              <NavLink to="/employees" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <span className="ni">👥</span> Employees
              </NavLink>
            )}
            {isManager && (
              <NavLink to="/employees" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <span className="ni">👥</span> View Employees
              </NavLink>
            )}
            <NavLink to="/salary" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <span className="ni">💰</span> {isAdmin ? 'Salary Management' : 'All Salaries'}
            </NavLink>
            <NavLink to="/attendance" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <span className="ni">📅</span> Attendance
            </NavLink>
          </>
        )}

        {isEmployee && (
          <>
            <div className="nav-section-label">My Records</div>
            <NavLink to="/my-profile" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <span className="ni">👤</span> My Profile
            </NavLink>
            <NavLink to="/my-salary" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <span className="ni">💰</span> My Salary
            </NavLink>
            <NavLink to="/my-attendance" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <span className="ni">📅</span> My Attendance
            </NavLink>
          </>
        )}

        <div className="nav-divider" />
        <div className="nav-section-label">Account</div>
        <NavLink to="/change-password" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          <span className="ni">🔑</span> Change Password
        </NavLink>
        <button className="nav-link danger" onClick={logout}>
          <span className="ni">↩</span> Logout
        </button>
      </nav>

      <div className="sidebar-user">
        <div className={`s-avatar ${avCls}`}>{user?.name?.charAt(0).toUpperCase()}</div>
        <div className="s-info">
          <div className="s-name">{user?.name}</div>
          <div className="s-role"><span className={`role-chip rc-${user?.role}`}>{user?.role}</span></div>
        </div>
      </div>
    </div>
  );
}

function AppLayout({ children }) {
  return (
    <div className="layout">
      <Sidebar />
      <main className="main">{children}</main>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* ── Public auth routes ── */}
          <Route path="/" element={<PublicOnly><RoleSelect /></PublicOnly>} />
          <Route path="/login" element={<PublicOnly><Login /></PublicOnly>} />
          <Route path="/register/manager" element={<PublicOnly><RegisterManager /></PublicOnly>} />
          <Route path="/register/employee" element={<PublicOnly><RegisterEmployee /></PublicOnly>} />

          {/* ── Protected routes — all roles ── */}
          <Route path="/dashboard" element={<Guard><AppLayout><Dashboard /></AppLayout></Guard>} />
          <Route path="/change-password" element={<Guard><AppLayout><ChangePassword /></AppLayout></Guard>} />

          {/* ── Admin only ── */}
          <Route path="/employees" element={<Guard roles={['admin','manager']}><AppLayout><AdminEmployees /></AppLayout></Guard>} />

          {/* ── Admin + Manager: salary and attendance ── */}
          <Route path="/salary" element={<Guard roles={['admin','manager']}><AppLayout><SalaryPage /></AppLayout></Guard>} />
          <Route path="/attendance" element={<Guard roles={['admin','manager']}><AppLayout><AttendancePage /></AppLayout></Guard>} />

          {/* ── Employee only ── */}
          <Route path="/my-profile" element={<Guard roles={['employee']}><AppLayout><MyProfile /></AppLayout></Guard>} />
          <Route path="/my-salary" element={<Guard roles={['employee']}><AppLayout><MySalary /></AppLayout></Guard>} />
          <Route path="/my-attendance" element={<Guard roles={['employee']}><AppLayout><MyAttendance /></AppLayout></Guard>} />

          {/* Catch all */}
          <Route path="*" element={<RedirectByRole />} />
        </Routes>

        <Toaster position="top-right" toastOptions={{
          style: {
            background: '#151527', color: '#e8e8f0',
            border: '1px solid #2a2a48',
            borderRadius: '9px',
            fontFamily: 'DM Sans, sans-serif',
            fontSize: '13.5px'
          }
        }} />
      </AuthProvider>
    </BrowserRouter>
  );
}

// Redirect logged-in users away from auth pages
function PublicOnly({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to="/dashboard" replace />;
  return children;
}

// Smart redirect based on role
function RedirectByRole() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/" replace />;
  return <Navigate to="/dashboard" replace />;
}

export default App;
