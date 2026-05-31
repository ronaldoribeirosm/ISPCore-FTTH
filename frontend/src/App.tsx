import { Routes, Route, Navigate } from 'react-router-dom'
import { Suspense, lazy } from 'react'
import AppLayout from '@/app/layouts/AppLayout'
import LoginPage from '@/features/auth/components/LoginPage'
import { useAuthStore } from '@/features/auth/hooks/useAuthStore'

const Dashboard = lazy(() => import('@/features/dashboard/components/DashboardPage'))
const ClientsPage = lazy(() => import('@/features/clients/components/ClientsPage'))
const PlansPage = lazy(() => import('@/features/plans/components/PlansPage'))
const ContractsPage = lazy(() => import('@/features/contracts/components/ContractsPage'))
const TicketsPage = lazy(() => import('@/features/tickets/components/TicketsPage'))
const WorkOrdersPage = lazy(() => import('@/features/workorders/components/WorkOrdersPage'))
const NetworkPage = lazy(() => import('@/features/network/NetworkPage'))
const CtoPage = lazy(() => import('@/features/cto/components/CtoPage'))
const InventoryPage = lazy(() => import('@/features/inventory/components/InventoryPage'))
const FinancePage = lazy(() => import('@/features/finance/components/FinancePage'))
const MapPage = lazy(() => import('@/features/map/components/MapPage'))

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />
}

function LoadingFallback() {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )
}

export default function App() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)

  return (
    <Routes>
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/" replace /> : <LoginPage />}
      />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Suspense fallback={<LoadingFallback />}><Dashboard /></Suspense>} />
        <Route path="clients" element={<Suspense fallback={<LoadingFallback />}><ClientsPage /></Suspense>} />
        <Route path="plans" element={<Suspense fallback={<LoadingFallback />}><PlansPage /></Suspense>} />
        <Route path="contracts" element={<Suspense fallback={<LoadingFallback />}><ContractsPage /></Suspense>} />
        <Route path="tickets" element={<Suspense fallback={<LoadingFallback />}><TicketsPage /></Suspense>} />
        <Route path="workorders" element={<Suspense fallback={<LoadingFallback />}><WorkOrdersPage /></Suspense>} />
        <Route path="network" element={<Suspense fallback={<LoadingFallback />}><NetworkPage /></Suspense>} />
        <Route path="cto" element={<Suspense fallback={<LoadingFallback />}><CtoPage /></Suspense>} />
        <Route path="inventory" element={<Suspense fallback={<LoadingFallback />}><InventoryPage /></Suspense>} />
        <Route path="finance" element={<Suspense fallback={<LoadingFallback />}><FinancePage /></Suspense>} />
        <Route path="map" element={<Suspense fallback={<LoadingFallback />}><MapPage /></Suspense>} />
      </Route>
    </Routes>
  )
}
