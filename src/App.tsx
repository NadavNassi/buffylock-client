import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ProtectedRoute } from './components/ProtectedRoute'
import { AdminRoute } from './components/AdminRoute'
import { UnlockGate } from './components/UnlockGate'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import VaultPage from './pages/VaultPage'
import SettingsPage from './pages/SettingsPage'
import DashboardPage from './pages/admin/DashboardPage'
import UsersPage from './pages/admin/UsersPage'
import InvitesPage from './pages/admin/InvitesPage'
import AuditPage from './pages/admin/AuditPage'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<LoginPage />} />
          <Route path="/register/:code?" element={<RegisterPage />} />

          {/* Protected routes (auth + unlock gate) */}
          <Route path="/vault" element={
            <ProtectedRoute>
              <UnlockGate>
                <VaultPage />
              </UnlockGate>
            </ProtectedRoute>
          } />
          <Route path="/settings" element={
            <ProtectedRoute>
              <UnlockGate>
                <SettingsPage />
              </UnlockGate>
            </ProtectedRoute>
          } />

          {/* Admin routes */}
          <Route path="/admin" element={
            <ProtectedRoute>
              <UnlockGate>
                <AdminRoute><DashboardPage /></AdminRoute>
              </UnlockGate>
            </ProtectedRoute>
          } />
          <Route path="/admin/users" element={
            <ProtectedRoute>
              <UnlockGate>
                <AdminRoute><UsersPage /></AdminRoute>
              </UnlockGate>
            </ProtectedRoute>
          } />
          <Route path="/admin/invites" element={
            <ProtectedRoute>
              <UnlockGate>
                <AdminRoute><InvitesPage /></AdminRoute>
              </UnlockGate>
            </ProtectedRoute>
          } />
          <Route path="/admin/audit" element={
            <ProtectedRoute>
              <UnlockGate>
                <AdminRoute><AuditPage /></AdminRoute>
              </UnlockGate>
            </ProtectedRoute>
          } />

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
