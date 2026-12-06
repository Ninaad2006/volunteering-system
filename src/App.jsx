import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import { ToastProvider } from './context/ToastContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import LoadingScreen from './components/LoadingScreen';
import ShapeGrid from './components/ui/ShapeGrid';

// Volunteer Views
import VolunteerDashboard from './pages/volunteer/VolunteerDashboard';
import MyBookings from './pages/volunteer/MyBookings';
import VolunteerProfile from './pages/volunteer/VolunteerProfile';

// Coordinator Views
import CoordinatorDashboard from './pages/coordinator/CoordinatorDashboard';

// Admin Views
import AdminDashboard from './pages/admin/AdminDashboard';

// Auth Views
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

function HomeRedirect() {
  const { role, user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (role === 'coordinator') return <Navigate to="/coordinator" replace />;
  if (role === 'admin') return <Navigate to="/admin" replace />;
  return <Navigate to="/opportunities" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <DataProvider>
            <div className="min-h-screen bg-cream text-ocean relative flex flex-col font-sans">
            <LoadingScreen durationMs={4000} />
            <div className="fixed inset-0 z-0 pointer-events-none">
              <ShapeGrid
                shape="square"
                direction="diagonal"
                lineColor="#C4BCB0"
                hoverColor="#52705A"
                hoverFillColor="#52705A"
                fillOpacity={0.12}
                cellSize={44}
                speed={0.35}
                glow={0}
                fade={0.85}
                opacity={0.55}
              />
            </div>
            <div className="relative z-10 flex flex-col min-h-screen">
            <Navbar />
            <main className="flex-1">
              <Routes>
                {/* Home Redirection */}
                <Route path="/" element={<HomeRedirect />} />

                {/* Auth Routes */}
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                {/* Volunteer Routes */}
                <Route
                  path="/opportunities"
                  element={
                    <ProtectedRoute allowedRoles={['volunteer', 'admin']}>
                      <VolunteerDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/my-bookings"
                  element={
                    <ProtectedRoute allowedRoles={['volunteer', 'admin']}>
                      <MyBookings />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute allowedRoles={['volunteer', 'admin']}>
                      <VolunteerProfile />
                    </ProtectedRoute>
                  }
                />

                {/* Coordinator Routes */}
                <Route
                  path="/coordinator"
                  element={
                    <ProtectedRoute allowedRoles={['coordinator', 'admin']}>
                      <CoordinatorDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/coordinator/opportunities"
                  element={
                    <ProtectedRoute allowedRoles={['coordinator', 'admin']}>
                      <CoordinatorDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/coordinator/attendance"
                  element={
                    <ProtectedRoute allowedRoles={['coordinator', 'admin']}>
                      <CoordinatorDashboard />
                    </ProtectedRoute>
                  }
                />

                {/* Admin Routes */}
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/verifications"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/analytics"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/feedback"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/leaderboard"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminDashboard />
                    </ProtectedRoute>
                  }
                />

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
            </div>
          </div>
          </DataProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
